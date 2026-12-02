"""Render source-matched SVG, then export as a JPG via inkscape and ImageMagick."""
from pathlib import Path
import re
from html import escape
html = Path("src/app/observe/sign-order/page.tsx").read_text(encoding="utf-8")
body = re.search(r"const lines = \[(.*?)\] as const", html, re.S)[1]
lines = [escape(x) for x in re.findall(r"'([^']+)'", body)]
assert len(lines) == 2
print('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">')
print('<rect width="1200" height="630" fill="#FFF8E6"/><g font-family="Noto Sans CJK KR, sans-serif" fill="#010D6E">')
print('<text x="76" y="118" font-size="29" font-weight="500">문장 관찰  /  Room Rubato</text>')
print('<text x="76" y="203" font-size="61" font-weight="700">우산 안내문, 무엇을 먼저 쓸까요?</text>')
for x, caption, order in ((76,"A 안내문",(0,1)), (612,"B 안내문",(1,0))):
    print(f'<rect x="{x}" y="270" width="512" height="256" rx="17" fill="#fffdf7" stroke="#8993BD" stroke-width="1.5"/>')
    print(f'<text x="{x+31}" y="336" font-size="27" font-weight="700">{caption}</text>')
    for y, i in zip((405,460),order):
        print(f'<text x="{x+31}" y="{y}" font-size="28">{lines[i]}</text>')
print('</g></svg>')
