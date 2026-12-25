import { Plugin } from "obsidian";
import { DEFAULT_SETTINGS, MelodySettingsTab, type MelodyPluginSettings } from "./settings";
import * as parser from "./notation/parser";

export default class MelodyPlugin extends Plugin {
    declare settings: MelodyPluginSettings

    override async onload() {
        await this.loadSettings();

        this.registerMarkdownCodeBlockProcessor(
            "melody",
            (source, el, _ctx) => {
                const result = parser.parseMelody(source)

                el.createEl("h2", { text: result.melody.title ?? "Melody", cls: "melody", attr: { "style": "font-style: italic;"} })

                el.createEl("h3", { text: "Source", cls: "melody" })
                el.createEl("pre", {
                    text: source,
                    cls: "melody",
                })

                el.createEl("h3", { text: "Parsed Melody", cls: "melody" })
                el.createEl("pre", {
                    text: JSON.stringify(result.melody, null, 2),
                    cls: "melody",
                })

                if (result.diagnostics.length > 0) {
                    el.createEl("h3", { text: "Diagnostics", cls: "melody" })
                    el.createEl("pre", {
                        text: JSON.stringify(result.diagnostics, null, 2),
                        cls: "melody",
                    })
                }

                console.log(result)
            }
        )

        this.addSettingTab(new MelodySettingsTab(this.app, this))
    }

    /**
     * Loads the saved settings, filling in a default for every value that
     * has not been saved yet.
     * Sourced from the Obsidian sample plugin template.
     */
    async loadSettings() {
        this.settings = Object.assign(
            {},
            DEFAULT_SETTINGS,
            (await this.loadData()) as Partial<MelodyPluginSettings>,
        );
    }

    /**
     * Saves the current settings to the plugin's `data.json`.
     * Sourced from the Obsidian sample plugin template.
     */
    async saveSettings() {
        await this.saveData(this.settings);
    }
}
