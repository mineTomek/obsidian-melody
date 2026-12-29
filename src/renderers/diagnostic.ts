import { type IconName, setIcon } from "obsidian"

import type { Diagnostic, Severity } from "@/notation/diagnostics"

function diagnosticIcon(severity: Severity): IconName {
  switch (severity) {
    case "error": {
      return "circle-x"
    }
    case "warning": {
      return "triangle-alert"
    }
    case "judgment": {
      return "scale"
    }
  }

  throw new Error("The fu?")
}

export default function renderDiagnostic(
  diagnostic: Diagnostic,
  el: HTMLElement,
) {
  el.createDiv(
    { cls: ["diagnostic", diagnostic.severity] },
    (div: HTMLElement) => {
      div.createSpan({}, (span: HTMLElement) => {
        setIcon(span, diagnosticIcon(diagnostic.severity))
      })

      div.createEl("p", {
        text: `Line ${diagnostic.line}: ${diagnostic.message}`,
      })
    },
  )
}
