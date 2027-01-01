import { type Diagnostic, EMPTY_DIAGNOSTIC } from "@/notation/diagnostics"
import Pitch from "@/notation/pitch"
import type {
  Measure,
  Melody,
  MelodyEvent,
  Meter,
  Tempo,
  Title,
} from "@/notation/types"
import { validateMelody } from "@/notation/validator"
import type { MelodyPluginSettings } from "@/settings"

import { parseEvent } from "./event"
import { METADATA_DELIMITER, parseMetadata } from "./metadata"

export type ParseResult = {
  melody: Melody
  diagnostics: Diagnostic[]
}

export type Line = { text: string; line: number }

function removeBlockComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, (match) =>
    match.replace(/[^\r\n]/g, ""),
  )
}

// eslint-disable-next-line max-lines-per-function -- This function is honestly fine enough :3
function iterateBodyLines(bodyLines: Line[]) {
  const measures: Measure[] = []
  const diagnostics: Diagnostic[] = []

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

  return {
    measures,
    bodyDiagnostics: diagnostics,
  }
}

// eslint-disable-next-line max-lines-per-function -- This function is too streamlined as a chain of events to break down without making unreadable
export function parseMelody(
  source: string,
  settings: MelodyPluginSettings,
): ParseResult {
  if (!source.trim()) {
    return { melody: { measures: [] }, diagnostics: [EMPTY_DIAGNOSTIC] }
  }

  const diagnostics: Diagnostic[] = []

  let title: Title | undefined = undefined
  let meter: Meter | undefined = undefined
  let tempo: Tempo | undefined = undefined

  source = removeBlockComments(source)

  const sourceLines = source
    .split(/\r?\n/)
    .map((text, index): Line => ({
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

    if (metadata.diagnostics.length > 0) {
      diagnostics.push(...metadata.diagnostics)
    }

    ;({ title, meter, tempo } = metadata)
  }

  const bodyLines =
    metadataDelimiterIndex === -1
      ? sourceLines
      : sourceLines.slice(metadataDelimiterIndex + 1)

  if (bodyLines.length === 0 && metadataLines.length === 0) {
    diagnostics.push(EMPTY_DIAGNOSTIC)
  }

  const { measures, bodyDiagnostics } = iterateBodyLines(bodyLines)

  diagnostics.push(...bodyDiagnostics)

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
