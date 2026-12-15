"""Таблица меток для общей таблицы «СЕО План» (раздел 7 инструкции по UTM).
Запуск: python3 scripts/utm_table.py _site vpn-zhurnal.vercel.app > utm.tsv"""
import os, re, sys, html
root, host = sys.argv[1], sys.argv[2]
print('\t'.join(['Тип', 'Сайт', 'Где', 'Страница', 'Метка', 'Ссылка кнопок', 'Ссылка на mamba-res.com с UTM']))
for d, _, fs in sorted(os.walk(root)):
    for f in sorted(fs):
        if f != 'index.html':
            continue
        src = open(os.path.join(d, f), encoding='utf-8').read()
        m = re.search(r'href="(https://mamba-res\.com/trial\?[^"]+)"', src)
        if not m:
            continue
        trial = html.unescape(m.group(1))
        lab = trial.split('utm_content=')[1]
        rel = os.path.relpath(d, root).replace(os.sep, '/')
        page = f'https://{host}/' + ('' if rel == '.' else rel + '/')
        print('\t'.join(['статейник', 'VPN Журнал', host.split('.', 1)[1] if host.endswith('vercel.app') else 'домен', page, lab, trial, trial.replace('/trial?', '/?')]))
