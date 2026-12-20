from src.services.extension_service import build_extension


def run_terminal():

    print("=" * 45)
    print("       BLACKKNIGHTFORGE ZIP TOOL")
    print("=" * 45)

    while True:

        folder_name = input(
            "\nEnter extension name (Q to quit): "
        ).strip()

        if folder_name.lower() == "q":
            print("[EXIT] Goodbye!")
            break

        try:
            result = build_extension(folder_name)

            print(f"[SUCCESS] Created: {result}")

        except Exception as error:
            print(f"[ERROR] {error}")