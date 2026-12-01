"""Content audit, step 4: turn audit/results.json into audit/content-audit.html (and a CSV) for review.
usage: python -I tools/audit_report.py <site root>"""
import sys, json, html, pathlib, re, csv, datetime
root = pathlib.Path(sys.argv[1]); R = json.loads((root / 'audit/results.json').read_text(encoding='utf-8'))
RES = ('blog-', 'how-to-', 'kb-', 'news-', 'live-session-', 'whitepaper-', 'cyber-learning-', 'case-study-', 'datasheet-', 'ebook-', 'guide-', 'author-', 'policy-template-', 'careers-')
def group(p):
    if p == 'index.html': return 'Homepage'
    if p.startswith(RES): return 'Resources & articles'
    return 'Core pages'
def sev(p, r):
    core = group(p) != 'Resources & articles'
    changed_meta = not r['title_same'] or not r['meta_same'] or (r['h1'][0] and not r['h1_same'])
    if r['missing'] and (core or r['missing_share'] > .15): return 'High'
    if core and changed_meta: return 'High'
    if r['missing'] or changed_meta: return 'Medium'
    if r['added']: return 'Low'
    return 'OK'
rows = []
for p, r in R.items():
    r['group'] = group(p); r['sev'] = sev(p, r); rows.append((p, r))
order = {'High': 0, 'Medium': 1, 'Low': 2, 'OK': 3}; gorder = {'Homepage': 0, 'Core pages': 1, 'Resources & articles': 2}
rows.sort(key=lambda x: (order[x[1]['sev']], gorder[x[1]['group']], -len(x[1]['missing']), x[0]))
cnt = {k: sum(1 for _, r in rows if r['sev'] == k) for k in order}
gc = {g: {k: sum(1 for _, r in rows if r['group'] == g and r['sev'] == k) for k in order} for g in gorder}
tot = lambda f: sum(1 for _, r in rows if f(r))
e = lambda s: html.escape(str(s))

with open(root / 'audit/content-audit.csv', 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f); w.writerow(['page', 'live url', 'group', 'severity', 'title changed', 'meta changed', 'h1 changed', 'missing sentences', 'added sentences', 'live title', 'new title'])
    for p, r in rows: w.writerow([p, r['url'], r['group'], r['sev'], not r['title_same'], not r['meta_same'], bool(r['h1'][0]) and not r['h1_same'], len(r['missing']), len(r['added']), r['title'][0], r['title'][1]])

def card(p, r):
    bits = []
    if not r['title_same']: bits.append(f'<div class="d"><b>Title</b><span class="live">{e(r["title"][0])}</span><span class="new">{e(r["title"][1])}</span></div>')
    if not r['meta_same']: bits.append(f'<div class="d"><b>Meta description</b><span class="live">{e(r["meta"][0]) or "<i>none</i>"}</span><span class="new">{e(r["meta"][1]) or "<i>none</i>"}</span></div>')
    if r['h1'][0] and not r['h1_same']: bits.append(f'<div class="d"><b>H1</b><span class="live">{e(r["h1"][0][0])}</span><span class="new">{e((r["h1"][1] or [""])[0])}</span></div>')
    if r['missing']: bits.append('<div class="d"><b>Live copy missing here (' + str(len(r['missing'])) + ')</b><ul class="miss">' + ''.join(f'<li>{e(s)}</li>' for s in r['missing'][:40]) + ('<li>…</li>' if len(r['missing']) > 40 else '') + '</ul></div>')
    if r['added']: bits.append('<div class="d"><b>Copy here that isn’t on the live page (' + str(len(r['added'])) + ')</b><ul class="add">' + ''.join(f'<li>{e(s)}</li>' for s in r['added'][:25]) + ('<li>…</li>' if len(r['added']) > 25 else '') + '</ul></div>')
    flags = ''.join(f'<i class="f">{t}</i>' for t, on in [('Title', not r['title_same']), ('Meta', not r['meta_same']), ('H1', bool(r['h1'][0]) and not r['h1_same'])] if on)
    nm, na = len(r['missing']), len(r['added'])
    counts = (f'<i class="m">−{nm}</i>' if nm else '') + (f'<i class="a">+{na}</i>' if na else '')
    return (f'<details class="pg s-{r["sev"]}" data-sev="{r["sev"]}" data-g="{e(r["group"])}"><summary><span class="sv">{r["sev"]}</span><span class="nm">{e(p)}</span>'
            f'<span class="fl">{flags}{counts}</span></summary>'
            f'<div class="body"><p class="lk"><a href="{e(r["url"])}" target="_blank" rel="noopener">Live page ↗</a> · <a href="../{e(p)}" target="_blank">This site ↗</a></p>{"".join(bits) or "<p>No differences.</p>"}</div></details>')

today = datetime.date.today().isoformat()
doc = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow">
<title>Content accuracy audit</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap">
<style>
:root{{--brand:#1C4599;--navy:#102447;--slate:#334155;--muted:#64748B;--pale:#EEF5FC;--border:#D9E2EC;--green:#108470;--amber:#B54700;--red:#B42318}}
*{{box-sizing:border-box}} body{{margin:0;font:400 15px/1.6 "Plus Jakarta Sans",system-ui,sans-serif;color:var(--slate);background:#F8FAFC}}
.wrap{{max-width:1180px;margin:0 auto;padding:48px 32px}} h1{{margin:0;color:var(--navy);font-size:40px;line-height:1.15;font-weight:800}} h2{{color:var(--navy);font-size:22px;margin:40px 0 12px}}
.lede{{margin-top:12px;max-width:72ch;font-size:17px}}
.stats{{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin-top:28px}} .stat{{background:#fff;border-radius:16px;padding:20px;box-shadow:0 0 0 1px var(--border)}}
.stat b{{display:block;font-size:32px;line-height:1.1;color:var(--navy)}} .stat span{{font-size:13px;color:var(--muted)}}
table{{width:100%;border-collapse:collapse;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 0 0 1px var(--border);font-size:14px}} th,td{{padding:10px 14px;text-align:left;border-top:1px solid var(--border)}} th{{background:var(--pale);color:var(--navy)}}
.bar{{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0}} .bar button{{font:600 13px inherit;font-family:inherit;padding:7px 14px;border-radius:50px;border:0;background:#fff;box-shadow:0 0 0 1px var(--border);color:var(--slate);cursor:pointer}}
.bar button[aria-pressed=true]{{background:var(--brand);color:#fff;box-shadow:none}}
.pg{{background:#fff;border-radius:14px;box-shadow:0 0 0 1px var(--border);margin:8px 0}} .pg summary{{display:flex;align-items:center;gap:12px;padding:12px 16px;cursor:pointer;list-style:none}}
.sv{{flex:none;width:70px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.04em}} .s-High .sv{{color:var(--red)}} .s-Medium .sv{{color:var(--amber)}} .s-Low .sv{{color:var(--brand)}} .s-OK .sv{{color:var(--green)}}
.nm{{flex:1;min-width:0;font-weight:600;color:var(--navy);overflow-wrap:anywhere}} .fl{{display:flex;gap:6px}} .fl i{{font-style:normal;font-size:12px;font-weight:700;padding:2px 8px;border-radius:50px;background:var(--pale);color:var(--brand)}}
.fl i.m{{background:#FDECEA;color:var(--red)}} .fl i.a{{background:#E3F2EE;color:var(--green)}}
.body{{padding:0 16px 16px 98px}} .lk a{{color:var(--brand);font-weight:600}} .d{{margin-top:14px}} .d b{{display:block;color:var(--navy);font-size:13px}}
.d .live,.d .new{{display:block;margin-top:4px;padding:6px 10px;border-radius:8px}} .d .live{{background:#FDECEA}} .d .live::before{{content:"Live: ";font-weight:700}} .d .new{{background:#E3F2EE}} .d .new::before{{content:"Here: ";font-weight:700}}
ul.miss,ul.add{{margin:6px 0 0;padding-left:18px}} ul.miss li::marker{{color:var(--red)}} ul.add li::marker{{color:var(--green)}}
@media (max-width:800px){{.stats{{grid-template-columns:1fr 1fr}} .body{{padding-left:16px}}}}
</style></head><body><div class="wrap">
<h1>Content accuracy audit</h1>
<p class="lede">Every page of the redesign compared with its page on www.lepide.com ({today}): title, meta description, H1 and body copy, sentence by sentence. The rule from the review: <b>design changes only, no content changes unless directed.</b> “Missing” is live copy that no longer appears here; “added” is copy here that isn’t on the live page.</p>
<div class="stats"><div class="stat"><b>{len(rows)}</b><span>pages compared</span></div><div class="stat"><b>{cnt["High"]}</b><span>high priority</span></div><div class="stat"><b>{cnt["Medium"]}</b><span>medium</span></div><div class="stat"><b>{cnt["OK"] + cnt["Low"]}</b><span>match or only added copy</span></div></div>
<h2>Summary</h2>
<table><tr><th>Group</th><th>High</th><th>Medium</th><th>Low (added copy only)</th><th>Match</th></tr>{"".join(f"<tr><td>{g}</td><td>{gc[g]['High']}</td><td>{gc[g]['Medium']}</td><td>{gc[g]['Low']}</td><td>{gc[g]['OK']}</td></tr>" for g in gorder)}</table>
<table style="margin-top:16px"><tr><th>Change type</th><th>Pages</th></tr>
<tr><td>Title changed</td><td>{tot(lambda r: not r["title_same"])}</td></tr><tr><td>Meta description changed</td><td>{tot(lambda r: not r["meta_same"])}</td></tr>
<tr><td>H1 changed</td><td>{tot(lambda r: bool(r["h1"][0]) and not r["h1_same"])}</td></tr><tr><td>Live copy missing</td><td>{tot(lambda r: r["missing"])}</td></tr><tr><td>Copy added</td><td>{tot(lambda r: r["added"])}</td></tr></table>
<h2>Pages</h2>
<div class="bar" role="group" aria-label="Filter">{"".join(f'<button type="button" data-f="{k}" aria-pressed="{str(k == "High").lower()}">{k}</button>' for k in ["High", "Medium", "Low", "OK", "All"])}</div>
<div id="list">{"".join(card(p, r) for p, r in rows)}</div>
<script>
const bs=[...document.querySelectorAll('.bar button')],ps=[...document.querySelectorAll('.pg')];
function f(k){{bs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.f===k)));ps.forEach(p=>p.hidden=!(k==='All'||p.dataset.sev===k));}}
bs.forEach(b=>b.addEventListener('click',()=>f(b.dataset.f)));f('High');
</script></div></body></html>'''
(root / 'audit/content-audit.html').write_text(doc, encoding='utf-8')
print(cnt, {g: gc[g] for g in gorder})
