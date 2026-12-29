import type { Diagnostic } from "@/notation/diagnostics"
import type { Melody } from "@/notation/types"

function displayMeasureLength(length: number, denominator: number) {
  while (!Number.isInteger(length * denominator)) {
    denominator *= 2
  }

  return `${length * denominator}/${denominator}`
}

export function validateMelody(melody: Melody): Diagnostic[] {
  if (!melody.meter || melody.measures.length === 0) {
    return []
  }

  const { meter } = melody,
    expected = meter.numerator / meter.denominator

  return melody.measures.flatMap(
    (measure, index): Diagnostic | Diagnostic[] => {
      const actual = measure.events.reduce(
        (sum, event) => sum + event.duration.value,
        0,
      )

      if (actual === expected) return []

      const displayActual = displayMeasureLength(actual, meter.denominator)

      return {
        severity: "warning",
        message: `Measure ${index + 1} doesn't match the defined meter of ${meter.numerator}/${meter.denominator}, got ${displayActual}.`,
        line: measure.line,
      }
    },
  )
}
