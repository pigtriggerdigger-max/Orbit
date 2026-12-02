from pathlib import Path
import re
import json
import xml.etree.ElementTree as ET

root = Path(__file__).parent
html = (root / 'index.html').read_text(encoding='utf-8-sig')
body = re.search(r'<body>(.*)</body>', html, re.S).group(1)
body = re.sub(r'\s(hidden|required|selected|disabled|checked)(?=[\s>])', r' \1="\1"', body)
css = (root / 'styles.css').read_text(encoding='utf-8-sig')
js = (root / 'app.js').read_text(encoding='utf-8-sig')
browser_js = (root / 'browser.js').read_text(encoding='utf-8-sig')
js = (root / 'game-bundles.js').read_text(encoding='utf-8') + '\n' + js + '\n' + browser_js
release_file = root / 'public-release.json'
if release_file.exists():
    target = json.loads(release_file.read_text(encoding='utf-8')).get('url', '')
    if target.startswith('https://'):
        js = 'if(location.hostname === \"cdn.jsdelivr.net\") location.replace(' + json.dumps(target) + ');\n' + js
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%"><title>Orbit</title><style>:root{{position:fixed;inset:0;width:100vw;height:100vh;display:block}}foreignObject{{width:100vw;height:100vh}}</style><foreignObject width="100%" height="100%"><html xmlns="http://www.w3.org/1999/xhtml" lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"/><style><![CDATA[{css}]]></style></head><body>{body}<script><![CDATA[{js}]]></script></body></html></foreignObject></svg>'''
ET.fromstring(svg)
(root / 'orbit.svg').write_text(svg, encoding='utf-8')
print('Built orbit.svg')
