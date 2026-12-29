export type NormalNote = "A" | "B" | "C" | "D" | "E" | "F" | "G"
export type Note = NormalNote | "H" // ew
export type Accidental = -1 | 0 | 1

export function parseAccidental(accidental: string | undefined): Accidental {
  switch (accidental) {
    case "#": {
      return 1
    }
    case "b": {
      return -1
    }
    default: {
      return 0
    }
  }
}

export default class Pitch {
  constructor(
    public readonly note: Note,
    public readonly accidental: Accidental,
    public readonly octave: number,
  ) {}

  /**
   * Gets a numeric value for the pitch.
   *
   * C4 ends up at 60 so it's MIDI-style.
   */
  get value(): number {
    return 12 * (this.octave + 1) + Pitch.noteValue(this.note) + this.accidental
  }

  static noteValue(note: Note) {
    switch (note) {
      case "C": {
        return 0
      }
      case "D": {
        return 2
      }
      case "E": {
        return 4
      }
      case "F": {
        return 5
      }

      case "G": {
        return 7
      }
      case "A": {
        return 9
      }
      case "B": {
        return 11
      }
    }

    throw new Error("The fu?")
  }

  toString(): string {
    return `${this.note}${this.accidental === 1 ? "#" : this.accidental === -1 ? "b" : ""}${this.octave}`
  }
}
