import type { ParseResult } from "../notation/parser";

export default function renderBlock(result: ParseResult, source: string, el: HTMLElement) {
    const { melody } = result

    // eslint-disable-next-line no-console -- Specifically useful for debugging here
    console.log(result)

    el.addClass("melody")

    if (melody.title) {
        el.createEl("h2", { text: melody.title })
    }

    el.createEl("pre", { text: source })
}
