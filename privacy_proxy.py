"""Local-only Orbit privacy relay. Run: python privacy_proxy.py"""
import html, http.client, ipaddress, socket, ssl, os, re, shutil, subprocess, tempfile
from html.parser import HTMLParser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit, urljoin, parse_qs, quote
from concurrent.futures import ThreadPoolExecutor

ROOT = Path(__file__).parent
LIMIT = 3 * 1024 * 1024
POOL = ThreadPoolExecutor(max_workers=4)

def destination(value):
    u = urlsplit(value)
    if u.scheme != 'https' or not u.hostname or u.username or u.password or u.port not in (None, 443):
        raise ValueError('Use a public HTTPS website on its standard port.')
    addresses = socket.getaddrinfo(u.hostname, 443, socket.AF_INET, socket.SOCK_STREAM)
    ips = {a[4][0] for a in addresses}
    if not ips or any(not ipaddress.ip_address(ip).is_global for ip in ips):
        raise ValueError('Only public websites can be requested.')
    return u, sorted(ips)[0]

def tls_context():
    context = ssl.create_default_context()
    for key in ('SSL_CERT_FILE', 'REQUESTS_CA_BUNDLE', 'CURL_CA_BUNDLE'):
        path = os.environ.get(key)
        if path and Path(path).is_file(): context.load_verify_locations(cafile=path)
    return context

class PinnedHTTPS(http.client.HTTPSConnection):
    def __init__(self, host, ip):
        super().__init__(host, timeout=12, context=tls_context())
        self.ip = ip
    def connect(self):
        self.sock = self._context.wrap_socket(socket.create_connection((self.ip,443),12), server_hostname=self.host)

def fetch(url, redirects=0):
    if redirects > 4: raise ValueError('Too many redirects.')
    u, ip = destination(url)
    curl = shutil.which('curl.exe') or shutil.which('curl')
    if curl:
        content, mime, status, location = fetch_with_curl(curl, url, u, ip)
        if status in (301, 302, 303, 307, 308):
            if not location: raise ValueError('Invalid redirect.')
            return fetch(urljoin(url, location), redirects+1)
        if status != 200: raise ValueError('Website returned HTTP '+str(status)+'.')
        return content, mime, url
    conn = PinnedHTTPS(u.hostname, ip)
    try:
        conn.request('GET', (u.path or '/') + ('?' + u.query if u.query else ''), headers={'User-Agent':'OrbitPrivacyPreview/1.0','Accept':'text/html,image/png,image/jpeg,image/webp','Accept-Encoding':'identity'})
        r = conn.getresponse()
        if r.status in (301,302,303,307,308):
            location = r.getheader('Location')
            if not location: raise ValueError('Invalid redirect.')
            return fetch(urljoin(url,location), redirects+1)
        if r.status != 200: raise ValueError('Website returned HTTP '+str(r.status)+'.')
        content = r.read(LIMIT+1)
        if len(content)>LIMIT: raise ValueError('This page is too large for the preview.')
        return content,r.getheader('Content-Type',''),url
    finally: conn.close()

def fetch_with_curl(curl, url, parsed, ip):
    # Windows curl uses Schannel and the same trusted certificate store as the
    # user's browser. --resolve pins the already-validated public IP while
    # retaining the original hostname for TLS and the HTTP Host header.
    host = parsed.hostname.encode('idna').decode('ascii')
    with tempfile.TemporaryDirectory(prefix='orbit-preview-') as folder:
        header_file = Path(folder) / 'headers.txt'
        command = [
            curl, '--disable', '--silent', '--show-error', '--proto', '=https',
            '--connect-timeout', '6', '--max-time', '12', '--max-filesize', str(LIMIT),
            '--user-agent', 'OrbitPrivacyPreview/1.0',
            '--header', 'Accept: text/html,image/png,image/jpeg,image/webp,image/gif',
            '--header', 'Accept-Encoding: identity',
            '--resolve', f'{host}:443:{ip}', '--dump-header', str(header_file),
            '--output', '-', url,
        ]
        flags = getattr(subprocess, 'CREATE_NO_WINDOW', 0)
        process = subprocess.Popen(command, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
                                   stdin=subprocess.DEVNULL, creationflags=flags)
        content = bytearray()
        try:
            while len(content) <= LIMIT:
                chunk = process.stdout.read(min(65536, LIMIT + 1 - len(content)))
                if not chunk: break
                content.extend(chunk)
            if len(content) > LIMIT:
                raise ValueError('This page is too large for the preview.')
            result = process.wait(timeout=2)
        except BaseException:
            if process.poll() is None: process.kill()
            process.wait()
            raise
        if result != 0:
            raise ValueError('The HTTPS request failed or exceeded the preview limit.')
        if header_file.stat().st_size > 65536:
            raise ValueError('The website returned oversized response headers.')
        blocks = re.split(rb'\r?\n\r?\n', header_file.read_bytes())
        block = next((part for part in reversed(blocks) if re.match(rb'HTTP/\S+\s+\d+', part)), b'')
        lines = block.splitlines()
        match = re.match(rb'HTTP/\S+\s+(\d+)', lines[0]) if lines else None
        if not match: raise ValueError('The website returned an invalid response.')
        headers = {}
        for line in lines[1:]:
            if b':' in line:
                key, value = line.split(b':', 1)
                headers[key.decode('ascii', 'ignore').lower()] = value.decode('latin-1').strip()
        return bytes(content), headers.get('content-type', ''), int(match.group(1)), headers.get('location')

def relay(url): return '/browse?url='+quote(url,safe='')

class Reader(HTMLParser):
    allowed = {'p','div','span','main','article','section','header','footer','nav','aside','h1','h2','h3','h4','h5','h6','ul','ol','li','dl','dt','dd','strong','em','b','i','small','pre','code','blockquote','br','hr','table','thead','tbody','tr','td','th','a','img','figure','figcaption','details','summary'}
    suppressed = {'script','style','iframe','object','embed','svg','math','template','noscript','head'}
    def __init__(self,base):
        super().__init__(convert_charrefs=True); self.base=base; self.out=[]; self.depth=0
    def handle_starttag(self,tag,attrs):
        if tag in self.suppressed: self.depth+=1; return
        if self.depth or tag not in self.allowed: return
        attrs=dict(attrs); keep=''
        if tag=='a':
            url=urljoin(self.base,attrs.get('href',''))
            if urlsplit(url).scheme=='https': keep=' href="'+html.escape(relay(url),quote=True)+'"'
        if tag=='img':
            url=urljoin(self.base,attrs.get('src',''))
            if urlsplit(url).scheme!='https': return
            keep=' src="'+html.escape(relay(url)+'&image=1',quote=True)+'" alt="'+html.escape(attrs.get('alt',''),quote=True)+'" loading="lazy"'
        self.out.append('<'+tag+keep+'>')
    def handle_endtag(self,tag):
        if tag in self.suppressed:
            self.depth=max(0,self.depth-1); return
        if not self.depth and tag in self.allowed and tag not in ('img','br','hr'): self.out.append('</'+tag+'>')
    def handle_data(self,data):
        if not self.depth:self.out.append(html.escape(data))

class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args): pass
    def send(self,status,body,mime='text/html; charset=utf-8',proxy=False):
        self.send_response(status); self.send_header('Content-Type',mime)
        self.send_header('Cross-Origin-Opener-Policy','same-origin')
        self.send_header('Cross-Origin-Embedder-Policy','credentialless')
        self.send_header('Permissions-Policy','cross-origin-isolated=(self "http://127.0.0.1:4182")')
        self.send_header('Cache-Control','no-store'); self.send_header('Referrer-Policy','no-referrer'); self.send_header('X-Content-Type-Options','nosniff')
        if proxy:self.send_header('Content-Security-Policy',"sandbox allow-same-origin; default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; script-src 'none'; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'; frame-ancestors 'self'")
        self.end_headers(); self.wfile.write(body if isinstance(body,bytes) else body.encode())
    def do_GET(self):
        if self.headers.get('Host') not in ('127.0.0.1:4180','localhost:4180'):
            self.send(403,'Invalid host.');return
        u=urlsplit(self.path)
        if u.path=='/browse':
            try:
                q=parse_qs(u.query); target=q.get('url',[''])[0]
                content,mime,final=POOL.submit(fetch,target).result(timeout=60)
                if q.get('image')==['1']:
                    kind=mime.split(';')[0].lower()
                    if kind not in ('image/png','image/jpeg','image/webp','image/gif','image/avif','image/svg+xml'):raise ValueError('Unsupported image.')
                    self.send(200,content,kind,True);return
                if 'text/html' not in mime:raise ValueError('This preview supports HTML pages only.')
                reader=Reader(final);reader.feed(content.decode('utf-8',errors='replace'))
                page='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{max-width:900px;margin:30px auto;padding:20px;font:16px/1.6 system-ui;background:#171c28;color:#e5e9f2}a{color:#b6cafa}img{max-width:100%;height:auto}pre{white-space:pre-wrap}nav{margin-bottom:25px}.relay-note{padding:14px;border:1px solid #465169;font-size:13px}</style><p class="relay-note">Privacy preview: scripts, forms, cookies and remote styles are disabled. Links and images go through the local relay.</p>'+''.join(reader.out)
                self.send(200,page,proxy=True)
            except Exception as exc:self.send(502,'<main data-preview-error="true"><h1>Page unavailable</h1><p>'+html.escape(str(exc))+'</p><p>Try another HTTPS address or Reload.</p></main>',proxy=True)
            return
        files={'/':'index.html','/index.html':'index.html','/orbit.svg':'orbit.svg','/app.js':'app.js','/browser.js':'browser.js','/styles.css':'styles.css','/game-bundles.js':'game-bundles.js'}
        if u.path.startswith('/games/aetherbound/'):
            import mimetypes
            game_root = (ROOT / 'games' / 'aetherbound').resolve()
            target = (ROOT / u.path.lstrip('/')).resolve()
            if game_root not in target.parents or not target.is_file():
                self.send(404,'Not found.');return
            self.send(200,target.read_bytes(),mimetypes.guess_type(str(target))[0] or 'application/octet-stream');return
        if u.path not in files:self.send(404,'Not found.');return
        name=files[u.path]
        mime='application/javascript' if name.endswith('.js') else 'text/css' if name.endswith('.css') else 'image/svg+xml' if name.endswith('.svg') else 'text/html'
        self.send(200,(ROOT/name).read_bytes(),mime+'; charset=utf-8')

if __name__=='__main__':
    print('Orbit local privacy prototype: http://127.0.0.1:4180 (Ctrl+C to stop)')
    ThreadingHTTPServer(('127.0.0.1',4180),Handler).serve_forever()
