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

  const container: HTMLElement = el.createDiv({
    cls: "piano-roll",
    attr: { style: `height: ${height}px` },
  })

  const svg: SVGElement = container.createSvg("svg", {
    attr: {
      viewBox: `0 0 ${width} ${height}`,
      width,
      height,
    },
  })

  svg.createSvg("rect", {
    attr: {
      x: 5,
      y: 7,
      width: 320,
      height: NOTE_HEIGHT,
      fill: "currentColor",
    },
  })

  // * Kinda debug

  el.createEl("p", { text: `The range:` })
  el.createEl("ul", {}, (ul: HTMLElement) => {
    ul.createEl("li", { text: `Min: ${minValue}` })
    ul.createEl("li", { text: `Max: ${maxValue}` })
  })
  el.createEl("p", { text: `Note range: ${rowCount}` })
  el.createEl("p", { text: `Total height: ${height}` })
}
