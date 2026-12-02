"""Print the original geometric share diagram from the teaching score.

Run from the repository root:
  python scripts/generate-ragtime-share.py > /tmp/ragtime.svg
  inkscape /tmp/ragtime.svg --export-filename=/tmp/ragtime.png
  convert /tmp/ragtime.png -strip -sampling-factor 4:4:4 -quality 87 public/artworks/ragtime-share.jpg
"""
import re
from pathlib import Path

source = Path("src/lib/rhythm-patterns.ts").read_text(encoding="utf8")
def steps(pattern):
    match = re.search(pattern + r"\s*\[([\d,\s]+)\]", source)
    if not match:
        raise ValueError(pattern)
    return [int(part.strip()) for part in match.group(1).split(",")]

beat = steps(r"RHYTHM_PULSE_STEPS:[^=]+=\s*")
layers = [("A", steps(r"\ba:\s*"), 343), ("B", steps(r"\bb:\s*"), 472)]
ink, blue, paper = "#010D6E", "#0042AF", "#FFF8E6"
x = lambda i: 271 + 52*i
pieces = [
    '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">',
    f'<rect width="1200" height="630" fill="{paper}"/>',
    f'<g fill="{ink}" font-family="Noto Sans CJK KR, sans-serif">',
    '<text x="92" y="111" font-size="32" font-weight="500">음악 관찰  /  Room Rubato</text>',
    '<text x="90" y="211" font-size="62" font-weight="700">발은 같은 박자, 소리는 다른 자리</text>',
    '</g>',
    f'<path d="M92 253H1108" stroke="{ink}" opacity=".45"/>',
]
for i in range(16):
    onbeat = i in beat
    pieces.append(f'<path d="M{x(i)} 293V526" stroke="{ink}" opacity="{.34 if onbeat else .13}" stroke-width="{2 if onbeat else 1}"/>')
for label, sequence, y in layers:
    pieces.append(f'<text x="105" y="{y+16}" font-size="47" fill="{ink}" font-family="Noto Sans CJK KR, sans-serif" font-weight="600">{label}</text>')
    pieces.append(f'<path d="M245 {y}H1075" fill="none" stroke="{ink}" opacity=".26"/>')
    for i in sequence:
        pieces.append(f'<circle cx="{x(i)}" cy="{y}" r="15" fill="{blue}"/>')
pieces += [f'<path d="M92 565H1108" stroke="{ink}" opacity=".45"/>', '</svg>']
print("\n".join(pieces))
