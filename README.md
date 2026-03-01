# Faaah Error Sound Extension

A VS Code extension that plays faaah.mp3 when terminal commands fail.

## Installation

1. Open VS Code
2. Press `Cmd+Shift+P` and type: **Extensions: Install from VSIX...**
3. Select `faaah-0.0.3.vsix`
4. Reload VS Code

## Usage

**Create a Faaah Terminal:**
1. Press `Cmd+Shift+P`
2. Type: **New Terminal (Faaah)**
3. Run commands in this terminal - errors will trigger the sound 🔊

**Manual trigger:**
- Press `Cmd+Shift+P` and type: **Play Faaah Sound**

## Features

- 🔊 Plays faaah.mp3 when terminal commands fail
- 🔊 Works with failed tasks
- ⚙️ Configurable via settings (`faaah.enabled`, `faaah.playOnTerminalError`)

## Files

- `src/extension.ts` - Extension source code
- `out/extension.js` - Compiled extension
- `faaah.mp3` - Sound file
- `faaah-0.0.3.vsix` - Extension package
