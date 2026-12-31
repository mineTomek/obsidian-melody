import type { Diagnostic } from "../diagnostics"
import type { Melody, Meter } from "../types"

const METADATA_PATTERN = /^([^:]+):\s*(.+)$/

export const METADATA_DELIMITER = "---"

function parseMeter(
  value: string,
  diagnostics: Diagnostic[],
  line: { text: string; line: number },
) {
  const meterMatch = /^(\d+)\/(\d+)$/.exec(value)

  let meter: Meter | undefined = undefined

  if (meterMatch) {
    meter = {
      numerator: Number(meterMatch[1]),
      denominator: Number(meterMatch[2]),
    }
  } else {
    diagnostics.push({
      severity: "error",
      message: `Invalid meter definition: ${value}`,
      line: line.line,
    })
  }
  return meter
}

function parseTempo(
  value: string,
  diagnostics: Diagnostic[],
  line: { text: string; line: number },
) {
  const proposedTempo = Number.parseInt(value)

  let tempo: number | undefined = undefined

  if (Number.isSafeInteger(proposedTempo) && proposedTempo >= 1) {
    tempo = proposedTempo
  } else {
    diagnostics.push({
      severity: "error",
      message: `Invalid tempo definition: ${value}`,
      line: line.line,
    })
  }

  return tempo
}

export function parseMetadata(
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
        meter = parseMeter(propertyMatch[2]!, diagnostics, line)
        break
      }
      case "tempo": {
        tempo = parseTempo(propertyMatch[2]!, diagnostics, line)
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

  return { title, meter, tempo, diagnostics }
}
