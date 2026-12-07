from pathlib import Path
import base64,json
p=Path(__file__).resolve().parent
assets={f.stem:'data:image/png;base64,'+base64.b64encode(f.read_bytes()).decode() for f in (p/'assets').glob('*.png')}
s=(p/'template.js').read_text(encoding='utf-8')
(p/'teriash-galaxy.user.js').write_text(s.replace('/* ASSETS */',json.dumps(assets)).replace('/* CSS */',json.dumps((p/'galaxy.css').read_text(encoding='utf-8'))),encoding='utf-8')
