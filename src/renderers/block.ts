import type { ParseResult } from "../notation/parser";
import renderDiagnostic from "./diagnostic";

export default function renderBlock(result: ParseResult, source: string, el: HTMLElement) {
    const { melody } = result

    // eslint-disable-next-line no-console -- Specifically useful for debugging here
    console.log(result)

    el.addClass("melody")

    el.createDiv({ cls: "header" }, (header: HTMLElement) => {
        header.createEl("span", { cls: "title", text: melody.title })

        header.createDiv({ cls: "metadata" }, (metadata: HTMLElement) => {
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

    el.createEl("pre", { text: source })

    el.createDiv({ cls: "diagnostics" }, (diagnostics: HTMLElement) => {
        for (const diagnostic of result.diagnostics.toSorted(
            (a, b) => a.line - b.line,
        )) {
            renderDiagnostic(diagnostic, diagnostics)
        }
    })
}
