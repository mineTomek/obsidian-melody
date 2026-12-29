export type Severity = "error" | "warning" | "judgment"

export type Diagnostic = {
  severity: Severity
  message: string
  line: number
  column?: number
}

export const EMPTY_DIAGNOSTIC: Diagnostic = {
  severity: "warning",
  message: "Empty melody block",
  line: 1,
}
