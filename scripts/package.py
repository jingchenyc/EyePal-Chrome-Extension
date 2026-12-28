"""Package only runtime files; no account, prototype or testing artifacts."""
from pathlib import Path
import subprocess
import sys
import json
import zipfile
root = Path(__file__).resolve().parents[1]
subprocess.run([sys.executable, str(root / 'scripts/build_ui.py'), '--check'], check=True)
manifest = json.loads((root / 'manifest.json').read_text())
out = root / 'dist' / f"eyepal-{manifest['version']}.zip"
out.parent.mkdir(exist_ok=True)
files = [root / 'manifest.json', root / 'LICENSE', root / 'PRIVACY.md', root / 'PRIVACY.zh-TW.md']
for directory in ['_locales', 'background', 'content', 'shared', 'ui', 'offscreen', 'icons']:
    files.extend(p for p in (root / directory).rglob('*') if p.is_file() and not p.name.startswith('.') and p.name != 'template.html')
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as archive:
    for file in sorted(files):
        archive.write(file, file.relative_to(root))
print(out)
