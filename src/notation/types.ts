import type Duration from "@/notation/duration"
import type Pitch from "@/notation/pitch"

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
  line: number
  // meter: Meter; // ? Maybe
}

export type Melody = {
  title?: string
  meter?: Meter
  tempo?: number
  measures: Measure[]
}
