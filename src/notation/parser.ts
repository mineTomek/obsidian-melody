import type { MelodyPluginSettings } from "../settings"
import Duration from "./duration"
import type { Melody, MelodyEvent, Pitch } from "./types"
import { validateMelody } from "./validator"

export type Diagnostic = {
  severity: "error" | "warning"
  message: string
  line: number
  column?: number
}

export type ParseResult = {
  melody: Melody
  diagnostics: Diagnostic[]
}

const EVENT_PATTERN = /^(\d+)(\.*)-([A-G](?:#|b)?-?\d+|R)$/
const PITCH_PATTERN = /^([A-G])(#|b)?(-?\d+)$/
const METADATA_PATTERN = /^([^:]+):\s*(.+)$/

const METADATA_DELIMITER = "---"

const EMPTY_DIAGNOSTIC: Diagnostic = {
  severity: "warning",
  message: "Empty melody block",
  line: 1,
}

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

function parseAccidental(accidental: string | undefined): Pitch["accidental"] {
  switch (accidental) {
    case "#": {
      return 1
    }
    case "b": {
      return -1
    }
    default: {
      return 0
    }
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
    pitch: {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- Regex guarantees safe type assertion
      note: note as Pitch["note"],
      accidental: parseAccidental(accidental),
      octave: Number(octave),
    },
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

  const measures: Melody["measures"] = []

  const bodyLines =
    metadataDelimiterIndex === -1
      ? sourceLines
      : sourceLines.slice(metadataDelimiterIndex + 1)

  if (bodyLines.length === 0) {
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
        events.push(parseEvent(token))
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
