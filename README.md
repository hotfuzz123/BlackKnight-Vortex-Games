# BlackKnightForge

A tool for packaging extensions into ZIP files. The project requires Python **3.14 or later** and uses [`uv`](https://docs.astral.sh/uv/) to manage its environment.

## Requirements

- Windows
- [`uv`](https://docs.astral.sh/uv/getting-started/installation/) installed

Check that `uv` is available in PowerShell:

```powershell
uv --version
```

## Set up and run

Open PowerShell in the project directory and run:

```powershell
uv sync
uv run python main.py
```

`uv sync` creates a virtual environment and installs dependencies according to `uv.lock`. `uv run` runs the program in that environment.

## Create an extension ZIP

1. Put the extension files in a subdirectory of `extensions` named `game-<name>`. For example: `extensions/game-greenhell`.
2. When prompted with `Enter extension name`, enter the name without the `game-` prefix. For example, enter `greenhell`.
3. The ZIP file is created in `temp` (for example, `temp/game-greenhell.zip`).
4. Enter `q` to quit.

Each time you create a ZIP, the existing contents of `temp` are deleted before the new file is saved. Copy any ZIP files you want to keep elsewhere before packaging another extension.

## Project structure

```text
extensions/   # Source files for extensions (game-<name>)
src/          # Tool source code
temp/         # Generated ZIP files
main.py       # Program entry point
```