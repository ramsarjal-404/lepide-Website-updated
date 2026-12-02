"""The minimal header menu (chosen from preview-menu-concepts.html, concept 05 "Morphing panel").
Four menus, Platform / Solutions / Resources / Company, plus search and Book a demo. Every link is an existing page.
It keeps the header's engine (assets/nav.js: the panel that reshapes between menus, hover intent, keyboard support and
the drawer at 1120px and below) and replaces what is inside it:
  - the menu items (<ul class="nv-items">) and the panels (<div class="nv-panel">) on every page,
  - the Support / Contact links beside the button come out of the bar (they're under Company, and in the drawer).
The link to the page you're on gets aria-current="page". Styles: assets/nav.css, the "minimal menu" block at the end.
build_detail.py copies the header from about-us.html, so pages it builds later get this menu too. Safe to run again.
usage: python -I tools/nav_minimal.py <site root>"""
import re, sys, html, pathlib

MENU = [
  ('Platform', [
    ('Products', [('Lepide Identify', 'Data classification', 'lepide-identify.html'), ('Lepide Auditor', 'Auditing and reporting', 'lepide-auditor.html'),
                  ('Lepide Trust', 'Permissions analysis', 'lepide-trust.html'), ('Lepide Protect', 'Access remediation', 'lepide-protect.html'),
                  ('Lepide Detect', 'Threat detection and response', 'lepide-detect.html'), ('Lepide AI', 'AI security analytics', 'lepide-ai.html')], None),
    ('Coverage', [('Active Directory', '', 'active-directory-auditing.html'), ('Windows File Servers', '', 'file-server-auditing.html'),
                  ('Microsoft 365', '', 'microsoft-365-auditing.html'), ('Microsoft 365 Copilot', '', 'microsoft-365-copilot-security.html'),
                  ('SharePoint', '', 'sharepoint-auditing.html'), ('SQL Server', '', 'sql-server-auditing.html')], ('All 17 platforms', 'platforms.html'))],
   [('Platform overview', 'lepide-platform.html'), ('Pricing', 'lepide-pricing.html')]),
  ('Solutions', [
    ('Use cases', [('Active Directory security', '', 'active-directory-security-tool.html'), ('Copilot security', '', 'microsoft-365-copilot-security.html'),
                   ('Data access governance', '', 'data-access-governance.html'), ('Insider threat detection', '', 'detect-and-prevent-insider-threats.html'),
                   ('Ransomware detection', '', 'ransomware-protection-solution.html')], ('All 54 use cases', 'use-cases.html')),
    ('By need', [('Compliance', '10 regulations', 'compliance.html'), ('Industries', '6 industries', 'industries.html'),
                 ('Data risk assessment', 'Free, with an expert', 'data-risk-assessment.html')], None)], []),
  ('Resources', [
    ('Learn', [('Blog', '', 'blog.html'), ('How-to guides', '', 'how-to.html'), ('Live sessions', '', 'live-sessions.html'),
               ('Whitepapers', '', 'whitepapers.html'), ('eBooks', '', 'ebooks.html'), ('CISO Talks podcast', '', 'ciso-talks.html')], None),
    ('Tools and help', [('Free tools', '6 free tools', 'freeware.html'), ('Knowledgebase', '', 'knowledgebase.html'),
                        ('Datasheets', '', 'datasheets.html'), ('Policy templates', '', 'policy-templates.html')], None)], []),
  ('Company', [
    ('About', [('About us', '', 'about-us.html'), ('Customer stories', '', 'case-studies.html'), ('Compare Lepide', '', 'compare.html'),
               ('News', '', 'news.html'), ('Careers', '', 'careers.html')], None),
    ('Get in touch', [('Partners', '', 'partners.html'), ('Support', '', 'support.html'), ('Customer portal', '', 'customer-portal.html'),
                      ('Contact us', '', 'contact-us.html')], None)], []),
]
CHEV = '<svg viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'
ARR = ' <span aria-hidden="true">→</span>'
e = lambda s: html.escape(s, quote=True)

def items():
    lis = ''.join(f'<li class="nv-li"><button class="nv-it" type="button" aria-expanded="false" aria-controls="nvp-{i}">{e(m[0])} {CHEV}</button></li>' for i, m in enumerate(MENU))
    return f'<ul class="nv-items"><li class="nv-ink" aria-hidden="true"></li>{lis}<li class="nv-mcta"><a href="lepide-demo.html">Book a demo</a></li></ul>'

def panel(here):
    cur = lambda h: ' aria-current="page"' if h == here else ''
    out = []
    for i, (label, groups, foot) in enumerate(MENU):
        n = 0; cols = []
        for title, links, more in groups:
            a = []
            for name, sub, href in links:
                a.append(f'<a class="nvm-a nv-a" style="--n:{n}" href="{href}"{cur(href)}><b>{e(name)}</b>{f"<small>{e(sub)}</small>" if sub else ""}</a>'); n += 1
            if more: a.append(f'<a class="nvm-more" href="{more[1]}"{cur(more[1])}>{e(more[0])}{ARR}</a>')
            cols.append(f'<div class="nvm-col"><h4>{e(title)}</h4>{"".join(a)}</div>')
        ft = f'<div class="nvm-ft">{"".join(f"<a href=\"{h}\"{cur(h)}>{e(t)}{ARR}</a>" for t, h in foot)}</div>' if foot else ''
        out.append(f'<div class="nv-pg" id="nvp-{i}"><div class="nvm" aria-label="{e(label)}"><div class="nvm-cols">{"".join(cols)}</div>{ft}</div></div>')
    return '<div class="nv-panel">' + ''.join(out) + '</div>'

CSS = '''
/* ---------- minimal menu (tools/nav_minimal.py): four menus, two plain columns each ---------- */
.nvm{padding:22px 26px 18px}
.nvm-cols{display:flex; gap:34px}
.nvm-col{min-width:196px}
.nvm-col h4{margin:0 0 8px}
.nvm-a{display:block; margin:0 -10px; padding:7px 10px; border-radius:10px; color:var(--nv-ink); text-decoration:none; font-size:14px; line-height:1.35; transition:background 160ms,color 160ms}
.nvm-a b{font-weight:600}
.nvm-a small{display:block; margin-top:1px; font-size:12.5px; color:var(--nv-muted)}
.nvm-a:hover,.nvm-a:focus-visible{background:var(--nv-tint); color:var(--nv-blue)}
.nvm-a[aria-current="page"]{color:var(--nv-blue)}
.nvm-a[aria-current="page"] b::after{content:""; display:inline-block; width:6px; height:6px; margin-left:7px; border-radius:50%; background:#2E98D4; vertical-align:middle}
.nvm-more{display:inline-block; margin-top:8px; font-size:13.5px; font-weight:700; color:var(--nv-blue); text-decoration:none}
.nvm-ft{display:flex; gap:22px; margin-top:16px; padding-top:12px; border-top:1px solid var(--nv-line)}
.nvm-ft a{font-size:13.5px; font-weight:700; color:var(--nv-blue); text-decoration:none}
.nvm-more span,.nvm-ft a span{display:inline-block; transition:transform 200ms var(--nv-out)}
.nvm-more:hover span,.nvm-ft a:hover span{transform:translateX(3px)}
@media (max-width: 1120px){
  .nvm{padding:2px 0 6px}
  .nvm-cols{flex-direction:column; gap:16px}
  .nvm-a{margin:0; padding:8px 10px}
  .nvm-more{margin-left:10px}
  .nvm-ft{flex-direction:column; gap:10px; padding:12px 10px 0}
}
'''

if __name__ == '__main__':
    root = pathlib.Path(sys.argv[1]); n = 0
    css = root / 'assets/nav.css'; c = css.read_text(encoding='utf-8')
    if '/* ---------- minimal menu' in c: c = c[:c.index('\n/* ---------- minimal menu')]
    css.write_text(c.rstrip('\n') + '\n' + CSS, encoding='utf-8')
    for p in sorted(root.glob('*.html')):
        s = p.read_text(encoding='utf-8')
        m = re.search(r'<header class="nv" id="nv".*?</header>', s, re.S)
        if not m: continue
        h = m.group(0)
        h2 = re.sub(r'<ul class="nv-items">.*?</ul>(?=\s*</div>)', lambda _: items(), h, count=1, flags=re.S)
        h2 = re.sub(r'<div class="nv-panel">.*</div>(?=\s*</header>)', lambda _: panel(p.name), h2, count=1, flags=re.S)
        h2 = re.sub(r'\s*<span class="nv-util">.*?</span>', '', h2, count=1, flags=re.S)
        assert 'nvp-3' in h2 and 'nvp-4' not in h2, p.name
        if h2 != h: p.write_text(s[:m.start()] + h2 + s[m.end():], encoding='utf-8'); n += 1
    print(n, 'pages updated')
