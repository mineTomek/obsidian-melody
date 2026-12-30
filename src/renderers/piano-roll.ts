import type { Melody } from "@/notation/types"

const NOTE_HEIGHT = 20

export default function renderPianoRoll(melody: Melody, el: HTMLElement) {
  const noteValues = melody.measures.flatMap((measure) =>
    measure.events
      .map((event) => (event.pitch === "rest" ? undefined : event.pitch.value))
      .filter((value) => value !== undefined),
  )

  if (noteValues.length === 0) {
    el.createEl("p", { cls: "piano-roll", text: "No notes to display." })
    return
  }

  const minValue = Math.min(...noteValues)
  const maxValue = Math.max(...noteValues)
  const noteRange = maxValue - minValue + 1

  el.createDiv(
    {
      cls: "piano-roll",
      attr: { style: `height: ${noteRange * NOTE_HEIGHT}px` },
    },
    (div: HTMLElement) => {
      div.createEl("p", { text: "This is where the notes will be" })

      // div.createSvg
    },
  )

  // * Kinda debug

  el.createEl("p", { text: `The range:` })
  el.createEl("ul", {}, (ul: HTMLElement) => {
    ul.createEl("li", { text: `Min: ${minValue}` })
    ul.createEl("li", { text: `Max: ${maxValue}` })
  })
  el.createEl("p", { text: `Note range: ${noteRange}` })
  el.createEl("p", { text: `Total height: ${noteRange * NOTE_HEIGHT}` })
}
