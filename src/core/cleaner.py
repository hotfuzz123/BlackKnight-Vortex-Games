import shutil
from pathlib import Path


def clean_directory(directory: Path) -> None:
    """Delete and recreate directory."""

    if directory.exists():
        shutil.rmtree(directory)

    directory.mkdir(parents=True, exist_ok=True)

    print(f"[CLEAN] Recreated: {directory}")