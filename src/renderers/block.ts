import type { ParseResult } from "@/notation/parsing"
import renderDiagnostic from "@/renderers/diagnostic"
import renderPianoRoll from "@/renderers/piano-roll"

export default function renderBlock(
  result: ParseResult,
  source: string,
  el: HTMLElement,
) {
  const { melody } = result

  // eslint-disable-next-line no-console -- Specifically useful for debugging here
  console.log(result)

  el.addClass("melody")

  el.createDiv({ cls: "header" }, (header) => {
    header.createEl("span", { cls: "title", text: melody.title })

    header.createDiv({ cls: "metadata" }, (metadata) => {
      if (melody.tempo) {
        metadata.createSpan({ cls: "tempo", text: `♩ = ${melody.tempo}` })
      }

      if (melody.meter) {
        metadata.createEl("span", {
          cls: "meter",
          text: `${melody.meter.numerator}/${melody.meter.denominator}`,
        })
      }
    })
  })

  const pianoRoll = renderPianoRoll(melody, el)

  // Rendered successfully
  if (pianoRoll) {
    if (
      result.diagnostics.some((diagnostic) => diagnostic.severity === "error")
    ) {
      pianoRoll.addClass("has-error-diagnostics")
    }
  }

  el.createEl("pre", { text: source })

  el.createDiv({ cls: "diagnostics" }, (diagnostics) => {
    for (const diagnostic of result.diagnostics.toSorted(
      // eslint-disable-next-line id-length
      (a, b) => a.line - b.line,
    )) {
      renderDiagnostic(diagnostic, diagnostics)
    }
  })
}
