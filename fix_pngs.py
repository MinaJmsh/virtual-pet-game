from pathlib import Path
from PIL import Image
import os

ASSETS = Path("assets")
fixed = 0
failed = []

for path in ASSETS.rglob("*.png"):
    temp = path.with_suffix(".tmp.png")

    try:
        with Image.open(path) as img:
            img.load()

            if "A" in img.getbands() or "transparency" in img.info:
                converted = img.convert("RGBA")
            else:
                converted = img.convert("RGB")

            converted.save(temp, format="PNG", optimize=False)

        os.replace(temp, path)
        fixed += 1
        print(f"Fixed: {path}")

    except Exception as e:
        if temp.exists():
            temp.unlink()
        failed.append((path, str(e)))

print(f"\nRe-encoded: {fixed} PNG files")

for path, error in failed:
    print(f"FAILED: {path} — {error}")