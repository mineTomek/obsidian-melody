export type Note = "A" | "B" | "C" | "D" | "E" | "F" | "G"
export type Accidental = -1 | 0 | 1

export default class Pitch {
  constructor(
    public readonly note: Note,
    public readonly accidental: Accidental,
    public readonly octave: number,
  ) {}
}
