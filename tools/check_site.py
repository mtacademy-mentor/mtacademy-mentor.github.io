"""Check static links, shared markup, language pairs and policy invariants offline."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
from xml.etree import ElementTree
import re

ROOT = Path(__file__).resolve().parents[1]
FILES = {str(p.relative_to(ROOT)) for p in ROOT.rglob('*') if p.is_file() and '.git' not in p.parts}
PAGES = ('index.html', 'faq.html', 'terms.html')
errors = []


class Page(HTMLParser):
    def __init__(self, name):
        super().__init__()
        self.name = name
        self.ids = set()
        self.links = []
        self.headings = 0
        self.html = (ROOT / name).read_text(encoding='utf8')
        self.feed(self.html)

    def require(self, ok, msg):
        if not ok:
            errors.append(f'{self.name}:{self.getpos()[0]} {msg}')

    def handle_starttag(self, tag, attrs):
        d = dict(attrs)
        if tag == 'h1':
            self.headings += 1
        if 'id' in d:
            self.require(d['id'] not in self.ids, 'duplicate id ' + d['id'])
            self.ids.add(d['id'])
        if tag == 'script':
            self.require(d.get('src', '').startswith('assets/js/'), 'nonlocal or inline script')
        self.require(not any(k.startswith('on') or k == 'style' for k in d), 'inline script/style')
        if tag == 'img':
            self.require(all(k in d for k in ['alt', 'width', 'height']), 'image missing alt or size')
        if d.get('target') == '_blank':
            self.require({'noopener', 'noreferrer'} <= set(d.get('rel', '').split()), 'unsafe new tab')
        for key in ('data-label-', 'data-alt-', 'data-'):
            self.require((key + 'ar' in d) == (key + 'en' in d), 'unpaired translation ' + key)
        for key in ('aria-labelledby', 'aria-describedby', 'aria-controls'):
            self.links.extend('#' + value for value in d.get(key, '').split())
        self.links.extend(d[k] for k in ('href', 'src') if k in d)
        self.links.extend(item.split()[0] for item in d.get('srcset', '').split(',') if item.strip())


pages = {name: Page(name) for name in PAGES}
shared = {}
for name, page in pages.items():
    page.require(page.headings == 1, 'expected a single h1')
    for link in page.links:
        url = urlsplit(link)
        if url.scheme or url.netloc:
            page.require(url.scheme in ['https', 'mailto', 'tel'], 'unexpected protocol ' + link)
            continue
        target = unquote(url.path).lstrip('/') or name
        page.require(target in FILES, 'missing or mis-cased file ' + target)
        if url.fragment:
            page.require(target in pages and unquote(url.fragment) in pages[target].ids, 'broken fragment ' + link)
    for pattern in ['<aside class="promo-banner".*?</aside>', '<div class="promotion-popup".*?</section>',
                    '<meta http-equiv="Content-Security-Policy".*?>']:
        match = re.search(pattern, page.html, re.S)
        value = ' '.join(match.group().split()) if match else ''
        page.require(value and shared.setdefault(pattern, value) == value, 'missing or inconsistent ' + pattern)
for css in (ROOT / 'assets/css').glob('*.css'):
    for url in re.findall(r'url\(["\x27]?([^"\x27)]+)', css.read_text()):
        path = (css.parent / url).resolve().relative_to(ROOT)
        if str(path) not in FILES:
            errors.append(f'{css.name} missing {path}')
for loc in ElementTree.parse(ROOT / 'sitemap.xml').iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc'):
    if (urlsplit(loc.text).path.lstrip('/') or 'index.html') not in pages:
        errors.append('Unknown sitemap entry ' + loc.text)
if errors:
    raise SystemExit('\n'.join(errors))
print(f'Checked {len(pages)} pages and {sum(len(p.links) for p in pages.values())} references')
