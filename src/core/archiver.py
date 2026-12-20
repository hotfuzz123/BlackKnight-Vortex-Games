
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED


def create_zip(
    source_dir: Path,
    folder_name: str,
    output_dir: Path
) -> Path:

    source = (source_dir / folder_name).resolve()

    if not source.is_dir():
        raise FileNotFoundError(source)

    output_dir.mkdir(parents=True, exist_ok=True)

    zip_path = output_dir / f"{folder_name}.zip"

    with ZipFile(zip_path, "w", ZIP_DEFLATED) as archive:

        for item in source.rglob("*"):

            if item.is_symlink():
                continue

            if item.is_file():

                # Không lấy folder cha vào ZIP
                arcname = item.relative_to(source).as_posix()
                archive.write(item, arcname)

    # Verify ZIP structure
    with ZipFile(zip_path, "r") as archive:

        contents = archive.namelist()

        if any(
            name.startswith(f"{folder_name}/")
            for name in contents
        ):
            raise RuntimeError(
                "ZIP contains unwanted parent folder!"
            )
    
    return zip_path