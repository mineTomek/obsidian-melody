import Duration from "@/notation/duration"
import Pitch, { type Note, parseAccidental } from "@/notation/pitch"
import type { MelodyEvent } from "@/notation/types"

const EVENT_PATTERN = /^(\d+)(\.*)-(.+)$/
const PITCH_PATTERN = /^([A-GH])(#|b)?(-?\d+)$/

export function parseEvent(token: string): MelodyEvent {
  const match = EVENT_PATTERN.exec(token)

  if (!match) {
    throw new SyntaxError(`Invalid event: ${token}.`)
  }

  const [, denominator, dots, pitchText] = match

  const duration = new Duration(Number(denominator), dots?.length ?? 0)

  if (pitchText === "R") {
    return {
      duration,
      pitch: "rest",
    }
  }

  const pitchMatch = PITCH_PATTERN.exec(pitchText!)

  if (!pitchMatch) {
    throw new SyntaxError(`Invalid pitch: ${pitchText}.`)
  }

  const [, note, accidental, octave] = pitchMatch

  return {
    duration,
    pitch: new Pitch(
      // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- Regex guarantees safe type assertion
      note as Note,
      parseAccidental(accidental),
      Number(octave),
    ),
  }
}
