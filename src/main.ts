import { Plugin } from "obsidian";

export default class MelodyPlugin extends Plugin {
    override async onload() {
        this.registerMarkdownCodeBlockProcessor(
            "melody",
            (source, el, ctx) => {
                el.createEl("h2", { text: "Source", cls: "melody" })
                el.createEl("pre", {
                    text: source,
                    cls: "melody",
                })
            }
        )
    }
}
