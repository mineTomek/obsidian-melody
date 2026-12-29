import { type Diagnostic, EMPTY_DIAGNOSTIC } from "@/notation/diagnostics"
import Duration from "@/notation/duration"
import Pitch, { type Note, parseAccidental } from "@/notation/pitch"
import type { Measure, Melody, MelodyEvent } from "@/notation/types"
import { validateMelody } from "@/notation/validator"
import type { MelodyPluginSettings } from "@/settings"

export type ParseResult = {
  melody: Melody
  diagnostics: Diagnostic[]
}

const EVENT_PATTERN = /^(\d+)(\.*)-(.+)$/
const PITCH_PATTERN = /^([A-GH])(#|b)?(-?\d+)$/
const METADATA_PATTERN = /^([^:]+):\s*(.+)$/

const METADATA_DELIMITER = "---"

function parseMetadata(
  lines: {
    text: string
    line: number
  }[],
) {
  let title: Melody["title"] = undefined
  let meter: Melody["meter"] = undefined
  let tempo: Melody["tempo"] = undefined

  const diagnostics: Diagnostic[] = []

  for (const line of lines) {
    const propertyMatch = METADATA_PATTERN.exec(line.text)

    if (!propertyMatch) {
      diagnostics.push({
        severity: "warning",
        message: `Invalid property definition: ${line.text}`,
        line: line.line,
      })

      continue
    }

    switch (propertyMatch[1]) {
      case "title": {
        title = propertyMatch[2]?.trim()
        break
      }
      case "meter": {
        const meterMatch = /^(\d+)\/(\d+)$/.exec(propertyMatch[2]!)

        if (meterMatch) {
          meter = {
            numerator: Number(meterMatch[1]),
            denominator: Number(meterMatch[2]),
          }
        } else {
          diagnostics.push({
            severity: "error",
            message: `Invalid meter definition: ${propertyMatch[2]}`,
            line: line.line,
          })
        }

        break
      }
      case "tempo": {
        const proposedTempo = Number.parseInt(propertyMatch[2]!)
        if (Number.isSafeInteger(proposedTempo) && proposedTempo >= 1) {
          tempo = proposedTempo
        } else {
          diagnostics.push({
            severity: "error",
            message: `Invalid tempo definition: ${propertyMatch[2]}`,
            line: line.line,
          })
        }
        break
      }
      default: {
        diagnostics.push({
          severity: "warning",
          message: `Unknown metadata key "${propertyMatch[1]}" with value "${propertyMatch[2]}"`,
          line: line.line,
        })
      }
    }
  }

  return {
    title,
    meter,
    tempo,
    diagnostics,
  }
}

function parseEvent(token: string): MelodyEvent {
  const match = EVENT_PATTERN.exec(token)

  if (!match) {
    throw new SyntaxError(`Invalid event: ${token}.`)
  }

  const [, denominator, dots, pitchText] = match

  const duration = new Duration(Number(denominator), dots?.length ?? 0)

  if (pitchText === "R") {
    return {
      duration,
      pitch: "rest",
    }
  }

  const pitchMatch = PITCH_PATTERN.exec(pitchText!)

  if (!pitchMatch) {
    throw new SyntaxError(`Invalid pitch: ${pitchText}.`)
  }

  const [, note, accidental, octave] = pitchMatch

  return {
    duration,
    pitch: new Pitch(
      // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- Regex guarantees safe type assertion
      note as Note,
      parseAccidental(accidental),
      Number(octave),
    ),
  }
}

export function parseMelody(
  source: string,
  settings: MelodyPluginSettings,
): ParseResult {
  if (!source.trim()) {
    return {
      melody: {
        measures: [],
      },
      diagnostics: [EMPTY_DIAGNOSTIC],
    }
  }

  const diagnostics: Diagnostic[] = []

  let title: Melody["title"] = undefined
  let meter: Melody["meter"] = undefined
  let tempo: Melody["tempo"] = undefined

  const sourceLines = source
    .split(/\r?\n/)
    .map((text, index) => ({
      text: text.trim(),
      line: index + 1,
    }))
    .filter((line) => line.text)

  const metadataDelimiterIndex = sourceLines.findIndex(
    (line) => line.text === METADATA_DELIMITER,
  )

  const metadataLines =
    metadataDelimiterIndex === -1
      ? []
      : sourceLines.slice(0, metadataDelimiterIndex)

  if (metadataDelimiterIndex !== -1) {
    const metadata = parseMetadata(metadataLines)

    const {
      title: parsedTitle,
      meter: parsedMeter,
      tempo: parsedTempo,
      diagnostics: metadataDiagnostics,
    } = metadata

    if (metadataDiagnostics.length > 0) {
      diagnostics.push(...metadataDiagnostics)
    }

    title = parsedTitle
    meter = parsedMeter
    tempo = parsedTempo
  }

  const measures: Measure[] = []

  const bodyLines =
    metadataDelimiterIndex === -1
      ? sourceLines
      : sourceLines.slice(metadataDelimiterIndex + 1)

  if (bodyLines.length === 0 && metadataLines.length === 0) {
    diagnostics.push(EMPTY_DIAGNOSTIC)
  }

  for (const bodyLine of bodyLines) {
    const line = bodyLine.text

    const content = line.split("//", 1)[0]!.trim()

    // Skip full line comments
    if (!content) continue

    const breakAfter = content.endsWith("\\")

    const events: MelodyEvent[] = []

    for (const token of content
      .replace(/\\$/, "")
      .split(/\s+/)
      .filter(Boolean)) {
      try {
        const parsedEvent = parseEvent(token)
        if (parsedEvent.pitch !== "rest" && parsedEvent.pitch.note === "H") {
          // TODO: Add multiple random messages?
          diagnostics.push({
            severity: "judgment",
            message: "Germanic notation? In MY melody parser?",
            line: bodyLine.line,
          })

          events.push({
            ...parsedEvent,
            pitch: new Pitch(
              "B",
              parsedEvent.pitch.accidental,
              parsedEvent.pitch.octave,
            ),
          })
        } else {
          events.push(parsedEvent)
        }
      } catch (error) {
        diagnostics.push({
          severity: "error",
          message: error instanceof Error ? error.message : String(error),
          line: bodyLine.line,
        })
      }
    }

    measures.push({
      events,
      breakAfter,
      line: bodyLine.line,
    })
  }

  if (measures.length === 0) {
    diagnostics.push(EMPTY_DIAGNOSTIC)
  }

  const melody: Melody = {
    title,
    meter,
    tempo,
    measures,
  }

  if (settings.measureWarnings) {
    diagnostics.push(...validateMelody(melody))
  }

  return {
    melody,
    diagnostics,
  }
}
