import type { Melody } from "@/notation/types"

const NOTE_HEIGHT = 20
const WHOLE_NOTE_WIDTH = 320 // TODO: Should be min width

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
  const rowCount = maxValue - minValue + 1

  const totalDuration = melody.measures.reduce(
    (sum, measure) =>
      sum +
      measure.events.reduce(
        (measureSum, event) => measureSum + event.duration.value,
        0,
      ),
    0,
  )

  const width = totalDuration * WHOLE_NOTE_WIDTH
  const height = rowCount * NOTE_HEIGHT

  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- idfk Obsidian's API is so weird
  const container: HTMLElement = el.createDiv({
    cls: "piano-roll",
    attr: { style: `height: ${height}px` },
  })

  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- idfk Obsidian's API is so weird
  const svg: SVGElement = container.createSvg("svg", {
    attr: {
      viewBox: `0 0 ${width} ${height}`,
      width,
      height,
    },
  })

  let time = 0

  for (const measure of melody.measures) {
    for (const event of measure.events) {
      const duration = event.duration.value

      if (event.pitch !== "rest") {
        svg.createSvg("rect", {
          cls: ["piano-roll", "note"],
          attr: {
            x: time * WHOLE_NOTE_WIDTH,
            y: (maxValue - event.pitch.value) * NOTE_HEIGHT,
            width: duration * WHOLE_NOTE_WIDTH,
            height: NOTE_HEIGHT,
          },
        })
      }

      time += duration
    }
  }

  // * Kinda debug

  el.createEl("p", { text: `The range:` })
  el.createEl("ul", {}, (ul: HTMLElement) => {
    ul.createEl("li", { text: `Min: ${minValue}` })
    ul.createEl("li", { text: `Max: ${maxValue}` })
  })
  el.createEl("p", { text: `Note range: ${rowCount}` })
  el.createEl("p", { text: `Total height: ${height}` })
}
