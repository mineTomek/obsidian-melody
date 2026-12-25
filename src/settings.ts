import { PluginSettingTab, Setting, type App } from "obsidian"
import type MelodyPlugin from "./main"

export interface MelodyPluginSettings {
    measureWarnings: boolean;
}

export const DEFAULT_SETTINGS: MelodyPluginSettings = {
    measureWarnings: true
}

export class MelodySettingsTab extends PluginSettingTab {
    plugin: MelodyPlugin

    constructor(app: App, plugin: MelodyPlugin) {
        super(app, plugin)
        this.plugin = plugin
    }

    override display(): void {
        const { containerEl } = this

        containerEl.empty()

        new Setting(containerEl)
            .setName("Invalid measure warnings")
            .setDesc("Warn when the number of beats in a measure does not match the meter.")
            .addToggle(toggle =>
                toggle
                    .setValue(this.plugin.settings.measureWarnings)
                    .onChange(async (value) => {
                        this.plugin.settings.measureWarnings = value
                        await this.plugin.saveSettings()
                    })
            )
    }
}
