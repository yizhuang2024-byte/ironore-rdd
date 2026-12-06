"""把 site/index.html（Artifact 預覽用，只有內容）包成 GitHub Pages 用的完整網頁 index.html，
並把可公開的資料檔複製到 data/。monthly.json 含需授權的價格資料，不複製。"""
import pathlib, shutil
root = pathlib.Path(__file__).resolve().parent.parent
src = (root / 'site' / 'index.html').read_text(encoding='utf-8')
cut = src.index('<div class="band notice">')
head, body = src[:cut].strip(), src[cut:].strip()
page = ('<!doctype html>\n<html lang="zh-Hant-TW">\n<head>\n<meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
        f'{head}\n</head>\n<body>\n{body}\n</body>\n</html>\n')
(root / 'index.html').write_text(page, encoding='utf-8')
public = ['events.json', 'cars.json', 'robustness.json', 'placebo.json']
(root / 'data').mkdir(exist_ok=True)
for f in public:
    shutil.copy(root / 'site' / 'data' / f, root / 'data' / f)
print('built index.html and data/:', ', '.join(public))
