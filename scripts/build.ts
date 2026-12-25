import { cp, mkdir } from "fs/promises"
import { builtinModules } from "node:module"

import manifest from "../manifest.json"

async function build() {
    console.log(`${Bun.color("blue", "ansi")} Building plugin...`)

    const result = await Bun.build({
        entrypoints: [
            "src/main.ts",
            "styles.css",
            "manifest.json"
        ],
        outdir: "dist",
        loader: {
            ".json": "copy",
        },
        // minify: true,
        target: "browser",
        format: "cjs",
        external: ["obsidian", "electron", ...builtinModules],
        naming: "[name].[ext]",
        check: true,
        footer: '// Generated on ' + new Date().toISOString()
    })

    if (!result.success) {
        console.error("Build failed:", result.logs)
        return false
    }

    console.log(`${Bun.color("green", "ansi")} Build succeeded! ${new Date().toLocaleTimeString()}`)

    return true
}

async function deploy() {
    console.log(`${Bun.color("purple", "ansi")} Deploying plugin...`)

    const vault = process.env.OBSIDIAN_VAULT

    if (!vault) {
        throw new Error("OBSIDIAN_VAULT environment variable is not set")
    }

    console.log(`${Bun.color("purple", "ansi")} Copying plugin to vault: ${vault?.split("/").pop()}`)

    const pluginDir = `${vault}/.obsidian/plugins/${manifest.id}`

    await mkdir(pluginDir, { recursive: true })
    await cp("dist", pluginDir, { recursive: true })

    console.log(`${Bun.color("green", "ansi")} Deploy succeeded!`)
}

if (!(await build())) {
    console.error("Build failed");
    process.exit(1);
} else if (process.argv.includes("--deploy")) {
    console.log()
    await deploy()
}
