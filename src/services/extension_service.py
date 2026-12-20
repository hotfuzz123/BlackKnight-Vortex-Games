import tempfile
import shutil
from pathlib import Path

from src.config import EXTENSIONS_DIR, TEMP_DIR
from src.core.cleaner import clean_directory
from src.core.archiver import create_zip


def build_extension(folder_name: str) -> Path:

    folder_name = folder_name.strip()

    # Validate input
    if not folder_name or folder_name in {".", ".."}:
        raise ValueError("Invalid folder name")

    if Path(folder_name).name != folder_name:
        raise ValueError("Invalid folder name")

    # Search folder using prefix
    folder_path = EXTENSIONS_DIR / f"game-{folder_name}"

    if not folder_path.is_dir():
        raise FileNotFoundError(
            f"Folder not found: game-{folder_name}"
        )

    # Use actual folder name for ZIP
    folder_name = folder_path.name

    # Create ZIP in staging directory
    with tempfile.TemporaryDirectory(
        dir=EXTENSIONS_DIR.parent,
        prefix=".build_"
    ) as staging:

        zip_file = create_zip(
            EXTENSIONS_DIR,
            folder_name,
            Path(staging)
        )

        # Delete and recreate temp
        clean_directory(TEMP_DIR)

        # Move ZIP into temp
        destination = TEMP_DIR / zip_file.name

        shutil.move(
            str(zip_file),
            str(destination)
        )

    return destination
