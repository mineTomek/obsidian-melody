import type { Diagnostic } from "../diagnostics"
import type { Melody } from "../types"

const METADATA_PATTERN = /^([^:]+):\s*(.+)$/

export const METADATA_DELIMITER = "---"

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
