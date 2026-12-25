import { PluginSettingTab, type App } from "obsidian"
import type MelodyPlugin from "./main"

export interface MelodyPluginSettings { }

export const DEFAULT_SETTINGS: MelodyPluginSettings = { }

export class MelodySettingsTab extends PluginSettingTab {
    plugin: MelodyPlugin

    constructor(app: App, plugin: MelodyPlugin) {
        super(app, plugin)
        this.plugin = plugin
    }

    override display(): void {
        const { containerEl } = this
        containerEl.empty()
    }
}
