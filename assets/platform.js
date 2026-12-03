/* Lepide Data Security Platform overview: the platform map, the architecture diagram, the security jobs, the consolidation, customer voices
   and the FAQ. Scroll reveals and the platform list come from suite.js. The job screens redraw Lepide's product screens in the new console design. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const motionOn = () => (window.lpMotion ? window.lpMotion.on() : !matchMedia('(prefers-reduced-motion: reduce)').matches);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ic = n => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const SVGNS = 'http://www.w3.org/2000/svg';
  const inView = (el, fn, opts = { threshold: .3 }) => { if (!('IntersectionObserver' in window)) return fn(true); new IntersectionObserver(es => fn(es[0].isIntersecting), opts).observe(el); };

  // ---------- hero: the platform map ----------
  const map = $('#pmMap');
  if (map) {
    const svg = $('.pm-lines', map), spokes = $('.pm-spokes', svg), mods = $$('.pm-mods a', map);
    // a spoke from the core to each product, in the SVG's 64 x 47 units
    $$('.pm-mods li', map).forEach((li, i) => {
      li.style.setProperty('--d', 90 * i);
      const a = parseFloat(li.style.getPropertyValue('--a')) * Math.PI / 180, cx = 40, cy = 23.5;
      const x1 = cx + 6.4 * Math.cos(a), y1 = cy + 6.4 * Math.sin(a), x2 = cx + 13.6 * Math.cos(a), y2 = cy + 13.6 * Math.sin(a);
      const p = document.createElementNS(SVGNS, 'path'); p.setAttribute('d', `M${x1.toFixed(2)} ${y1.toFixed(2)}L${x2.toFixed(2)} ${y2.toFixed(2)}`); p.id = 'pmS' + i;
      spokes.append(p);
    });
    // data packets riding in from each source, and out along the lit spoke
    const packets = [];
    const addPkt = (path, dur, delay, hot) => {
      const c = document.createElementNS(SVGNS, 'circle'); c.setAttribute('r', hot ? '.34' : '.26'); c.setAttribute('class', 'pm-pkt' + (hot ? ' hot' : ''));
      const m = document.createElementNS(SVGNS, 'animateMotion'); m.setAttribute('dur', dur + 's'); m.setAttribute('begin', delay + 's'); m.setAttribute('repeatCount', 'indefinite');
      const mp = document.createElementNS(SVGNS, 'mpath'); mp.setAttribute('href', '#' + path); m.append(mp); c.append(m); svg.append(c); packets.push(c); return c;
    };
    [0, 1, 2, 3].forEach(i => { addPkt('pmL' + i, 2.6, i * .55, false); addPkt('pmL' + i, 2.6, 1.3 + i * .55, false); });
    let hotPkt = null, cur = -1, timer = 0, hovering = false;
    const light = i => {
      cur = i;
      mods.forEach((a, k) => a.classList.toggle('on', k === i));
      $$('path', spokes).forEach((p, k) => p.classList.toggle('on', k === i));
      if (hotPkt) hotPkt.remove();
      hotPkt = i >= 0 && motionOn() ? addPkt('pmS' + i, 1.1, 0, true) : null;
    };
    const cycle = () => { clearInterval(timer); timer = 0; if (!motionOn() || hovering) return; timer = setInterval(() => light((cur + 1) % mods.length), 2600); };
    mods.forEach((a, i) => {
      a.addEventListener('pointerenter', () => { hovering = true; clearInterval(timer); light(i); });
      a.addEventListener('focus', () => { hovering = true; clearInterval(timer); light(i); });
      a.addEventListener('pointerleave', () => { hovering = false; cycle(); });
      a.addEventListener('blur', () => { hovering = false; cycle(); });
    });
    const syncMotion = () => { const on = motionOn(); packets.forEach(p => { p.style.display = on ? '' : 'none'; }); if (on) { try { svg.unpauseAnimations(); } catch (e) {} cycle(); } else { try { svg.pauseAnimations(); } catch (e) {} clearInterval(timer); timer = 0; } };
    addEventListener('lp-motion-change', syncMotion);
    inView(map, v => { if (!motionOn()) return; try { v ? svg.unpauseAnimations() : svg.pauseAnimations(); } catch (e) {} if (v) cycle(); else { clearInterval(timer); timer = 0; } }, { threshold: .1 });
    light(0); syncMotion();
  }

  // ---------- 1 · architecture: wires between the tiers, drawn from the live layout ----------
  const ar = $('#arMap');
  if (ar) {
    const wires = $('.ar-wires', ar), mark = $('.ar-mark', ar), pills = $$('.ar-pillars li', ar), plat = $('.ar-plat', ar);
    const out = $('.ar-out', ar), cov = $('.ar-cov', ar);
    const mods = $$('.ar-mod', ar);
    const R = 12;
    // an elbow from (x1,y1) down to (x2,y2), turning at height ym, with rounded corners
    const elbow = (x1, y1, x2, y2, ym) => {
      if (Math.abs(x1 - x2) < 1) return `M${x1} ${y1}V${y2}`;
      const r = Math.min(R, Math.abs(x2 - x1) / 2, Math.abs(ym - y1), Math.abs(y2 - ym)), s = x2 > x1 ? 1 : -1;
      return `M${x1} ${y1}V${ym - r}Q${x1} ${ym} ${x1 + s * r} ${ym}H${x2 - s * r}Q${x2} ${ym} ${x2} ${ym + r}V${y2}`;
    };
    const draw = () => {
      const b = ar.getBoundingClientRect(), W = b.width, H = b.height;
      const box = el => { const r = el.getBoundingClientRect(); return { l: r.left - b.left, t: r.top - b.top, r: r.right - b.left, b: r.bottom - b.top, cx: r.left - b.left + r.width / 2 }; };
      wires.setAttribute('viewBox', `0 0 ${W} ${H}`);
      const m = box(mark), ps = pills.map(box), p = box(plat), o = box(out), c = box(cov), x = Math.round(p.cx) + .5;
      const paths = [], dots = [];
      if (ps.every(q => Math.abs(q.t - ps[0].t) < 2)) {
        // pills in one row: fan out from the logo, gather again above the platform
        const y1 = Math.round((m.b + ps[0].t) / 2), bot = Math.max(...ps.map(q => q.b)), j = Math.round((bot + p.t) / 2);
        ps.forEach(q => { const qx = Math.abs(q.cx - x) < 2 ? x : Math.round(q.cx) + .5; paths.push(['a', elbow(x, m.b, qx, q.t, y1)], ['b', elbow(qx, q.b, x, j, j)]); });
        paths.push(['b', `M${x} ${j}V${p.t}`]); dots.push([x, y1], [x, j]);
      } else {
        // pills stacked: one spine runs behind them
        paths.push(['a', `M${x} ${m.b}V${p.t}`]);
      }
      paths.push(['c', `M${x} ${p.b}V${o.t}`], ['d', `M${x} ${o.b}V${c.t}`]);
      dots.push([x, Math.round((p.b + o.t) / 2)], [x, Math.round((o.b + c.t) / 2)]);
      wires.innerHTML = paths.map(([g, d], i) => `<path class="w w-${g}" d="${d}" id="arW${i}" pathLength="100"/>`).join('') + dots.map(([dx, dy]) => `<circle class="w-dot" cx="${dx}" cy="${dy}" r="4.5"/>`).join('');
      addPulses();
    };
    // small lights travelling down the wires, like data moving through the platform
    const addPulses = () => {
      if (!motionOn()) return;
      $$('path.w', wires).forEach((path, i) => {
        const len = path.getTotalLength(); if (len < 30) return;
        const c = document.createElementNS(SVGNS, 'circle'); c.setAttribute('r', '3'); c.setAttribute('class', 'w-pulse');
        const am = document.createElementNS(SVGNS, 'animateMotion'); am.setAttribute('dur', Math.max(1.4, len / 90).toFixed(2) + 's'); am.setAttribute('begin', (i * .37 % 2.2).toFixed(2) + 's'); am.setAttribute('repeatCount', 'indefinite');
        const mp = document.createElementNS(SVGNS, 'mpath'); mp.setAttribute('href', '#' + path.id); am.append(mp); c.append(am); wires.append(c);
      });
    };
    let raf = 0;
    const redraw = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); };
    if ('ResizeObserver' in window) new ResizeObserver(redraw).observe(ar); else addEventListener('resize', redraw);
    addEventListener('lp-motion-change', redraw);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(redraw);
    redraw();
    // the six jobs light up in turn; hovering or focusing one holds it
    let on = -1, t = 0, hold = false;
    const light = i => { on = i; mods.forEach((a, k) => a.classList.toggle('on', k === i)); };
    const cycle = () => { clearInterval(t); t = 0; if (!motionOn() || hold) return; t = setInterval(() => light((on + 1) % mods.length), 2200); };
    mods.forEach((a, i) => {
      const enter = () => { hold = true; clearInterval(t); light(i); }, leave = () => { hold = false; cycle(); };
      a.addEventListener('pointerenter', enter); a.addEventListener('focus', enter);
      a.addEventListener('pointerleave', leave); a.addEventListener('blur', leave);
    });
    inView(ar, v => {
      if (v) { ar.classList.add('live'); try { wires.unpauseAnimations(); } catch (e) {} if (on < 0) light(0); cycle(); }
      else { clearInterval(t); t = 0; try { wires.pauseAnimations(); } catch (e) {} }
    }, { threshold: .2 });
  }

  // ---------- 2 · the security jobs: each step shows that job in the new Lepide console ----------
  const scenes = $('#pcScenes');
  if (scenes) {
    const markSvg = ($('.ar-mark svg') || $('.un-mark svg') || { outerHTML: '' }).outerHTML;
    // a small chart: smooth lines, optional soft area fill, light grid, axis labels
    const chart = (series, { ymax, yt, xl, w = 300, h = 92, area = false, tip = null, dots = true }) => {
      const L = 26, B = 18, T = 8, R = 6, iw = w - L - R, ih = h - T - B;
      const X = (i, n) => L + (n === 1 ? iw / 2 : iw * i / (n - 1)), Y = v => T + ih - ih * v / ymax;
      const path = vals => { const p = vals.map((v, i) => [X(i, vals.length), Y(v)]); let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`; for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c; d += `C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`; } return d; };
      const id = 'g' + Math.random().toString(36).slice(2, 7);
      let s = `<svg viewBox="0 0 ${w} ${h}" class="ui-ch" aria-hidden="true"><defs>${series.map((q, k) => `<linearGradient id="${id}${k}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${q.c}" stop-opacity=".32"/><stop offset="1" stop-color="${q.c}" stop-opacity="0"/></linearGradient>`).join('')}</defs>`;
      yt.forEach(v => { s += `<line x1="${L}" x2="${w - R}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" class="gl"/><text x="${L - 5}" y="${(Y(v) + 3).toFixed(1)}" text-anchor="end">${v >= 1000 ? (v / 1000) + 'k' : v}</text>`; });
      xl.forEach((t, i) => { s += `<text x="${X(i, xl.length).toFixed(1)}" y="${h - 4}" text-anchor="middle">${t}</text>`; });
      series.forEach((q, k) => { const d = path(q.v); if (area) s += `<path d="${d}L${X(q.v.length - 1, q.v.length)} ${T + ih}L${L} ${T + ih}Z" fill="url(#${id}${k})"/>`; s += `<path d="${d}" fill="none" stroke="${q.c}" stroke-width="1.8" class="ln"/>`; if (dots) q.v.forEach((v, i) => { s += `<circle cx="${X(i, q.v.length).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="2.2" fill="#fff" stroke="${q.c}" stroke-width="1.4"/>`; }); });
      if (tip) { const x = X(tip.i, tip.n), y = Y(tip.v); s += `<g class="tip"><rect x="${x - 40}" y="${y - 6}" width="80" height="26" rx="6"/><text x="${x}" y="${y + 5}" text-anchor="middle" class="t1">${tip.a}</text><text x="${x}" y="${y + 15}" text-anchor="middle">${tip.b}</text></g>`; }
      return s + '</svg>';
    };
    const B = '#2550A8', O = '#F08A5D', G = '#2FA37A', Rd = '#E5484D';
    const leg = items => `<div class="ui-leg">${items.map(([c, t]) => `<span><i style="background:${c}"></i>${t}</span>`).join('')}</div>`;
    const card = (t, sub, body, cls = '') => `<div class="ui-card ${cls}"><div class="ui-ct"><b>${t}</b>${sub ? `<em>${sub}</em>` : ''}</div>${body}</div>`;
    const table = (cols, rows, total) => `<div class="ui-tbl"><table><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${i === 0 ? ' class="b"' : ''}>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>${total ? `<div class="ui-foot">Total Records - ${total}</div>` : ''}</div>`;
    const pill = (t, k = '') => `<span class="ui-pill ${k}">${t}</span>`;
    const NAV = ['home', 'ai', 'shield', 'auditor', 'trust', 'detect', 'protect', 'identify', 'dashboards'];
    const frame = (nav, crumb, title, tag, body, extra = '') => `<div class="ui" aria-hidden="true"><nav class="ui-nav"><span class="ui-logo">${markSvg}</span>${NAV.map(n => `<span class="${n === nav ? 'on' : ''}">${ic(n)}</span>`).join('')}</nav><div class="ui-main"><div class="ui-top"><span class="ui-search">${ic('search')}Search reports, folders, data sources</span><span class="ui-av">${ic('user')}</span></div><div class="ui-crumb">${crumb}</div><div class="ui-h"><h5>${title}</h5>${tag ? pill(tag, 'tag') : ''}</div>${body}</div>${extra}</div>`;
    const XL5 = ['Mar 5', 'Mar 6', 'Mar 7', 'Mar 8', 'Mar 9'];
    const excess = chart([{ c: Rd, v: [47, 47, 52, 47, 5, 1] }, { c: O, v: [40, 42, 50, 42, 8, 1] }, { c: G, v: [18, 27, 37, 42, 10, 1] }], { ymax: 60, yt: [10, 20, 30, 40, 50, 60], xl: XL5 });
    const risk = chart([{ c: Rd, v: [10, 14, 35, 75, 120] }, { c: O, v: [55, 62, 50, 25, 15] }, { c: G, v: [75, 95, 110, 90, 50] }], { ymax: 135, yt: [35, 80, 135], xl: XL5, area: true, dots: false });
    const S = [
      { label: 'Lepide Identify: the Classified Files report', html: frame('identify', 'Lepide Identify › Reports', 'Classified Files', 'File Server',
        table(['File Path', 'Content Type(s)', 'Compliance', 'Classification Date Time'], [
          ['912.608.010.59', 'German passport number', pill('General Data Protection Regulation', 'b'), '17-10-2023 16:10:28'],
          ['DCD01', 'Credit Card - American Express', pill('CCPA', 'b'), '21-01-2025 11:38:12'],
          ['DCD01', 'Sexual Orientation', pill('CCPA', 'b'), '04-10-2023 10:15:48'],
          ['DCD01', 'Credit Card - American Express', pill('CCPA', 'b'), '16-01-2024 12:51:07'],
          ['912.608.010.59', 'German passport number', pill('General Data Protection Regulation', 'b'), '12-01-2024 06:25:21']], 5)) },
      { label: 'Lepide Trust: the Permissions by Object report for a file server', html: frame('trust', 'Lepide Trust › Reports', 'Permissions by Object', 'File Server',
        table(['User', 'Permission', 'Method', 'Applied To'], [
          ['lpde4\\Catherine', 'Created files / write data', pill('Directly Applied', 'b'), 'This folder, subfolders and files'],
          ['lpde4\\Finance Team', 'Created files / write data', pill('Indirect through group', 'o'), 'N/A'],
          ['lpde4\\Rick.Deckard', 'Full Control', pill('Inherited'), 'This Object Only'],
          ['lpde4\\James.Howard', 'Created files / write data', pill('Inherited'), 'This folder, subfolders and files'],
          ['lpde4\\Justin.Hammer', 'Full Control', pill('Inherited'), 'This Object Only']], 5)) },
      { label: 'Lepide Protect dashboard: excessive permissions, policy overview, inactive users and risk', html: frame('protect', 'Lepide Protect › Overview', 'Lepide Protect Dashboard', '',
        `<div class="ui-grid">${card('Users with Excessive Permissions', 'By file server', excess)}${card('Comprehensive Policy Overview', 'Permission policy outcomes', `<ul class="ui-pol">${[['check', 'g', 'Total policy in progress', '1'], ['clock', 'o', 'Total policy in queue', '1'], ['x', 'r', 'Total policy failed', ''], ['check', 'g', 'Total policy completed', '1'], ['restore', 'b', 'Total policy restored', '0']].map(([i, k, t, n]) => `<li><span class="ui-pi ${k}">${ic(i)}</span>${t}<b>${n}</b></li>`).join('')}</ul>`)}${card('Inactive Users by File Server', '', chart([{ c: G, v: [20, 55, 8, 3, 12, 15, 10] }, { c: O, v: [8, 18, 5, 2, 45, 5, 30] }, { c: Rd, v: [13, 5, 10, 0, 8, 3, 6] }], { ymax: 60, yt: [10, 20, 30, 40, 50, 60], xl: XL5 }))}${card('Risk Assessment', '', chart([{ c: Rd, v: [30, 20, 45, 85, 30, 40] }, { c: O, v: [25, 30, 50, 40, 25, 10] }], { ymax: 100, yt: [20, 40, 60, 80, 100], xl: XL5, area: true, dots: false }))}</div>`) },
      { label: 'Lepide AI: alerts about risky changes, with a chat assistant', html: frame('ai', 'Home › Lepide AI', 'Lepide AI', 'New',
        `<div class="ui-ai"><div class="ui-card ui-inbox"><div class="ui-ct"><b>Inbox</b>${pill('4 unread', 'b')}</div><p class="ui-hi">Just a heads-up - I spotted some new updates and alerts while you were away. Thought you’d want to know!</p>${[
          'FYI - LPDE4\\Neal.Gamby deleted a computer \\local\\LPDE4\\Computers\\ReceptionPC in LPDE4.local on 3/3/2026 12:20:10 PM. How do you want to proceed?',
          'Just letting you know: LPDE4\\Neal.Gamby added members to a group \\local\\LPDE4\\Users\\Domain Admins in LPDE4.local on 3/3/2026 12:19:50 PM. Source: N/A. What’s your next move?',
          'Just letting you know: LPDE4\\Neal.Gamby added members to a group \\local\\LPDE4\\Users\\Schema Admins in LPDE4.local on 3/3/2026 12:19:50 PM. Source: N/A. What’s your next move?',
          'Noticed something — LPDE4\\Neal.Gamby tried to reset a password in LPDE4.local on 3/3/2026 12:18:58 PM. Do you want to take action on this?'].map(t => `<div class="ui-alert"><span class="ui-pi r">${ic('shield')}</span><div><p>${esc(t)}</p><div class="ui-btns"><span class="x">${ic('x')}Disable alert (don’t tell me about this again)</span><span>View Report</span><span>Tune Alert Settings</span></div></div></div>`).join('')}</div>
        <div class="ui-card ui-chat"><span class="ui-orb"></span><h6>Hey Neal Gamby</h6><p>Need something? You can search right here</p><small>Try typing: “Show all file copy events from Finance” or “Who accessed HR files yesterday?”</small><div class="ui-ask">Need help? Type it here…<span>${ic('chevron-right')}</span></div><div class="ui-sug">${[['file-search', 'Report', ['Show me the reports of File Server', 'How can I monitor AD security logs for unauthorized access?']], ['ai', 'Suggestions', ['How can I configure AD?', 'How do I implement least privilege in AD for user accounts and groups?']], ['alert', 'Alerts', ['Dan configured alerts in Active Directory for privileged accounts', 'Richard set up alerts to monitor and notify about unauthorized access attempts in SharePoint Server']]].map(([i, t, qs]) => `<div><b>${ic(i)}${t}</b>${qs.map(q => `<span>${q}</span>`).join('')}</div>`).join('')}</div></div></div>`) },
      { label: 'Lepide Auditor: the global dashboard, with the Users with Admin Privileges report', html: frame('auditor', 'Lepide Auditor › Dashboards', 'Global Dashboard', '',
        `<div class="ui-grid">${card('Failed Logons', 'Active Directory', chart([{ c: Rd, v: [15, 2, 50, 20, 110, 10, 28] }], { ymax: 120, yt: [10, 30, 50, 70, 90, 110], xl: XL5, area: true, tip: { i: 4, n: 7, v: 110, a: 'Lpde4.local', b: '09-05-2025: 110' } }))}${card('High-Risk Copilot Searches', 'Microsoft 365', chart([{ c: B, v: [17, 15, 21, 21, 24, 40, 50] }], { ymax: 60, yt: [10, 20, 30, 40, 50, 60], xl: XL5, area: true }))}${card('User with Excessive Permissions', 'By file server', excess)}${card('Risk Assessment', '', risk)}</div>`,
        `<div class="ui-pop">${card('Users with Admin Privileges', 'Active Directory', table(['Group name', 'Username', 'User Path', 'Permission'], [
          ['LPD.LOCAL\\Administrators', 'Marty.Byrde', 'L.LOCAL\\US Office', pill('Direct', 'g')],
          ['LPD.LOCAL\\Administrators', 'Neal.Gamby', 'L.LOCAL\\US Office', pill('Direct', 'g')],
          ['LPD.LOCAL\\Administrators', 'Paul.Allen', 'L.LOCAL\\US Office', pill('Direct', 'g')],
          ['LPD.LOCAL\\Administrators', 'Pete.Mitchell', 'L.LOCAL\\US Office', pill('Indirect via Group(s)', 'r')],
          ['LPD.LOCAL\\Administrators', 'Rick.Deckard', 'L.LOCAL\\US Office', pill('Indirect via Group(s)', 'r')]]))}</div>`) }
    ];
    scenes.innerHTML = S.map((x, s) => `<figure class="sc sc-ui" data-s="${s}" role="img" aria-label="${esc(x.label)}">${x.html}</figure>`).join('');
    const list = $$('#pcList .pc-step'), sc = $$('.sc', scenes), prog = $$('#pcStage .pc-prog i');
    let cur = -1;
    const go = (s, force) => {
      if (s === cur && !force) return;
      cur = s;
      list.forEach((li, k) => li.classList.toggle('on', k === s));
      sc.forEach((el, k) => el.classList.toggle('on', k === s));
      prog.forEach((p, k) => { p.className = k < s ? 'done' : k === s ? 'on' : ''; });
    };
    list.forEach((li, k) => $('.pc-h', li).addEventListener('click', () => go(k, true)));
    // on wide screens the step crossing the middle of the viewport drives the stage
    const wide = matchMedia('(min-width: 1001px)');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => { if (!wide.matches) return; es.forEach(e => { if (e.isIntersecting) go(+e.target.dataset.s); }); }, { rootMargin: '-45% 0px -50% 0px' });
      list.forEach(li => io.observe(li));
    }
    go(0);
  }

  // ---------- 3 · point tools fold into one platform ----------
  const un = $('#unStage');
  if (un) {
    let played = false;
    const run = () => { un.classList.remove('go'); void un.offsetWidth; requestAnimationFrame(() => un.classList.add('go')); };
    inView(un, v => { if (v && !played) { played = true; setTimeout(run, motionOn() ? 400 : 0); } }, { threshold: .45 });
    $('#unReplay').addEventListener('click', () => { un.classList.remove('go'); setTimeout(run, motionOn() ? 700 : 0); });
  }

  // ---------- 5 · customer voices: clicking a card in the ticker opens the whole quote ----------
  const vtD = $('#vtDlg');
  if (vtD && vtD.showModal) {
    const body = $('#vtBody', vtD);
    $('#voices').addEventListener('click', e => {
      const c = e.target.closest('.vt-card'); if (!c) return;
      const who = $('.vt-who', c).cloneNode(true), s = c.dataset.src;
      body.innerHTML = (s ? `<span class="vt-src">${esc(s)}</span>` : '') + `<blockquote>${esc($('.vt-q', c).textContent)}</blockquote>`;
      body.append(who); vtD.showModal();
    });
    $('.vt-x', vtD).addEventListener('click', () => vtD.close());
    vtD.addEventListener('click', e => { if (e.target === vtD) vtD.close(); });
  }

  // ---------- 6 · FAQ (questions and answers from the live page) ----------
  const fq = $('#fqList');
  if (fq) {
    const F = [
      ['What types of threats can Lepide protect against?', 'Lepide can detect all manner of threats to your sensitive data, including insider threats, ransomware, permissions sprawl, compromised user accounts, and more. Lepide monitors user behavior, highlights anomalies, and provides real-time alerts to help you take preventative action.'],
      ['Can Lepide integrate with existing security tools?', 'Yes, the Lepide Data Security Platform integrates with various SIEM solutions, including Splunk and IBM QRadar, and supports both cloud and on-premises environments. It also works alongside identity management systems and other security tools.'],
      ['What platforms and systems does Lepide support?', 'Lepide supports a wide range of platforms, including Active Directory, Azure AD, Office 365, SharePoint, Exchange, SQL Server, and File Servers. It also supports cloud environments like AWS and Google Cloud.'],
      ['What is the deployment process for the Lepide Data Security Platform?', 'Lepide can be deployed quickly in both on-premises and cloud environments. It has flexible deployment options, and the support team provides guidance to ensure a smooth and successful implementation.'],
      ['How scalable is the Lepide Data Security Platform?', 'The Lepide platform is designed to scale with your organization’s needs. Whether you are a small business or a large enterprise, the platform can be tailored to monitor and protect data across multiple locations and domains.'],
      ['What kind of support does Lepide offer?', 'Lepide provides 24/7 customer support, as well as detailed documentation, tutorials, and best practice guides to ensure users can maximize the value of the Data Security Platform.'],
      ['What does the architecture look like?', 'The Lepide Data Security Platform is incredibly lightweight. It is a single Windows application that uses SQL to store all of its collected log data and information. There are full scalability options to support even the largest enterprise deployment.'],
      ['Do you need to deploy an agent?', 'We only use agents where absolutely necessary, mainly to remove gaps in an audit trail that are quite often found in native log sources. Depending on the data sources and systems you want to monitor will determine whether or not you require an agent. For example, for Active Directory, an agent is not required. For Windows File Servers an agent is required but this is purely because native auditing lacks critical information such as when files are copied.'],
      ['Do I need admin credentials?', 'No, admin credentials are not required for the Lepide Data Security Platform. Being a security platform, the solution operates on a least privilege model ensuring our service accounts only require the necessary privileges to operate optimally.']
    ];
    if (!fq.querySelector('.fq-i')) fq.innerHTML = F.map(([q, a], i) => `<div class="fq-i${i === 0 ? ' open' : ''}"><h3 style="margin:0"><button class="fq-q" type="button" aria-expanded="${i === 0}" aria-controls="fqA${i}" id="fqQ${i}">${esc(q)}<span class="fq-pm" aria-hidden="true"></span></button></h3><div class="fq-a" id="fqA${i}" role="region" aria-labelledby="fqQ${i}"><div><p>${esc(a)}</p></div></div></div>`).join('');
    fq.addEventListener('click', e => {
      const b = e.target.closest('.fq-q'); if (!b) return;
      const it = b.closest('.fq-i'), open = !it.classList.contains('open');
      $$('.fq-i.open', fq).forEach(o => { if (o !== it) { o.classList.remove('open'); $('.fq-q', o).setAttribute('aria-expanded', 'false'); } });
      it.classList.toggle('open', open); b.setAttribute('aria-expanded', String(open));
    });
  }
})();
