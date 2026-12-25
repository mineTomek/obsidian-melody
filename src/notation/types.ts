import type { Duration } from "./duration";

export type Pitch = {
    note: "A" | "B" | "C" | "D" | "E" | "F" | "G"
    accidental: -1 | 0 | 1
    octave: number
}

export type MelodyEvent = {
    duration: Duration
    pitch: Pitch | "rest"
}

export type Meter = {
    numerator: number
    denominator: number
}

export type Measure = {
    events: MelodyEvent[]
    breakAfter: boolean
    // meter: Meter; // ? Maybe
}

export type Melody = {
    title?: string
    meter?: Meter
    tempo?: number
    measures: Measure[]
}
