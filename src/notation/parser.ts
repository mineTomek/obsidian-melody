import { Duration } from "./duration"
import type { Melody, MelodyEvent, Pitch } from "./types"

export type Diagnostic = {
    severity: "error" | "warning"
    message: string
    line: number
    column?: number
}

export type ParseResult = {
    melody: Melody
    diagnostics: Diagnostic[]
}

const EVENT_PATTERN = /^(\d+)(\.*)-([A-G](?:#|b)?-?\d+|R)$/
const PITCH_PATTERN = /^([A-G])(#|b)?(-?\d+)$/

const METADATA_DELIMITER = "---"

const EMPTY_DIAGNOSTIC: Diagnostic = {
    severity: "warning",
    message: "Empty melody block",
    line: 1
}

function parseAccidental(accidental: string | undefined): Pitch["accidental"] {
    switch (accidental) {
        case "#":
            return 1
        case "b":
            return -1
        default:
            return 0
    }
}

function parseEvent(token: string): MelodyEvent {
    const match = EVENT_PATTERN.exec(token)

    if (!match) {
        throw new SyntaxError(`Invalid event: ${token}`)
    }

    const [, denominator, dots, pitchText] = match

    const duration = new Duration(Number(denominator), dots?.length ?? 0)

    if (pitchText === "R") {
        return { duration, pitch: "rest" }
    }

    const pitchMatch = PITCH_PATTERN.exec(pitchText!)

    if (!pitchMatch) {
        throw new SyntaxError(`Invalid pitch: ${pitchText}`)
    }

    const [, note, accidental, octave] = pitchMatch

    return {
        duration,
        pitch: {
            note: note as Pitch["note"],
            accidental: parseAccidental(accidental),
            octave: Number(octave)
        }
    }
}

export function parseMelody(source: string): ParseResult {
    if (!source.trim()) {
        return {
            melody: { measures: [] },
            diagnostics: [EMPTY_DIAGNOSTIC]
        }
    }

    const diagnostics: Diagnostic[] = []

    let title: Melody["title"] = undefined
    let meter: Melody["meter"] = undefined
    let tempo: Melody["tempo"] = undefined

    const sourceLines = source
        .split(/\r?\n/)
        .map((text, index) => ({
            text: text.trim(),
            line: index + 1
        }))
        .filter(l => l.text)

    const metadataDelimiterIndex = sourceLines.findIndex(l => l.text === METADATA_DELIMITER)

    const metadataLines = metadataDelimiterIndex === -1 ? [] : sourceLines.slice(0, metadataDelimiterIndex)

    if (metadataDelimiterIndex !== -1) {
        for (const line of metadataLines) {
            let titleMatch = line.text.match(/^title:\s*(.+)$/)
            if (titleMatch) {
                title = titleMatch[1]?.trim()
                continue
            }

            let meterMatch = line.text.match(/^meter:\s*(\d+)\/(\d+)$/)
            if (meterMatch) {
                meter = {
                    numerator: Number(meterMatch[1]),
                    denominator: Number(meterMatch[2])
                }
                continue
            }

            let tempoMatch = line.text.match(/^tempo:\s*(\d+)$/)
            if (tempoMatch) {
                tempo = Number(tempoMatch[1])
                continue
            }

            let anyMatch = line.text.match(/^(.+):\s+(.+)$/)

            if (anyMatch) {
                diagnostics.push({
                    severity: "warning",
                    message: `Unknown metadata key "${anyMatch[1]}" with value "${anyMatch[2]}"`,
                    line: line.line
                })
            }
        }
    }

    const measures: Melody["measures"] = []

    const bodyLines = metadataDelimiterIndex === -1 ? sourceLines : sourceLines.slice(metadataDelimiterIndex + 1)

    if (bodyLines.length === 0) {
        diagnostics.push(EMPTY_DIAGNOSTIC)
    }

    for (const bodyLine of bodyLines) {
        const line = bodyLine.text

        const content = line.split("//", 1)[0]!.trim()
        
        // Skip full line comments
        if (!content) continue

        const breakAfter = /\\$/.test(content)

        const events: MelodyEvent[] = []

        for (const token of content.replace(/\\$/, "").split(/\s+/).filter(Boolean)) {
            try {
                events.push(parseEvent(token))
            } catch (error) {
                diagnostics.push({
                    severity: "error",
                    message: error instanceof Error
                        ? error.message
                        : String(error),
                    line: bodyLine.line,
                })
            }
        }

        measures.push({ events, breakAfter })
    }

    if (measures.length === 0) {
        diagnostics.push(EMPTY_DIAGNOSTIC)
    }

    return {
        melody: {
            title,
            meter,
            tempo,
            measures
        },
        diagnostics
    }
}
