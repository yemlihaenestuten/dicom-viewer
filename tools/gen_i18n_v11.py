#!/usr/bin/env python3
# Çeviri JSON dosyalarından kompakt src/p0e_i18n_v11.js üretir (K dizisi + 16 dil değer dizisi + 17 dilli Yenilikler & V8NEWS).
import json, os, sys
d = sys.argv[1]
LANGS = ['en','de','ko','ja','ru','zh','hi','es','ar','fr','pt','fa','it','pl','uk','az']
keys = json.load(open(os.path.join(d, 'keys_0.json'), encoding='utf-8')) + json.load(open(os.path.join(d, 'keys_1.json'), encoding='utf-8'))
vals = {}
for l in LANGS:
    m = {}
    for h in (0, 1):
        m.update(json.load(open(os.path.join(d, f'{l}_{h}.json'), encoding='utf-8')))
    vals[l] = [m[k] for k in keys]
src = json.load(open(os.path.join(d, 'news_src.json'), encoding='utf-8'))
news = {'tr': src['tr'], 'en': src['en']}
w105 = {'tr': src['v105_tr'], 'en': src['v105_en']}
w106 = {'tr': src['v106_tr'], 'en': src['v106_en']}
for l in LANGS:
    if l == 'en': continue
    obj = json.load(open(os.path.join(d, f'news_{l}.json'), encoding='utf-8'))
    news[l] = obj['news']
    w105[l] = obj['v105']
    w106[l] = obj['v106']
js = [
    '/* SPDX-License-Identifier: GPL-3.0-or-later | Copyright (C) 2026 Medical Physicist Yemliha Enes Tüten */',
    '/* ---------- V.11.2.2: V.10.5-V.11.2 yeni arayüz metinlerinin 16 dilde çevirisi + 17 dilli Yenilikler & Karşılama maddeleri ---------- */',
    '(function(){',
    'const K=' + json.dumps(keys, ensure_ascii=False, separators=(',', ':')) + ';',
    'const D=' + json.dumps(vals, ensure_ascii=False, separators=(',', ':')) + ';',
    'const N=' + json.dumps(news, ensure_ascii=False, separators=(',', ':')) + ';',
    'const W105=' + json.dumps(w105, ensure_ascii=False, separators=(',', ':')) + ';',
    'const W106=' + json.dumps(w106, ensure_ascii=False, separators=(',', ':')) + ';',
    'Object.keys(D).forEach(l=>{if(!EXACT[l])return;const E=EXACT[l],a=D[l];for(let i=0;i<K.length;i++){if(E[K[i]]===undefined)E[K[i]]=a[i];}});',
    "Object.keys(EXACT).forEach(l=>{const E=EXACT[l],b=E['Kısayol: C'];if(!b)return;const p=b.slice(0,-1);'BHJLOQTVXRMDAEKSWZP'.split('').forEach(c=>{const k='Kısayol: '+c;if(E[k]===undefined)E[k]=p+c;});});",
    "Object.keys(N).forEach(l=>{if(typeof NEWS!=='undefined'&&NEWS[l])NEWS[l].items=N[l];});",
    "if(typeof V8NEWS!=='undefined'){Object.keys(V8NEWS).forEach(l=>{if(W106[l]&&V8NEWS[l].length>1){V8NEWS[l][0]=W106[l];V8NEWS[l][1]=W105[l];}});}",
    '})();', ''
]
open(os.path.join(os.path.dirname(__file__), '..', 'src', 'p0e_i18n_v11.js'), 'w', encoding='utf-8').write('\n'.join(js))
print('Generated compact src/p0e_i18n_v11.js:', len(keys), 'keys x', len(LANGS), 'langs')
