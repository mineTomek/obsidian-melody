/* eslint-disable id-length -- We're using too many x and y */

import type { Melody } from "@/notation/types"

type PianoRollLayout = {
  melody: Melody
  minValue: number
  maxValue: number
  rowCount: number
  width: number
  height: number
  noteHeight: number
  wholeNoteWidth: number
  svgContainer: SVGElement
}

const NOTE_HEIGHT = 20
const WHOLE_NOTE_WIDTH = 320 // TODO: Should be min width

const BLACK_KEYS = new Set([1, 3, 6, 8, 10])

function renderBlackKeys(layout: PianoRollLayout) {
  const { maxValue, rowCount, width, svgContainer } = layout

  for (let row = 0; row < rowCount; row++) {
    const pitch = maxValue - row
    if (!BLACK_KEYS.has(((pitch % 12) + 12) % 12)) continue

    svgContainer.createSvg("rect", {
      cls: ["piano-roll", "black-key-row"],
      attr: {
        x: 0,
        y: row * NOTE_HEIGHT,
        width,
        height: NOTE_HEIGHT,
      },
    })
  }
}

function renderVerticalLine(
  layout: PianoRollLayout,
  time: number,
  type: "measure" | "beat",
) {
  layout.svgContainer.createSvg("line", {
    cls: ["piano-roll", `${type}-line`],
    attr: {
      x1: time * WHOLE_NOTE_WIDTH,
      y1: 0,
      x2: time * WHOLE_NOTE_WIDTH,
      y2: layout.height,
    },
  })
}

function renderGridLines(layout: PianoRollLayout) {
  const { melody, rowCount, width, svgContainer } = layout
  // * Horizontal pitch lines

  for (let row = 0; row <= rowCount; row++) {
    svgContainer.createSvg("line", {
      cls: ["piano-roll", "pitch-line"],
      attr: {
        x1: 0,
        y1: row * NOTE_HEIGHT,
        x2: width,
        y2: row * NOTE_HEIGHT,
      },
    })
  }

  // * Vertical measure and beat boundaries

  let measureTime = 0

  for (const measure of melody.measures) {
    renderVerticalLine(layout, measureTime, "measure")

    const measureLength = measure.events.reduce(
      (sum, event) => sum + event.duration.value,
      0,
    )

    if (melody.meter !== undefined) {
      const beatLength = measureLength / melody.meter.numerator

      for (let beat = 1; beat < melody.meter.numerator; beat++) {
        renderVerticalLine(layout, measureTime + beat * beatLength, "beat")
      }
    }

    measureTime += measureLength
  }

  renderVerticalLine(layout, measureTime, "measure")
}

function renderNotes(layout: PianoRollLayout) {
  const { melody, maxValue, svgContainer } = layout

  let time = 0

  for (const measure of melody.measures) {
    for (const event of measure.events) {
      const duration = event.duration.value

      if (event.pitch !== "rest") {
        svgContainer.createSvg("rect", {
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
}

// eslint-disable-next-line max-lines-per-function -- This is difficult to break down further without making it unreadable
export default function renderPianoRoll(melody: Melody, el: HTMLElement) {
  const noteValues = melody.measures.flatMap((measure) =>
    measure.events
      .map((event) => (event.pitch === "rest" ? undefined : event.pitch.value))
      .filter((value) => value !== undefined),
  )

  if (noteValues.length === 0) {
    el.createEl("p", { cls: "piano-roll", text: "No notes to display." })
    return undefined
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

  const container = el.createDiv({ cls: "piano-roll" })

  const svgContainer = container.createSvg("svg", {
    attr: {
      viewBox: `0 0 ${width} ${height}`,
      width,
      height,
    },
  })

  const layout: PianoRollLayout = {
    melody,
    minValue,
    maxValue,
    rowCount,
    width,
    height,
    noteHeight: NOTE_HEIGHT,
    wholeNoteWidth: WHOLE_NOTE_WIDTH,
    svgContainer,
  }

  renderBlackKeys(layout)

  renderGridLines(layout)

  renderNotes(layout)

  return container
}
