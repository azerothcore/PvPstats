#!/usr/bin/env python3
"""
Extracts the images PvPstats uses from a World of Warcraft 3.3.5a client, so they never have to be
shipped with the project:

  data/emblems/emblem_SS_CC.png     guild emblem symbols (style SS, color CC), cropped to the symbol
  data/emblems/colors.json          average color of every tabard background and border
  data/bg/<type>.jpg                battleground thumbnails, cut from the loading screens

Usage:
  pip install mpyq Pillow
  python tools/extract_client_assets.py "C:/Games/WoW 3.3.5a/Data"
"""

import io
import json
import os
import struct
import sys

try:
    import mpyq
    from PIL import Image, ImageChops, ImageStat
except ImportError:
    sys.exit("Missing modules: run  pip install mpyq Pillow")

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data")

# battleground type (as stored in pvpstats_battlegrounds.type) -> loading screen
LOADING_SCREENS = {
    1: "LoadScreenPvpBattleground.blp",       # Alterac Valley
    2: "LoadScreenWarsongGulch.blp",
    3: "LoadscreenArathiBasin.blp",
    7: "LoadScreenNetherBattlegrounds.blp",   # Eye of the Storm
    9: "LoadScreenNorthrendBG.blp",           # Strand of the Ancients
    30: "LoadScreenIsleOfConquest.blp",
}


def decode_blp(data):
    """BLP2 to RGBA. Palette textures are decoded here: Pillow drops their separate 8-bit alpha."""
    _, compression, alpha_depth, _, _, width, height = struct.unpack_from("<I4B2I", data, 4)
    if compression != 1:
        return Image.open(io.BytesIO(data)).convert("RGBA")

    offset = struct.unpack_from("<16I", data, 20)[0]
    palette = [struct.unpack_from("<4B", data, 148 + i * 4) for i in range(256)]
    count = width * height
    indexes = data[offset:offset + count]
    alpha = data[offset + count:]
    pixels = bytearray(count * 4)

    for i in range(count):
        b, g, r, _ = palette[indexes[i]]
        if alpha_depth == 8:
            a = alpha[i]
        elif alpha_depth == 4:
            a = ((alpha[i >> 1] >> ((i & 1) * 4)) & 15) * 17
        elif alpha_depth == 1:
            a = 255 if (alpha[i >> 3] >> (i & 7)) & 1 else 0
        else:
            a = 255
        pixels[i * 4:i * 4 + 4] = bytes((r, g, b, a))

    return Image.frombytes("RGBA", (width, height), bytes(pixels))


class Client:
    """Reads files from the client MPQs; later patches win."""

    def __init__(self, data_dir):
        self.data_dir = data_dir
        names = []
        for folder in (data_dir, *[os.path.join(data_dir, d) for d in os.listdir(data_dir)
                                   if os.path.isdir(os.path.join(data_dir, d))]):
            names += [os.path.join(folder, f) for f in os.listdir(folder) if f.lower().endswith(".mpq")]

        # base archives first, patches last, so a patch replaces the base file
        names.sort(key=self.load_order)
        self.index = {}
        for name in names:
            try:
                archive = mpyq.MPQArchive(name, listfile=True)
            except Exception:
                continue
            for f in archive.files or []:
                self.index[f.decode("latin1").upper()] = (archive, f)

    def load_order(self, path):
        """Base archives first, then patch.MPQ, patch-2.MPQ, patch-3.MPQ...; the locale folder
        after the root one, as the game client loads them."""
        name = os.path.basename(path).lower()[:-4]
        locale = os.path.normpath(os.path.dirname(path)) != os.path.normpath(self.data_dir)
        if not name.startswith("patch"):
            return (0, locale, 0, name)
        number = name.rsplit("-", 1)[-1]
        return (1, locale, int(number) if number.isdigit() else 1, name)

    def files(self, prefix):
        prefix = prefix.upper()
        return [n for n in self.index if n.startswith(prefix)]

    def image(self, path):
        archive, name = self.index[path.upper()]
        return decode_blp(archive.read_file(name))


def full_layer(client, prefix):
    """Tabard textures are split in an upper (TU) and lower (TL) part and wrap around the chest:
    stack them and move the halves so the symbol ends up whole in the middle."""
    upper = client.image(f"TEXTURES\\GUILDEMBLEMS\\{prefix}_TU_U.BLP")
    lower = client.image(f"TEXTURES\\GUILDEMBLEMS\\{prefix}_TL_U.BLP")
    image = Image.new("RGBA", (upper.width, upper.height + lower.height))
    image.paste(upper, (0, 0))
    image.paste(lower.resize((upper.width, lower.height)), (0, upper.height))
    return ImageChops.offset(image, upper.width // 2, 0)


def average_color(image):
    stat = ImageStat.Stat(image.convert("RGB"), mask=image.split()[3])
    return [int(c) for c in stat.mean]


def extract_emblems(client):
    out = os.path.join(ROOT, "emblems")
    os.makedirs(out, exist_ok=True)
    colors = {"background": {}, "border": {}}

    for path in client.files("TEXTURES\\GUILDEMBLEMS\\"):
        name = path.rsplit("\\", 1)[-1]  # MPQ paths always use backslashes
        if not name.endswith("_TU_U.BLP"):
            continue

        parts = name[:-len("_TU_U.BLP")].split("_")
        kind = parts[0].lower()
        try:
            layer = full_layer(client, "_".join(parts))
        except KeyError:
            continue

        if kind == "emblem":
            box = layer.getbbox()
            if box:
                layer.crop(box).save(os.path.join(out, f"emblem_{int(parts[1]):02d}_{int(parts[2]):02d}.png"))
        elif kind == "border":
            colors["border"][f"{int(parts[1])}_{int(parts[2])}"] = average_color(layer)
        elif kind == "background":
            colors["background"][str(int(parts[1]))] = average_color(layer)

    with open(os.path.join(out, "colors.json"), "w") as f:
        json.dump(colors, f)

    print(f"emblems: {len(os.listdir(out)) - 1} symbols, {len(colors['background'])} backgrounds, "
          f"{len(colors['border'])} borders")


def extract_battlegrounds(client):
    out = os.path.join(ROOT, "bg")
    os.makedirs(out, exist_ok=True)

    for bg_type, name in LOADING_SCREENS.items():
        try:
            image = client.image("INTERFACE\\GLUES\\LOADINGSCREENS\\" + name).convert("RGB")
        except KeyError:
            print("missing loading screen:", name)
            continue

        # the game shows loading screens at 4:3; keep the middle band, without the logo and the loading bar
        image = image.resize((1024, 768), Image.LANCZOS).crop((0, 250, 1024, 610))
        image.resize((240, 84), Image.LANCZOS).save(os.path.join(out, f"{bg_type}.jpg"), quality=85)

    print(f"battlegrounds: {len(os.listdir(out))} thumbnails")


def main():
    if len(sys.argv) != 2 or not os.path.isdir(sys.argv[1]):
        sys.exit(__doc__)

    client = Client(sys.argv[1])
    extract_emblems(client)
    extract_battlegrounds(client)


if __name__ == "__main__":
    main()
