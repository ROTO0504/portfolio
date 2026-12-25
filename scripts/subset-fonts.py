"""LINE Seed JP を「サイトで使っている字」と「残り」の2つに分ける。

ふだんは小さい方だけが読み込まれ、使っていなかった字が増えたときは残りの方が自動で読み込まれる。
文章を大きく増やしたら実行し直す:
  pip install fonttools brotli
  python3 scripts/subset-fonts.py <元の TTF があるフォルダ>
"""
import pathlib, re, sys
from fontTools import subset
from fontTools.ttLib import TTFont

root = pathlib.Path(__file__).resolve().parent.parent
source = pathlib.Path(sys.argv[1])
used = set(range(0x20, 0x7F)) | set(range(0x3040, 0x3100)) | set(range(0x3000, 0x3020)) | {0xA9, 0x2013, 0x2014, 0x2026, 0xFF01, 0xFF08, 0xFF09, 0xFF1A, 0xFF1F}
for path in (root / "src").rglob("*"):
    # VScode.json などの素材は対象外。文章が入るファイルだけを見る
    if path.suffix in {".astro", ".tsx", ".md"} or path.name == "logs.json":
        used |= {ord(c) for c in path.read_text() if ord(c) >= 0x20}


def css_range(codes):
    out, codes = [], sorted(codes)
    start = prev = codes[0]
    for c in codes[1:] + [None]:
        if c is not None and c == prev + 1:
            prev = c
            continue
        out.append(f"U+{start:X}" if start == prev else f"U+{start:X}-{prev:X}")
        start = prev = c
    return ", ".join(out)


css = "/* scripts/subset-fonts.py が書き出したファイル。直接編集しない */\n"
# 範囲が重なるときは後に書いた方が優先されるので、残りの方は範囲を書かずに先に置く（CSS が大きくなるのを防ぐ）
for name, weight in (("Rg", 400), ("Bd", 700)):
    ttf = source / f"LINESeedJP_TTF_{name}.ttf"
    have = set(TTFont(ttf).getBestCmap())
    for part, codes in (("rest", have - used), ("base", have & used)):
        file = f"LINESeedJP_{name}.{part}.woff2"
        options = subset.Options(flavor="woff2", layout_features=["*"])
        font = subset.load_font(str(ttf), options)
        s = subset.Subsetter(options)
        s.populate(unicodes=codes)
        s.subset(font)
        subset.save_font(font, str(root / "public/fonts" / file), options)
        unicode_range = f"\n  unicode-range: {css_range(codes)};" if part == "base" else ""
        css += f'''@font-face {{
  font-family: "LINE Seed JP";
  src: url("/fonts/{file}") format("woff2");
  font-weight: {weight};
  font-display: swap;{unicode_range}
}}
'''
(root / "src/styles/fonts.css").write_text(css)
