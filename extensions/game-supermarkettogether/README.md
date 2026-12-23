# Dear Developers,

This extension will handle the following mod types for *Supermarket Together*:

- **.dll files** will be placed into:
  - `\BepInEx\plugins\`

- **CustomProducts.dll** specifically will be placed into:
  - `\BepInEx\plugins\CustomProducts\`

- **CustomProducts data mods** (non-.dll files such as `.png`, `.json`, etc.) will be placed into:
  - `\BepInEx\plugins\CustomProducts\Products\`

- If your mod files are inside a folder (e.g., `Wonka\image.png`), the folder will be preserved:
  - `\BepInEx\plugins\CustomProducts\Products\Wonka\image.png`

- If your mod files are loose (e.g., `image.png`), they will be placed directly:
  - `\BepInEx\plugins\CustomProducts\Products\image.png`

- All other file types (such as `.png`, `.txt`, `.obj`, etc.) will need to be structured exactly as the game is.

This extension also includes BepInEx auto-download and setup to ensure the mod loader is ready out of the box.

Please feel free to reach out to us if you have any questions.

**Regards,**
TeenierTie58