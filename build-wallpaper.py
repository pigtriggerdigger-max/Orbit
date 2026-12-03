"""Embed the four optimized WebP wallpapers in the portable launcher."""
from base64 import b64encode
from pathlib import Path
import re

root = Path(__file__).parent
css_file = root / 'styles.css'
css = css_file.read_text(encoding='utf-8-sig')
keys = ('blue-hour', 'dunes', 'evergreen', 'ink-paper')
variables = []
for key in keys:
    art = (root / 'assets' / f'wallpaper-{key}.webp').read_bytes()
    variables.append(f'--wallpaper-{key}:url("data:image/webp;base64,{b64encode(art).decode("ascii")}");')
block = '/* wallpaper-assets:start */\n:root{\n  ' + '\n  '.join(variables) + '\n}\n/* wallpaper-assets:end */'
css, count = re.subn(r'/\* wallpaper-assets:start \*/.*?/\* wallpaper-assets:end \*/', lambda _: block, css, flags=re.S)
if count != 1:
    raise RuntimeError('Expected one wallpaper assets block')
css_file.write_text(css, encoding='utf-8', newline='')
print('Embedded four generated WebP wallpapers')