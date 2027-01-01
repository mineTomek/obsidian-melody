import { Plugin } from "obsidian"

import * as parser from "@/notation/parsing"
import renderBlock from "@/renderers/block"
import {
  DEFAULT_SETTINGS,
  type MelodyPluginSettings,
  MelodySettingsTab,
} from "@/settings"

export default class MelodyPlugin extends Plugin {
  declare settings: MelodyPluginSettings

  override async onload() {
    await this.loadSettings()

    this.registerMarkdownCodeBlockProcessor("melody", (source, el, _ctx) => {
      const result = parser.parseMelody(source, this.settings)
      renderBlock(result, source, el)
    })

    this.addSettingTab(new MelodySettingsTab(this.app, this))
  }

  async loadSettings() {
    this.settings = {
      ...DEFAULT_SETTINGS,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
      ...((await this.loadData()) as Partial<MelodyPluginSettings>),
    }
  }

  async saveSettings() {
    await this.saveData(this.settings)
  }
}
