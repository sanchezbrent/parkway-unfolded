#!/usr/bin/env python3
"""Build the separate NJ PBS article mockup from the current app and source paths."""
from pathlib import Path
import html,json,shutil

ROOT=Path(__file__).resolve().parent.parent
SOURCE=ROOT/'source/previews/nj-pbs'
DEST=ROOT/'previews/nj-pbs'

def build_preview():
    DEST.mkdir(parents=True,exist_ok=True)
    for name in ['preview.css','preview.js','credits.js','njpbs-horizontal-white.svg']:
        shutil.copy2(SOURCE/name,DEST/name)
    (DEST/'index.html').write_text((SOURCE/'article.html').read_text())
    app=(ROOT/'index.html').read_text()
    css=(SOURCE/'embed.css').read_text()
    app=app.replace('</head>','<meta name="robots" content="noindex,nofollow"><style id="publication-preview-styles">'+css+'</style></head>')
    app=app.replace('</body>','<script src="credits.js"></script></body>')
    # Preserve relative supporting downloads in this deeper, separate directory.
    for attribute in ['href','src']:
        for directory in ['assets','media']:
            app=app.replace(f'{attribute}="{directory}/',f'{attribute}="../../{directory}/')
    (DEST/'interactive.html').write_text(app)
    data=json.loads((ROOT/'data/study-data.json').read_text())
    records={r['fid']:r for r in data['records']}
    drawings=[]
    for index,fid in enumerate([5483,5687,5496]):
        r=records[fid];points=r['source_xy'];xs,ys=zip(*points)
        scale=min(90/max(max(xs)-min(xs),1),145/max(max(ys)-min(ys),1))
        cx=(min(xs)+max(xs))/2;cy=(min(ys)+max(ys))/2
        path=''.join(('M' if i==0 else 'L')+f'{65+130*index+(p[0]-cx)*scale:.5f} {104-(p[1]-cy)*scale:.5f}' for i,p in enumerate(points))
        drawings.append(f'<path d="{path}" data-source-fid="{fid}" data-source-vertices="{len(points)}"/><text x="{65+130*index}" y="215">Exit {html.escape(r["number"])}</text>')
    svg='<svg xmlns="http://www.w3.org/2000/svg" width="390" height="250" viewBox="0 0 390 250"><g fill="none" stroke="#b8b9ff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">'+''.join(drawings)+'</g><style>text{fill:#e0dfea;stroke:none;text-anchor:middle;font:16px Arial,sans-serif}</style></svg>'
    (DEST/'ramp-shapes.svg').write_text(svg)
    print('Built previews/nj-pbs/')

if __name__=='__main__':build_preview()
