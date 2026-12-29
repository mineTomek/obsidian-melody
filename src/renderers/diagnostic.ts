import { setIcon } from "obsidian"

import type { Diagnostic } from "@/notation/diagnostics"

export default function renderDiagnostic(
  diagnostic: Diagnostic,
  el: HTMLElement,
) {
  el.createDiv(
    { cls: ["diagnostic", diagnostic.severity] },
    (div: HTMLElement) => {
      div.createSpan({}, (span: HTMLElement) => {
        setIcon(
          span,
          diagnostic.severity === "error" ? "circle-x" : "triangle-alert",
        )
      })

      div.createEl("p", {
        text: `Line ${diagnostic.line}: ${diagnostic.message}`,
      })
    },
  )
}
