# Melody

[![CI](https://github.com/mineTomek/obsidian-melody/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/mineTomek/obsidian-melody/actions/workflows/ci.yml)

An [Obsidian](https://obsidian.md) plugin that lets you write musical melodies using a simple, text-based notation and visualize them directly in your notes.

The goal is to make it easy to document musical ideas without needing a full music notation editor or embedding images from external applications.

![Melody displaying a piano roll inside an Obsidian note](./assets/showcase.png)

> [!WARNING]
> Work in progress. The plugin is still in early development. Features are incomplete, and the notation syntax may change

## Features

- Write melodies in melody code blocks
- Specify a title, time signature, and tempo
- Support for notes, rests, and dotted durations
- Visualize melodies as SVG piano rolls
- Display diagnostics for invalid notation and measure lengths

### Planned Features

- Automatic line wrapping
- Manual line breaks
- Multiple simultaneous voices/tracks
- Chord annotations
- Traditional sheet music rendering
- MIDI import/export
- Playback? (this one's a heavy _maybe_)

## Notation

Melodies are written inside fenced code blocks using the `melody` language identifier.

````md
```melody
title: Twinkle, Twinkle, Little Star
meter: 4/4
tempo: 100
---
4-C4 4-C4 4-G4 4-G4
4-A4 4-A4 2-G4
4-F4 4-F4 4-E4 4-E4
4-D4 4-D4 2-C4
```
````

![Piano roll rendering of the Twinkle, Twinkle, Little Star notation example](./assets/example-preview-dark.png#gh-dark-mode-only)
![Piano roll rendering of the Twinkle, Twinkle, Little Star notation example](./assets/example-preview-light.png#gh-light-mode-only)

The optional metadata section is separated from the melody by `---`. When not encoding any metadata, do not place the divider.

Each line of the melody represents a measure. Notes use the format `<duration>-<pitch>`

For example:

| Notation | Meaning                     |
| -------- | --------------------------- |
| `4-C4`   | Quarter note, middle C      |
| `8-F#4`  | Eighth note, F-sharp        |
| `4.-Bb3` | Dotted quarter note, B-flat |
| `2-R`    | Half-note rest              |
| _4-H_    | **NO**                      |

Durations are expressed as subdivisions of a whole note: 1 for a whole note, 2 for a half note, 4 for a quarter note, and so on.
A trailing dot increases the duration by half.

## Development

The plugin is written in TypeScript and built using [Bun](https://bun.sh).

Clone the repository and install dependencies:

```sh
bun install
```

The project includes a Bun-based build script and a separate CLI build configuration for watch mode.

### Live Builds

For live development, use the CLI script, as it can rebuild the project at every change:

```sh
bun dev
```

This script places the built files directly in the plugin folder of a specific obsidian vault. It requires the `$OBSIDIAN_VAULT` environment variable in `.env.local` or the shell env to be set to the directory of the vault you want to test in.

It is recommended to use an Obsidian plugin like [Hot Reload](obsidian://show-plugin?id=hot-reload) (<https://github.com/pjeby/hot-reload>) to reload the plugin whenever it updates to actually see the changes live without manual reloads. For this setup to work please create a file named `.hotreload` in the `.obsidian/plugins/obsidian-melody` directory.

### Full Builds

For proper builds use the build script by running:

```sh
bun run build
```

The build produces the files required by Obsidian in the `dist` directory:

- `main.js`
- `manifest.json`
- `styles.css`

You can also manually place the built files in an Obsidian vault’s `.obsidian/plugins/obsidian-melody`.

## Status

Melody is an experimental project under active development. It is not ~yet~ intended as a stable replacement for dedicated music notation software.

It has also not been published in Obsidian's community plugin directory just yet as it has not reached _The V1 State™_, so to use it, you can download the latest release from the GitHub releases page and follow the instructions on there, or build it yourself as described in the Development section.

## License

See [LICENSE](./LICENSE) for licensing information. If you're reading this on GitHub, it's also like in the next tab over from the preview of this README so like... it's not difficult to find. The sidebar even says _GPL-3.0 license_ so idk why you're here :3
