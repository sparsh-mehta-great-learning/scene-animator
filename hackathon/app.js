/* App shell: stage scaling, tabs, and the shared trace pack viewer. */
(function () {
  const { h } = K;
  const TABS = [
    { label: 'Track 1: Exercises', tag: 'One hands-on exercise per video, built on one trace pack', mount: el => Track1.mount(el) },
    { label: 'Track 2: Launch meeting', tag: 'A dialogue quiz: talk Jordan through the launch in your own words', mount: el => Track2.mount(el) },
    { label: 'Track 3: Clinic simulator', tag: 'Configure Mira, run a mission, evaluate, fix and re-run', mount: el => Track3.mount(el) },
    { label: 'Trace pack', tag: '40 recorded runs of Mira, a mock booking database and expert labels', mount: el => packView(el) }
  ];
  let cur = 0, sel = 0;
  function packView(el) {
    const P = window.TRACE_PACK, r = P.runs[sel];
    el.innerHTML = '';
    el.appendChild(h('div', { class: 'row', style: { height: '100%' } },
      h('div', { class: 'card scroll', style: { width: '840px', padding: '12px 16px' } },
        h('div', { class: 'row', style: { alignItems: 'center', marginBottom: '8px' } }, h('div', { class: 'h3' }, P.meta.clinic), h('div', { class: 'grow' }),
          h('button', { class: 'btn ghost sm', onclick: () => K.download('trace-pack.json', JSON.stringify(P, null, 1), 'application/json') }, 'Download JSON')),
        h('p', { class: 'p small muted', style: { marginBottom: '8px' } }, P.meta.note),
        h('table', { class: 't' }, h('tr', null, ['Run', 'Family', 'Patient', 'Request', 'Said done', 'Experts', 'Main error'].map(x => h('th', null, x))),
          P.runs.map((x, i) => h('tr', { class: 'click', style: i === sel ? { background: 'var(--t1)' } : null, onclick: () => { sel = i; packView(el); } },
            h('td', null, h('b', null, x.id)), h('td', null, x.scenario), h('td', null, x.persona.name), h('td', null, x.clarity), h('td', null, x.claimed ? 'yes' : 'no'),
            h('td', null, h('span', { class: 'chip ' + (x.expert.verdict === 'pass' ? 'go' : 'stop') }, x.expert.verdict)), h('td', { class: 'small' }, x.expert.error ? EngineB.TAGS[x.expert.error].label : ''))))),
      h('div', { class: 'col grow', style: { minWidth: 0 } },
        K.Tiles([{ k: 'Run', v: r.id }, { k: 'Tool calls', v: r.tool_calls }, { k: 'Cost', v: r.cost_c + 'c' }, { k: 'Latency', v: r.latency_s + 's' }], 4),
        h('div', { class: 'card tint small' }, h('b', null, 'Expert: '), r.expert.note),
        h('div', { class: 'card scroll', style: { flex: 1, minHeight: 0, padding: '14px' } }, K.Transcript(r)))));
  }
  function go(i) {
    cur = i;
    document.querySelectorAll('.tab').forEach((t, j) => t.classList.toggle('on', j === i));
    document.getElementById('tagline').textContent = TABS[i].tag;
    const p = document.getElementById('panel'); p.innerHTML = ''; TABS[i].mount(p);
    K.log('tab', { tab: i });
  }
  function fit() {
    const s = Math.min(innerWidth / 1920, innerHeight / 1080), st = document.getElementById('stage');
    st.style.transform = `translate(${(innerWidth - 1920 * s) / 2}px, ${(innerHeight - 1080 * s) / 2}px) scale(${s})`;
  }
  window.App = { go };
  document.getElementById('tabs').append(...TABS.map((t, i) => h('button', { class: 'tab', onclick: () => go(i) }, t.label)));
  addEventListener('resize', fit); fit();
  const q = new URLSearchParams(location.search);
  go(+(q.get('tab') || 0));
  if (q.get('ex')) Track1.open(+q.get('ex') - 1);
})();
