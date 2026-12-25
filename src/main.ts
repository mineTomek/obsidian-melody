import { Plugin } from "obsidian";
import { DEFAULT_SETTINGS, MelodySettingsTab, type MelodyPluginSettings } from "./settings";

export default class MelodyPlugin extends Plugin {
    declare settings: MelodyPluginSettings

    override async onload() {
        await this.loadSettings();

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
