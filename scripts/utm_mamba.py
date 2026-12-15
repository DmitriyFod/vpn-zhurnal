"""Метки Mamba VPN для сайтов-сателлитов: сборка ссылок и проверка готового сайта.

Проверка:  python3 utm_mamba.py <папка сайта> <хост> <сайт> <код сайта> <где>
Пример:    python3 utm_mamba.py build/luchshiy-vpn luchshiy-vpn.vercel.app luchshiy-vpn luchshiy vc
Код возврата 0 — ошибок нет, 1 — есть ошибки.
"""
import html, os, re, sys
from urllib.parse import parse_qsl, urlparse

BASE = 'https://mamba-vpn.com'
WHERE = {'vc': 'адрес <сайт>.vercel.app', 'dm': 'свой домен'}
RETIRED = {'gp', 'gh'}          # были у копий на GitHub до 12.12.2026 — не использовать
MAX_LABEL = 40
# Занятые коды сайтов: код -> сайт. Новый сайт — добавить строку сюда и в таблицу в инструкции.
TAKEN = {
    'luchshiy': 'luchshiy-vpn', 'youtube': 'vpn-dlya-yutuba', 'iphone': 'vpn-dlya-iphone',
    'bot': 'vpn-bot-telegram', 'happ': 'happ-vpn-podpiska', 'nerab': 'vpn-ne-rabotaet',
    'android': 'vpn-na-android', 'pk': 'vpn-dlya-pk', 'v2ray': 'v2raytun-gid', 'vless': 'vless-gid',
    'happgid': 'happ-gid', 'zhurnal': 'vpn-zhurnal',
}
KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']


def label(code, where, page='main'):
    """Метка страницы: sat_<код сайта>_<где>_<страница>. Главная — main."""
    if not re.fullmatch(r'[a-z0-9]+', code):
        raise ValueError(f'код сайта «{code}»: только a-z и 0-9, без дефисов и подчёркиваний')
    if where in RETIRED or where not in WHERE:
        raise ValueError(f'где «{where}»: допустимо {sorted(WHERE)}')
    if not re.fullmatch(r'[a-z0-9]+(-[a-z0-9]+)*', page):
        raise ValueError(f'страница «{page}»: только a-z, 0-9 и дефис')
    lab = f'sat_{code}_{where}_{page}'
    if len(lab) > MAX_LABEL:
        raise ValueError(f'метка {lab} длиннее {MAX_LABEL} символов')
    return lab


def links(host, site, code, where, page='main'):
    """Возвращает (метка, ссылка кнопок на оплату пробного периода, ссылка на главную Mamba VPN).
    В HTML ссылку вставлять через html.escape(...): «&» в href пишется как «&amp;»."""
    lab = label(code, where, page)
    q = f'utm_source={host}&utm_medium=satellite&utm_campaign={site}&utm_content={lab}'
    return lab, f'{BASE}/trial?{q}', f'{BASE}/?{q}'


def page_code(path, root):
    """index.html -> main; na-pk.html и na-pk/index.html -> na-pk; blog/x.html -> blog-x."""
    rel = os.path.relpath(path, root).replace(os.sep, '/')
    rel = re.sub(r'(^|/)index\.html$', '', rel)
    rel = re.sub(r'\.html$', '', rel).strip('/')
    return rel.replace('/', '-') or 'main'


A_HREF = re.compile(r'<a\b[^>]*?\bhref\s*=\s*(["\'])(.*?)\1', re.I | re.S)


def check(root, host, site, code, where):
    errors, notes, pages, total = [], [], 0, 0
    if TAKEN.get(code, site) != site:
        errors.append(f'код «{code}» уже занят сайтом {TAKEN[code]}')
    if site in TAKEN.values() and TAKEN.get(code) != site:
        errors.append(f'у сайта {site} уже есть код «{[k for k, v in TAKEN.items() if v == site][0]}»')
    if code not in TAKEN:
        notes.append(f'код «{code}» новый — добавить в TAKEN и в таблицу меток')
    for d, _, files in sorted(os.walk(root)):
        for f in sorted(files):
            if not f.endswith('.html'):
                continue
            path = os.path.join(d, f)
            page = page_code(path, root)
            src = open(path, encoding='utf-8', errors='ignore').read()
            pages += 1
            n = 0
            try:
                want = label(code, where, page)
            except ValueError as e:
                want = None
                page_err = str(e)
            for _, raw in A_HREF.findall(src):
                url = html.unescape(raw.strip())
                p = urlparse(url)
                nl = p.netloc.lower()
                if nl in ('t.me', 'telegram.me') and p.path.strip('/').lower().startswith('mamba_vpn_bot'):
                    errors.append(f'{page}: ссылка на бота {url} — имя бота пишется текстом')
                    continue
                if nl not in ('mamba-vpn.com', 'www.mamba-vpn.com'):
                    continue
                n += 1
                if want is None:
                    errors.append(f'{page}: {page_err}')
                    continue
                if p.scheme != 'https' or nl != 'mamba-vpn.com':
                    errors.append(f'{page}: адрес должен начинаться с {BASE} — {url}')
                if p.path not in ('/trial', '/'):
                    notes.append(f'{page}: ссылка не на /trial и не на главную — {p.path}')
                q = parse_qsl(p.query, keep_blank_values=True)
                exp = [('utm_source', host), ('utm_medium', 'satellite'), ('utm_campaign', site), ('utm_content', want)]
                if q != exp:
                    got = dict(q)
                    diff = [f'{k}={got.get(k)!r}, нужно {v!r}' for k, v in exp if got.get(k) != v]
                    extra = [k for k, _ in q if k not in KEYS]
                    if not diff and not extra:
                        diff = ['порядок параметров: ' + ', '.join(k for k, _ in q)]
                    errors.append(f'{page}: {"; ".join(diff + ([f"лишние параметры {extra}"] if extra else []))} — {url}')
                if re.search(r'&(?!amp;)', raw):
                    errors.append(f'{page}: в href «&» не заменён на «&amp;»')
            total += n
            if n == 0:
                notes.append(f'{page}: нет ссылок на Mamba VPN (для служебных файлов это нормально)')
    return dict(pages=pages, links=total, errors=errors, notes=notes)


if __name__ == '__main__':
    if len(sys.argv) != 6:
        sys.exit(__doc__)
    r = check(*sys.argv[1:6])
    print(f"страниц {r['pages']}, ссылок на Mamba VPN {r['links']}, ошибок {len(r['errors'])}")
    for e in r['errors']:
        print('ОШИБКА', e)
    for e in r['notes']:
        print('заметка', e)
    sys.exit(1 if r['errors'] else 0)
