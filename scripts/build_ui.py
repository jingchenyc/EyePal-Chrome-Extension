"""Generate entry points from the single UI template; --check detects drift."""
from pathlib import Path
import sys
root=Path(__file__).resolve().parents[1]
template=(root/'ui/template.html').read_text()
for page,kind,initial in [('popup','popup','home'),('options','options','settings'),('stats','options','home')]:
    target=root/'ui'/page/'index.html'
    expected=template.replace('{{BODY_CLASS}}',kind).replace('{{INITIAL_PAGE}}',initial)
    if '--check' in sys.argv:
        if not target.exists() or target.read_text()!=expected: raise SystemExit(f'Run python3 scripts/build_ui.py: {target}')
    else: target.write_text(expected)
