import { Plugin } from "obsidian"

import * as parser from "./notation/parser"
import {
  DEFAULT_SETTINGS,
  type MelodyPluginSettings,
  MelodySettingsTab,
} from "./settings"

export default class MelodyPlugin extends Plugin {
  declare settings: MelodyPluginSettings

  override async onload() {
    await this.loadSettings()

    this.registerMarkdownCodeBlockProcessor("melody", (source, el, _ctx) => {
      const result = parser.parseMelody(source, this.settings)
      const melody = result.melody

      // eslint-disable-next-line no-console -- Specifically useful for debugging here
      console.log(result)

      el.addClass("melody")

      if (melody.title) {
        el.createEl("h2", { text: melody.title })
      }

      el.createEl("pre", { text: source })
    })

    this.addSettingTab(new MelodySettingsTab(this.app, this))
  }

  /**
   * Loads the saved settings, filling in a default for every value that
   * has not been saved yet.
   * Sourced from the Obsidian sample plugin template.
   */
  async loadSettings() {
    this.settings = {
      ...DEFAULT_SETTINGS,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
      ...((await this.loadData()) as Partial<MelodyPluginSettings>),
    }
  }

  /**
   * Saves the current settings to the plugin's `data.json`.
   * Sourced from the Obsidian sample plugin template.
   */
  async saveSettings() {
    await this.saveData(this.settings)
  }
}
