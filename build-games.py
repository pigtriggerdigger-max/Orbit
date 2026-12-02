from pathlib import Path
import base64,json,mimetypes,re
root=Path(__file__).parent
bundles={}
for name in ['2048','hextris']:
 folder=root/'games'/name
 def asset(path):
  data=path.read_bytes();return 'data:'+str(mimetypes.guess_type(str(path))[0] or 'application/octet-stream')+';base64,'+base64.b64encode(data).decode()
 def css(path):
  text=path.read_text(encoding='utf-8')
  def url(m):
   target=path.parent/m.group(1).strip(' \"\'')
   return 'url("'+asset(target)+'")' if target.is_file() else 'none'
  return re.sub(r'url\(([^)]+)\)',url,text)
 h=(folder/'index.html').read_text(encoding='utf-8')
 def script(m):
  path=folder/m.group(1)
  if not path.is_file():return ''
  return '<script>'+path.read_text(encoding='utf-8').replace('</script','<\\/script')+'</script>'
 h=re.sub(r'<script\b[^>]*src=[\"\']([^\"\']+)[\"\'][^>]*>\s*</script>',script,h,flags=re.I)
 def style(m):
  tag=m.group(0); match=re.search(r'href=[\"\']([^\"\']+)',tag)
  if not match:return ''
  path=folder/match.group(1)
  return '<style>'+css(path)+'</style>' if path.suffix=='.css' and path.is_file() else ''
 h=re.sub(r'<link\b[^>]*>',style,h,flags=re.I)
 for path in sorted((folder/'images').rglob('*') if (folder/'images').exists() else [],key=lambda p:len(str(p)),reverse=True):
  if path.is_file():h=h.replace('./'+path.relative_to(folder).as_posix(),asset(path)).replace(path.relative_to(folder).as_posix(),asset(path))
 h=h.replace('<head>', '<head><meta http-equiv="Content-Security-Policy" content="default-src data: blob:; script-src &apos;unsafe-inline&apos; &apos;unsafe-eval&apos; data: blob:; style-src &apos;unsafe-inline&apos; data:; connect-src &apos;none&apos;"><script>window.ga=function(){};</script>')
 bundles[name]=base64.b64encode(h.encode()).decode()
(root/'game-bundles.js').write_text('const ORBIT_GAME_BUNDLES='+json.dumps(bundles)+';',encoding='utf-8')
print('Packed 2048 and Hextris without external gameplay assets')
