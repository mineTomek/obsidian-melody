export type Diagnostic = {
  severity: "error" | "warning"
  message: string
  line: number
  column?: number
}

export const EMPTY_DIAGNOSTIC: Diagnostic = {
  severity: "warning",
  message: "Empty melody block",
  line: 1,
}
