/* Lepide Data Security Platform overview: the platform map, the capability explorer, the consolidation, customer voices
   and the FAQ. Scroll reveals and the platform list come from suite.js. All console data is illustrative. */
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

  // ---------- 1 · pillars: a soft spotlight and a slight tilt that follow the pointer ----------
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) $$('.pl-pillar').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); card.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      if (motionOn()) { card.style.setProperty('--ry', ((x - .5) * 4).toFixed(2) + 'deg'); card.style.setProperty('--rx', ((.5 - y) * 3).toFixed(2) + 'deg'); }
    });
    card.addEventListener('pointerleave', () => { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); });
  });

  // ---------- 2 · capability explorer ----------
  const scenes = $('#pcScenes');
  if (scenes) {
    const FEED = [['10:02', 'Paul.Allen added to Domain Admins', 'Active Directory', 1], ['10:02', 'Finance share: Everyone given Modify', 'File Server', 1], ['10:03', 'Payroll.xlsx copied to USB', 'File Server', 1], ['10:04', 'Mailbox rule created', 'Exchange Online', 0], ['10:05', 'Group policy edited', 'Active Directory', 0], ['10:06', 'Site shared externally', 'SharePoint', 0], ['10:07', 'Password reset for svc-backup', 'Entra ID', 0]];
    scenes.innerHTML = `
      <div class="sc" data-s="0"><div class="cx-card"><div class="cx-rhead"><h4>All changes</h4><span class="cx-chip info sp">Last 15 minutes</span></div><div class="sc-pad"><div class="sc-feed" id="scFeed"></div><div class="sc-cor">${ic('history')}3 related changes by Paul.Allen, correlated into one story</div></div></div></div>
      <div class="sc" data-s="1"><div class="cx-card"><div class="cx-rhead"><h4>Lepide AI</h4><span class="cx-chip info sp">${ic('ai')}Insight</span></div><div class="sc-pad">
        <div class="sc-noise"><b id="scCount">0</b>raw events today · <s>reviewed one by one</s></div>
        <div class="sc-ins"><h5>${ic('alert')}Unusual mass access to the Finance share</h5><p>Neal.Gamby opened 412 files with sensitive data at 02:14. He normally works 09:00 to 18:00, and has never opened this share at night.</p><small>Suggested next steps</small>
          <div class="sc-next"><span style="--n:0">${ic('check')}Check the session on FS01</span><span style="--n:1">${ic('check')}Review Neal.Gamby's recent permission changes</span><span style="--n:2">${ic('check')}Lock the account if the access wasn't expected</span></div></div></div></div></div>
      <div class="sc" data-s="2"><div class="cx-card"><div class="cx-rhead"><h4>Permission policy</h4><span class="cx-chip ok sp">Active</span></div><div class="sc-pad">
        <div class="sc-pol">${ic('lock')}Revoke access not used for 90 days<button class="sw" type="button" role="switch" aria-checked="true" aria-label="Policy active" tabindex="-1"></button></div>
        <div class="sc-bars">${[['\\\\FS01\\Finance', 214, 18], ['\\\\FS01\\HR', 96, 11], ['\\\\FS02\\Legal', 58, 9], ['\\\\FS02\\Projects', 142, 63]].map(([n, g, u]) => `<div class="sc-bar"><span>${esc(n)}</span><span class="sc-track"><i style="--w:${g / 214 * 100}%;--u:${u / 214 * 100}%"></i><i class="u" style="--u:${u / 214 * 100}%"></i></span><em data-g="${g}" data-u="${u}">${g}</em></div>`).join('')}</div>
        <div class="sc-sum">${ic('check')}409 unused permissions revoked automatically</div></div></div></div>
      <div class="sc" data-s="3"><div class="cx-card"><div class="cx-rhead"><h4>Effective permissions</h4><span class="cx-chip sp">\\\\FS01\\Finance</span></div><div class="sc-pad">
        <div class="sc-path"><span style="--n:0">${ic('user')}Lee.Russell</span><i style="--n:1"></i><span style="--n:2">${ic('users')}Interns</span><i style="--n:3"></i><span style="--n:4">${ic('users')}All Staff</span><i style="--n:5"></i><span class="end" style="--n:6">${ic('folder')}\\\\FS01\\Finance</span></div>
        <div class="sc-eff"><span>Effective access: Full control, through a nested group</span><span class="cx-chip hi">Excessive</span></div></div></div></div>
      <div class="sc" data-s="4"><div class="cx-card"><div class="cx-rhead"><h4>Classification</h4><span class="cx-chip info sp">On the fly</span></div><div class="sc-pad"><div class="sc-scan" id="scScan"><span class="sc-beam"></span>
        ${[['New starters.xlsx', 'PII', 'hi'], ['Q3 forecast.pptx', 'Financial', 'med'], ['Clinic referrals.pdf', 'HIPAA', 'ok'], ['Card refunds.csv', 'PCI', 'med'], ['Lunch menu.docx', 'Not sensitive', ''], ['Supplier NDA.pdf', 'Legal', 'info']].map(([n, t, c]) => `<div class="sc-file">${ic('file-search')}${esc(n)}<span class="cx-chip ${c}">${t}</span></div>`).join('')}</div></div></div></div>`;
    const list = $$('#pcList .pc-step'), sc = $$('.sc', scenes), prog = $$('#pcStage .pc-prog i');
    let cur = -1, feedT = 0, fi = 0, extra = [];
    const clear = () => { clearInterval(feedT); feedT = 0; extra.forEach(clearTimeout); extra = []; };
    const later = (fn, ms) => extra.push(setTimeout(fn, motionOn() ? ms : 0));
    const play = s => {
      clear();
      const el = sc[s];
      if (s === 0) {
        const feed = $('#scFeed'); feed.innerHTML = ''; fi = 0;
        const push = () => { const [t, w, c, cor] = FEED[fi % FEED.length]; fi++; feed.insertAdjacentHTML('afterbegin', `<div class="sc-row new${cor ? ' cor' : ''}"><time>${t}</time><b title="${esc(w)}">${esc(w)}</b><span class="cx-chip">${esc(c)}</span></div>`); while (feed.children.length > 6) feed.lastElementChild.remove(); };
        for (let k = 0; k < 4; k++) push();
        if (motionOn()) feedT = setInterval(push, 1500);
      }
      if (s === 1) {
        const n = $('#scCount'), target = 1248;
        if (!motionOn()) n.textContent = target.toLocaleString('en-GB');
        else { const t0 = performance.now(); const tick = now => { const k = Math.min(1, (now - t0) / 900); n.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))).toLocaleString('en-GB'); if (k < 1 && cur === 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
      }
      if (s === 2) {
        el.classList.remove('run'); void el.offsetWidth;
        later(() => { el.classList.add('run'); $$('em[data-g]', el).forEach(e => { const g = +e.dataset.g, u = +e.dataset.u; if (!motionOn()) { e.textContent = u; return; } const t0 = performance.now(); const tick = now => { const k = Math.min(1, (now - t0) / 1200); e.textContent = Math.round(g - (g - u) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); }); }, 500);
      }
      if (s === 4) {
        const files = $$('.sc-file', el); files.forEach(f => f.classList.remove('tag'));
        files.forEach((f, k) => later(() => f.classList.add('tag'), 350 + k * 420));
      }
    };
    const go = (s, force) => {
      if (s === cur && !force) return;
      cur = s;
      list.forEach((li, k) => li.classList.toggle('on', k === s));
      sc.forEach((el, k) => el.classList.toggle('on', k === s));
      prog.forEach((p, k) => { p.className = k < s ? 'done' : k === s ? 'on' : ''; });
      play(s);
    };
    list.forEach((li, k) => $('.pc-h', li).addEventListener('click', () => go(k, true)));
    // on wide screens the step crossing the middle of the viewport drives the stage
    const wide = matchMedia('(min-width: 1001px)');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => { if (!wide.matches) return; es.forEach(e => { if (e.isIntersecting) go(+e.target.dataset.s); }); }, { rootMargin: '-45% 0px -50% 0px' });
      list.forEach(li => io.observe(li));
    }
    // pause the stage's timers while it is off screen
    inView($('#pcStage'), v => { if (!v) clear(); else if (cur >= 0) play(cur); }, { threshold: .15 });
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

  // ---------- 5 · customer voices (the live page's testimonials) ----------
  const pvQ = $('#pvQuote'), pvW = $('#pvWho');
  if (pvQ) {
    const IMG = 'https://www.lepide.com/imagesrd/';
    const V = [
      { n: 'Drayke Jackson', r: 'Security Engineer', p: IMG + 'drayke-jackson.png', q: 'Lepide is straightforward to use and effective right off the bat. Plus, the level of patience, attentiveness and technical knowhow is far beyond most support and sales teams I’ve seen before.' },
      { n: 'Kevin Gallagher', r: 'Systems Administrator', p: IMG + 'kevin-gallagher.png', q: 'Lepide gave as almost instant insight into changes into our AD environment. For auditing Group Policy, its reports are hands down the most intuitive.' },
      { n: 'Agnel Dsilva', r: 'IT Administrator', p: IMG + 'agnel-dsilva.png', q: 'We chose Lepide as they were able to offer us threat detection and response, and a way of separating out reporting duties to a web console – all from one platform.' },
      { n: 'Johnnie Ferguson', r: 'Network Administrator', p: IMG + 'johnnie-ferguson.png', q: 'Lepide saved money and time. Their sales rep answered my questions quickly, and our examiners really like the solution. The solution itself is really easy to use, manage, and configure for our requirements.' },
      { n: 'Ricardo Lopez', r: 'Director of Compliance', p: IMG + 'ricardo-lopez.png', q: 'Lepide allowed us to capture forensic-level data without requiring high-volume storage or additional systems. Auditing began on day one. Immediate value.' },
      { n: 'Senior IT Admin', r: 'Cyber Security specialist/Azure Architect · Manufacturing, 250M-500M USD', p: '', q: 'I have used Lepide for a long time and have always been happy with the product. The last time we did a penetration test, the vendor was very annoyed because the way I have Lepide configured caught a lot of things most people miss.' }
    ];
    const av = v => v.p ? `<img src="${v.p}" alt="" width="36" height="36" loading="lazy">` : `<i class="pv-av">IT</i>`;
    pvW.innerHTML = V.map((v, i) => `<button type="button" role="tab" aria-selected="false" aria-controls="pvQuote" data-i="${i}">${av(v)}<span>${esc(v.n)}</span></button>`).join('');
    const btns = $$('button', pvW); let i0 = -1;
    const show = (i, focus) => {
      i0 = i; const v = V[i];
      pvQ.innerHTML = `<div class="pv-in"><blockquote>“${esc(v.q)}”</blockquote><figcaption>${v.p ? `<img src="${v.p}" alt="" width="48" height="48">` : ''}<span><b>${esc(v.n)}</b>${esc(v.r)}</span></figcaption></div>`;
      btns.forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1; b.style.setProperty('--dur', motionOn() ? '7s' : '0s'); });
      if (focus) btns[i].focus();
    };
    pvW.addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(+b.dataset.i); });
    pvW.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); show((i0 + (e.key === 'ArrowRight' ? 1 : V.length - 1)) % V.length, true); } });
    // the bar under the selected person fills over 7 seconds, then the next voice comes in (paused on hover or focus)
    pvW.addEventListener('animationend', e => { if (e.animationName === 'pvFill' && motionOn()) show((i0 + 1) % V.length); });
    $$('img', pvW).forEach(img => img.addEventListener('error', () => { img.replaceWith(Object.assign(document.createElement('i'), { className: 'pv-av', textContent: '•' })); }));
    show(0);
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
