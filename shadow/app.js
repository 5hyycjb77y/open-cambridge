'use strict';
const E = shadowEngine(),
  $ = (id) => document.getElementById(id);
// Keyboard movement through search suggestions, matching Walk and the atlas maps.
// ArrowDown from the field focuses the first suggestion. ArrowDown and ArrowUp
// move through the list, and ArrowUp from the first suggestion returns to the
// field. Escape closes the list and puts focus back in the field.
function bindSearchKeys(input, list, { close, open } = {}) {
  const shown = () => (open ? open() : true);
  const buttons = () => [...list.querySelectorAll('button')];
  input.addEventListener('keydown', (e) => {
    if (e.isComposing) return;
    if (e.key === 'ArrowDown' && shown()) {
      const first = buttons()[0];
      if (first) {
        e.preventDefault();
        first.focus();
      }
    }
    if (e.key === 'Escape') {
      close?.();
      input.focus();
    }
  });
  list.addEventListener('keydown', (e) => {
    const all = buttons();
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const from = all.indexOf(e.target.closest?.('button') || e.target);
      const to = from + (e.key === 'ArrowDown' ? 1 : -1);
      if (to < 0) input.focus();
      else all[Math.min(to, all.length - 1)]?.focus();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      input.focus();
      close?.();
    }
  });
}
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const short = (s, n) => (s.length <= n ? s : s.slice(0, n - 1) + '…');
const int = (n) => Math.round(n).toLocaleString('en-US'),
  pct = (n) => Math.round(100 * n) + '%';
const duration = (m) =>
  Math.floor(Math.round(m) / 60) + 'h ' + String(Math.round(m) % 60).padStart(2, '0') + 'm';
const signed = (m) =>
  Math.abs(m) < 0.5 ? '0 min' : (m < 0 ? '−' : '+') + int(Math.abs(m)) + ' min';
function formatTime(m) {
  return (
    (Math.floor(m / 60) % 12 || 12) +
    ':' +
    String(Math.floor(m % 60)).padStart(2, '0') +
    (m < 720 ? ' am' : ' pm')
  );
}
const seasons = ['Spring equinox', 'Summer solstice', 'Autumn equinox', 'Winter solstice'],
  labels = ['Mar 20', 'Jun 21', 'Sep 22', 'Dec 21'];
const zone = (i) => (i === 3 ? 'EST' : 'EDT');
const snapLabel = (i) => labels[i >> 2] + ' · ' + formatTime(540 + (i % 4) * 180);
let city,
  data,
  maps,
  model,
  cfg,
  view,
  study,
  worker,
  job = 0,
  timer,
  days = [],
  lots = [],
  season = 3,
  minute = 720,
  mode = 'diff',
  tool = '',
  sketch = [],
  painting = 0;
const pair = (x, y) => [Math.round(x * 100) / 100, Math.round(y * 100) / 100];
const filterParks = (p) => p.code !== 43;
const distance = (a, b) =>
  Math.hypot(Math.max(0, b.l - a.r, a.l - b.r), Math.max(0, b.b - a.t, a.b - b.t));
const parkRef = (p) => ({ name: p.name, join: p.join, polys: p.polys, z: 0 });
const lotRef = (p) => ({ name: p.addr || p.id, gid: p.gid, polys: p.polys, z: 0 });
const demo = () => ({
  title: '225 Broadway',
  changes: [{ h: 140, row: 14560 }],
  cap: 95,
  target: parkRef(city.parks.find((p) => p.join === 287)),
});
const tall = () => Math.max(...cfg.changes.map((i) => i.h));
const isDemo = () =>
  cfg.title === '225 Broadway' &&
  cfg.changes.length === 1 &&
  cfg.changes[0].row === 14560 &&
  cfg.changes[0].h === 140 &&
  cfg.cap === 95 &&
  cfg.target.join === 287 &&
  !cfg.target.z;
// A river or a long linear park can surround a site in its bounding box
// without having land anywhere near the site. Rank by actual geometry.
function toSpace(q, park) {
  const [x, y] = E.center(q);
  if (E.inside(x, y, park.polys)) return 0;
  let min = Infinity;
  for (const poly of park.polys)
    for (const r of poly) {
      for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
        const dx = r[i] - r[j],
          dy = r[i + 1] - r[j + 1];
        const t = Math.max(
          0,
          Math.min(1, ((x - r[j]) * dx + (y - r[j + 1]) * dy) / (dx * dx + dy * dy || 1)),
        );
        min = Math.min(min, Math.hypot(x - r[j] - t * dx, y - r[j + 1] - t * dy));
      }
    }
  return min;
}
function nearest(q) {
  return city.parks
    .filter(filterParks)
    .map((p) => [p, toSpace(q, p)])
    .sort((a, b) => a[1] - b[1])
    .map((a) => a[0]);
}
function fit(reach = false) {
  const { clientWidth: w, clientHeight: h } = $('plan');
  if (!w || !h) return;
  const s = E.sun(model.loc, E.dates[season], minute);
  const box = maps.sweptBounds(model, cfg, reach && mode !== 'hours' ? [s] : []);
  view = maps.fit(box, w, h, w < 500 ? 1.4 : 1.32);
  paint();
}
function paint() {
  if (!painting)
    painting = requestAnimationFrame(() => {
      painting = 0;
      const c = $('plan'),
        w = c.clientWidth,
        h = c.clientHeight;
      if (!w || !h) return;
      const s = E.sun(model.loc, E.dates[season], minute);
      const stamp = job + '/' + season + '/' + minute;
      if (study && requested !== stamp && mode !== 'hours') {
        requested = stamp;
        worker.postMessage({ id: job, stamp, index: season, minute });
      }
      const current = snapshot?.stamp === stamp ? snapshot : null;
      maps.render(
        c,
        w,
        h,
        Math.min(window.devicePixelRatio || 1, 2),
        view,
        model,
        cfg,
        mode,
        s,
        study,
        days[season],
        sketch,
        false,
        $('points').checked ? current?.samples : null,
      );
      updateMoment(s, current);
      $('legend').innerHTML = legend(mode);
      document
        .querySelectorAll('#modes button')
        .forEach((b) => b.setAttribute('aria-pressed', b.dataset.view === mode));
      document
        .querySelectorAll('#seasons button')
        .forEach((b, i) => b.setAttribute('aria-pressed', i === season));
      $('plan').setAttribute(
        'aria-description',
        cfg.title + ' / ' + cfg.target.name + ', ' + labels[season] + ', ' + $('clock').textContent,
      );
    });
}
function chart(d, n) {
  const X = (t) => 36 + ((t - 300) / 940) * 398,
    Y = (f) => 98 - f * 84;
  const line = (k) =>
    d.series.map((a) => X(a[0]).toFixed(2) + ',' + Y(1 - a[k] / n).toFixed(2)).join(' ');
  return `<svg viewBox="0 0 444 126" role="img" aria-label="Share of study area in direct sun by time, existing and proposed">
  <g stroke="#d4d9d6" stroke-width="1">${[14, 56, 98].map((y) => `<path d="M36 ${y}H434"/>`).join('')}</g>
  <g fill="#536477" font-size="12"><text x="1" y="18">100%</text><text x="14" y="101">0%</text>
  ${[6, 9, 12, 15, 18, 20].map((t) => `<text text-anchor="middle" x="${X(t * 60)}" y="117">${t % 12 || 12}${t < 12 ? 'a' : 'p'}</text>`).join('')}</g>
  <polygon points="${line(1)} ${d.series
    .map((a) => X(a[0]) + ',' + Y(1 - a[2] / n))
    .reverse()
    .join(' ')}" fill="#ffd6b3"/>
  <polyline points="${line(1)}" fill="none" stroke="#617697" stroke-width="4"/>
  <polyline points="${line(2)}" fill="none" stroke="#cf4f1c" stroke-width="2.5" stroke-dasharray="5 2"/>
  </svg>`;
}
function summaryTable(ds, pts) {
  return `<table><thead><tr><th>2026 · local date</th><th>Existing sun</th><th>Proposed sun</th><th>Change</th><th>Lower option</th><th>Peak new shade</th><th>5h straight¹</th></tr></thead><tbody>
  ${ds.map((d, i) => `<tr><th>${labels[i]} · ${seasons[i]}</th><td>${duration(d.mean[0])}</td><td>${duration(d.mean[1])}</td><td><b>${signed(d.mean[1] - d.mean[0])}</b></td><td>${duration(d.mean[2])}</td><td>${d.peak ? ratio(d.peak, pts) + ' at ' + formatTime(d.peakAt) : '0%'}</td><td>${pct(d.five[0])} → ${pct(d.five[1])}</td></tr>`).join('')}
  </tbody></table>`;
}
function lotTable(rows, links = false) {
  return `<table><thead><tr><th>FY2027 parcel</th><th>Sampled ground</th><th>Most new shade</th><th>Most sun regained</th><th>First peak²</th></tr></thead><tbody>${rows
    .map((r, i) => {
      const addr = esc(short(r.addr || r.id, 33));
      return `<tr><th>${links ? `<button data-lot="${i}">${addr}</button>` : addr}</th><td>${int(r.n * 100)} ft²</td><td>${int(r.maxAdd)} ft²</td><td>${int(r.maxRemove)} ft²</td><td>${snapLabel(r.peakIndex)}</td></tr>`;
    })
    .join('')}</tbody></table>`;
}
function display() {
  const d = days[season],
    n = study?.pts.length;
  if (!d) return;
  const recovery = d.mean[2] - d.mean[1];
  $('report').innerHTML = `
  <div class="row key"><b>${labels[season]} · Mean daily sun</b><strong>${signed(d.mean[1] - d.mean[0])} net</strong></div>
  <div class="metrics">${['Existing', 'Proposed', 'Capped'].map((t, i) => `<div>${t}<b>${duration(d.mean[i])}</b></div>`).join('')}</div>
  <div class="finding">${recovery >= 0.5 ? 'The ' + cfg.cap + ' ft cap restores ' + int(recovery) + ' minutes on average.' : 'The cap makes less than a minute of difference on average.'}</div>
  ${d.peak ? `<button id="peak" class="text">Peak new shade · ${ratio(d.peak, n)} at ${formatTime(d.peakAt)} →</button>` : 'No added shade at the sampled points.'}`;
  if ($('peak')) $('peak').onclick = () => jumpTo(season, d.peakAt, 'diff');
  $('grid').textContent = int(n) + ' points · ' + study.spacing + ' ft grid';
  $('note').textContent = cfg.target.z
    ? 'Points at ' + cfg.target.z + ' ft above grade. Lower buildings appear as outlines.'
    : '';
  $('sourceStatus').textContent =
    study.missing.length + ' missing heights near the study area · Flat terrain';
  if (n < 30 || study.spacing > 15)
    $('note').textContent +=
      ' Coarse coverage. Draw a smaller focus area or check individual locations.';
  $('audit').textContent =
    `Within 1,000 ft of the study area’s bounding box, ${study.missing.length} of ${study.local} mapped buildings have no usable height. Their footprints are excluded from ground samples and they cast no modeled shade. ${study.missing.length ? 'Source rows include ' + study.missing.slice(0, 16).join(', ') + '.' : ''} Building revision Oct 28, 2026. Open space revision Jun 16, 2026. The citywide model has 18,235 footprints. Each street address is a parcel label.`;
}
function ready(active) {
  for (const id of ['print', 'print2', 'csv', 'timeline', 'lotsCSV', 'exportLots'])
    $(id).disabled = !active;
}
function compute() {
  model = E.model(data, cfg);
  $('caseType').textContent = isDemo() ? 'Hypothetical example' : 'Hypothetical study';
  $('sub').textContent =
    cfg.changes.length +
    ' edited ' +
    (cfg.changes.length === 1 ? 'footprint' : 'footprints') +
    (cfg.changes.length === 1 && cfg.changes[0].row ? ' · GIS row ' + cfg.changes[0].row : '') +
    ' · ' +
    int(E.area(model.add[0].polys)) +
    (cfg.changes.length === 1 ? ' ft²' : ' ft² first footprint');
  for (const key of ['multi', 'draw']) $(key).disabled = cfg.changes.length >= 50;
  const id = ++job;
  stopPlay();
  snapshot = null;
  $('instant').replaceChildren();
  $('quickResult').textContent = 'Calculating sunlight…';
  $('quickResult').hidden = false;
  $('play').disabled = true;
  $('panels').replaceChildren();
  $('reading').replaceChildren();
  $('compareCaption').textContent = 'Calculating four seasonal plans…';
  $('compareLegend').replaceChildren();
  clearTimeout(timer);
  days = [];
  study = null;
  lots = [];
  ready(false);
  $('sheets').replaceChildren();
  $('sourceStatus').textContent = '';
  $('grid').textContent = 'Sampling…';
  $('report').textContent = 'Tracing sunlight across four dates…';
  for (const name of ['note', 'table', 'nearby', 'description', 'audit']) $(name).textContent = '';
  paint();
  timer = setTimeout(() => worker.postMessage({ cfg, id, season }), 120);
}
function respond({ data: r }) {
  if (r.id !== job) return;
  if (r.stamp) {
    if (r.stamp === requested) {
      snapshot = r;
      if ($('points').checked) paint();
      else if (r.index === season && r.minute === minute)
        updateMoment(E.sun(model.loc, E.dates[season], minute), r);
    }
    return;
  }
  if (r.error) {
    $('report').textContent = r.error;
    $('grid').textContent = 'Check area';
    $('quickResult').textContent = 'No exposed samples · Review area ↓';
    $('quickResult').hidden = false;
    $('description').textContent = $('compareCaption').textContent = r.error;
    $('exportStatus').textContent = r.error;
    return;
  }
  if (r.study) {
    study = r.study;
    paint();
  }
  if (r.day) {
    days[r.index] = r.day;
    display();
    paint();
  }
  if (r.lots) {
    lots = r.lots;
    describeResults();
    $('table').innerHTML = summaryTable(days, study.pts.length);
    $('nearby').innerHTML =
      (lots.length ? lotTable(lots, true) : '<p>No change detected at the tested times.</p>') +
      `<p>Showing ${lots.length} lots with changes, including the project parcel if affected. Areas use a separate 10 ft grid within 600 ft of the project bounds. ² First peak of new shade, or regained sun if no new shade. Overlapping areas should be counted only once.</p>`;
    $('nearby')
      .querySelectorAll('button')
      .forEach(
        (b) =>
          (b.onclick = () => {
            remember();
            openPage('studio');
            cfg.target = lotRef(city.parcels.find((p) => p.gid === lots[+b.dataset.lot].gid));
            refresh();
            window.scrollTo(0, 0);
          }),
      );
    ready(true);
    updateReading();
    if (!$('compare').hidden) renderPanels();
    exportStatus();
  }
}
function analyze() {
  const E = shadowEngine();
  let data, parcels, pending, full;
  self.onmessage = ({ data: r }) => {
    if (r.buildings) {
      data = E.dataset(r);
      parcels = r.parcels;
      return;
    }
    const { id, cfg, season } = r;
    if (r.stamp) {
      if (id !== pending || !full) return;
      const samples = new Uint8Array(full.pts.length);
      const counts = E.instant(full, E.dates[r.index], r.minute, samples);
      self.postMessage({ ...r, counts, samples }, [samples.buffer]);
      return;
    }
    pending = id;
    try {
      full = E.prepare(data, cfg);
      const { pts, spacing, local, missing } = full;
      self.postMessage({ id, study: { pts, spacing, local, missing } });
      let i = 0;
      function next() {
        if (id !== pending) return;
        try {
          if (i === 4) {
            self.postMessage({ id, lots: neighborScreen(E, data, parcels, cfg) });
            return;
          }
          const index = (i++ + season) % 4;
          self.postMessage({ id, index, day: E.daily(full, E.dates[index], 2) });
          setTimeout(next, 0);
        } catch (e) {
          self.postMessage({ id, error: e.message });
        }
      }
      next();
    } catch (e) {
      self.postMessage({ id, error: e.message });
    }
  };
}
function refresh(recenter = true) {
  endTool();
  model = E.model(data, cfg);
  $('project').textContent = cfg.title;
  $('restore').disabled = !past.length;
  $('points').checked = cfg.target.z > 0;
  const opts = nearest(model.box).slice(0, 14);
  $('areaName').hidden = !!(cfg.target.join || cfg.target.gid);
  $('areaName').value = cfg.target.name;
  $('target').innerHTML =
    '<option value="">' +
    esc(cfg.target.name) +
    '</option>' +
    opts
      .filter((p) => p.join !== cfg.target.join)
      .map((p) => `<option value="${p.join}">${esc(p.name)}</option>`)
      .join('');
  $('edits').innerHTML = cfg.changes
    .map((o, i) => {
      const item = data.dict.get(o.row);
      return `<div class="edit" title="${item ? 'City GIS row ' + item.row : 'User-drawn building'}"><div class="row"><label for="h${i}">${item ? 'Proposed <small>· ' + (item.h ? item.h + ' ft existing' : 'height unknown') + '</small>' : 'Drawn volume ' + (i + 1)}</label><span><input type="number" value="${o.h}" id="h${i}" min="0" max="1000" step="any" aria-label="Proposed height ${i + 1}"> ft</span></div>
    <input id="bar${i}" type="range" min="0" max="${Math.max(300, Math.ceil(o.h))}" step="1" value="${o.h}" aria-label="Change proposed height ${i + 1}"></div>`;
    })
    .join('');
  cfg.changes.forEach((o, i) => {
    const b = $('bar' + i),
      h = $('h' + i);
    let adjusting = false;
    b.onchange = () => (adjusting = false);
    b.oninput = () => {
      if (!adjusting) remember();
      adjusting = true;
      o.h = +b.value;
      h.value = o.h;
      compute();
    };
    h.onchange = () => {
      if (!h.value || !h.validity.valid) {
        h.value = o.h;
        return;
      }
      remember();
      o.h = +h.value;
      b.max = Math.max(300, Math.ceil(o.h));
      b.value = o.h;
      compute();
    };
  });
  $('remove').disabled = cfg.changes.length === 1;
  $('z').value = cfg.target.z;
  $('cap').value = cfg.cap;
  if (recenter) fit(E.sun(model.loc, E.dates[season], minute).altitude > 15);
  compute();
}
function chooseBuilding(a, parcel) {
  remember();
  const [x, y] = E.center(a);
  const lot =
    parcel || city.parcels.find((o) => o.addr && distance(o, a) === 0 && E.inside(x, y, o.polys));
  const h = Math.min(1000, Math.max(100, Math.ceil(((a.h || 0) + 40) / 10) * 10));
  cfg = {
    title: lot?.addr || 'Building ' + a.row,
    changes: [{ row: a.row, h }],
    cap: Math.round(h * 0.75),
    target: parkRef(nearest(a)[0]),
  };
  if (toSpace(a, cfg.target) > 550 && lot) cfg.target = lotRef(lot);
  mode = 'diff';
  refresh();
}
function focusPlace(p) {
  openPage('studio');
  if (p.join) {
    if (p.code === 43) {
      alert('This open space is a rooftop. Draw a receiving area and set its verified height.');
      return;
    }
    remember();
    cfg.target = parkRef(p);
    refresh();
    return;
  }
  const inside = data.all
    .filter((a) => distance(a, p) === 0 && E.inside(...E.center(a), p.polys))
    .sort((a, b) => E.area(b.polys) - E.area(a.polys));
  if (inside.length) {
    chooseBuilding(inside[0], p);
    return;
  }
  // Leave the baseline intact until the user draws the first new solid.
  view = maps.fit(p, $('plan').clientWidth, $('plan').clientHeight, 1.9);
  startTool('first', 'Draw the first footprint at ' + (p.addr || p.id) + '.', p);
}
let newLot = null;
function startTool(name, msg, p = null) {
  if (['draw', 'multi'].includes(name) && cfg.changes.length >= 50) {
    alert('Up to 50 volumes per study.');
    return;
  }
  $('pickBar').hidden = true;
  $('mapPane').scrollIntoView({ block: 'nearest' });
  tool = name;
  sketch = [];
  newLot = p;
  $('instruction').textContent = msg;
  $('drawBar').hidden = false;
  $('undo').hidden = $('finish').hidden = tool === 'multi';
  $('plan').classList.add('drawing');
  $('export').disabled = true;
  stopPlay();
  mode = 'diff';
  paint();
}
function endTool() {
  if (tool === 'first' && view) fit();
  $('export').disabled = false;
  $('pickBar').hidden = true;
  tool = '';
  sketch = [];
  newLot = null;
  $('drawBar').hidden = true;
  $('plan').classList.remove('drawing');
  if (view) paint();
}
function finish() {
  if (!E.valid(sketch)) {
    alert('Draw a simple outline of at least three corners without crossing an edge.');
    return;
  }
  remember();
  if (tool === 'area') cfg.target = { name: 'Custom area', polys: [[sketch]], z: 0 };
  if (tool === 'first')
    cfg = {
      title: newLot.addr || newLot.id,
      changes: [{ ring: sketch, h: 100 }],
      cap: 75,
      target: parkRef(nearest(newLot)[0]),
    };
  if (tool === 'new')
    cfg = {
      title: 'New building',
      changes: [{ ring: sketch, h: 100 }],
      cap: 75,
      target: cfg.target,
    };
  if (tool === 'draw') cfg.changes.push({ ring: sketch, h: tall() || 100 });
  refresh();
}
function pick(x, y) {
  const q = { l: x, r: x, b: y, t: y };
  const contains = (a) => E.intersects(a, q) && E.inside(x, y, a.polys);
  if (tool && tool !== 'multi') {
    if (sketch.length >= 6 && Math.hypot(x - sketch[0], y - sketch[1]) * view.scale < 9)
      return finish();
    if (sketch.length >= 2 && Math.hypot(x - sketch.at(-2), y - sketch.at(-1)) * view.scale < 3)
      return;
    if (x <= 745000 || x >= 776000 || y <= 2950000 || y >= 2976000) {
      alert('Choose a point within the Cambridge map.');
      return;
    }
    sketch.push(...pair(x, y));
    paint();
    return;
  }
  const b = data.all.find(contains);
  if (tool === 'multi') {
    if (!b || cfg.changes.some((a) => a.row === b.row)) {
      $('instruction').textContent = 'Select another mapped building.';
      return;
    }
    remember();
    cfg.changes.push({ row: b.row, h: tall() || 100 });
    refresh(false);
    return;
  }
  const park = city.parks.find((a) => filterParks(a) && contains(a)),
    lot = city.parcels.find(contains);
  inspect(b, park, lot);
}
function enableMap() {
  const c = $('plan');
  let down = null,
    pinch = null;
  const touches = new Map();
  function fingers() {
    const [a, b] = touches.values();
    const rect = c.getBoundingClientRect();
    return {
      x: (a.x + b.x) / 2 - rect.left - rect.width / 2,
      y: (a.y + b.y) / 2 - rect.top - rect.height / 2,
      span: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
    };
  }
  function zoom(f, x = 0, y = 0) {
    const prev = view.scale;
    view.scale = Math.max(0.022, Math.min(24, prev * f));
    view.x += x * (1 / prev - 1 / view.scale);
    view.y -= y * (1 / prev - 1 / view.scale);
    paint();
  }
  $('plus').onclick = () => zoom(1.4);
  $('minus').onclick = () => zoom(1 / 1.4);
  $('fit').onclick = () => fit();
  $('reach').onclick = () => fit(true);
  c.onwheel = (e) => {
    e.preventDefault();
    zoom(
      Math.exp(-Math.sign(e.deltaY) * 0.14),
      e.offsetX - c.clientWidth / 2,
      e.offsetY - c.clientHeight / 2,
    );
  };
  c.onpointerdown = (e) => {
    c.setPointerCapture(e.pointerId);
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (touches.size === 1) {
      down = { x: e.clientX, y: e.clientY, v: { ...view } };
    } else {
      down = null; // No tap or drawing vertex at the end of a pinch.
      pinch = { ...fingers(), v: { ...view } };
    }
  };
  c.onpointermove = (e) => {
    if (!touches.has(e.pointerId)) return;
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && touches.size === 2) {
      const { x, y, span } = fingers(),
        v = pinch.v;
      view.scale = Math.max(0.022, Math.min(24, (v.scale * span) / pinch.span));
      view.x = v.x + pinch.x / v.scale - x / view.scale;
      view.y = v.y - pinch.y / v.scale + y / view.scale;
      paint();
      return;
    }
    if (!down || !e.isPrimary) return;
    const x = e.clientX - down.x,
      y = e.clientY - down.y;
    if (Math.hypot(x, y) > 4) down.moved = true;
    if (down.moved) {
      view.x = down.v.x - x / view.scale;
      view.y = down.v.y + y / view.scale;
      paint();
    }
  };
  c.onpointercancel = c.onlostpointercapture = (e) => {
    if (touches.delete(e.pointerId)) down = pinch = null;
  };
  c.onpointerup = (e) => {
    touches.delete(e.pointerId);
    pinch = null;
    if (!down || !e.isPrimary) return;
    const tapped = !down.moved;
    down = null;
    if (tapped)
      pick(
        view.x + (e.offsetX - c.clientWidth / 2) / view.scale,
        view.y - (e.offsetY - c.clientHeight / 2) / view.scale,
      );
  };
  c.onkeydown = (e) => {
    if (e.key === '+' || e.key === '=') zoom(1.4);
    if (e.key === '-') zoom(1 / 1.4);
    if (e.key.startsWith('Arrow')) {
      e.preventDefault();
      view.x += (((e.key === 'ArrowRight') - (e.key === 'ArrowLeft')) * 60) / view.scale;
      view.y += (((e.key === 'ArrowUp') - (e.key === 'ArrowDown')) * 60) / view.scale;
      paint();
    }
  };
  let w = 0,
    h = 0;
  new ResizeObserver(() => {
    if (!c.clientWidth || !c.clientHeight || (w === c.clientWidth && h === c.clientHeight)) return;
    const widthChanged = w !== c.clientWidth;
    w = c.clientWidth;
    h = c.clientHeight;
    if (!view) return;
    if (widthChanged && !tool) fit(E.sun(model.loc, E.dates[season], minute).altitude > 15);
    else paint(); // A sidebar or legend changing height must not undo a user's zoom.
  }).observe(c);
}
function saveFile(file, content, mime) {
  const link = document.createElement('a');
  link.download = file;
  link.href = URL.createObjectURL(new Blob([content], { type: mime }));
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}
function csv(rows, file) {
  const quote = (item) =>
    '"' +
    (typeof item === 'string' && /^[=+\-@\t\r]/.test(item) ? "'" : '') +
    String(item ?? '').replaceAll('"', '""') +
    '"';
  saveFile(
    file,
    rows.map((row) => row.map(quote).join(',')).join('\r\n'),
    'text/csv;charset=utf-8',
  );
}
function outputData() {
  const rows = [
    [
      'study',
      'area',
      'x_ft_2249',
      'y_ft_2249',
      'z_ft',
      'date',
      'zone',
      'step_min',
      'sun_before_min',
      'sun_after_min',
      'sun_lower_min',
      'longest_before_min',
      'longest_after_min',
      'longest_lower_min',
      'new_shade_min',
      'sun_regained_min',
    ],
  ];
  for (const d of days)
    d.samples.forEach((p, j) =>
      rows.push([
        cfg.title,
        cfg.target.name,
        ...study.pts[j],
        cfg.target.z,
        d.date,
        zone(days.indexOf(d)),
        d.step,
        ...p.sun,
        ...p.best,
        p.lost,
        p.gain,
      ]),
    );
  csv(rows, 'sunlight-points.csv');
}
function timesCSV() {
  const rows = [
    [
      'study',
      'area',
      'date',
      'zone',
      'minute_after_midnight',
      'step_min',
      'points',
      'shaded_before',
      'shaded_after',
      'shaded_lower',
      'new_shade',
      'sun_regained',
    ],
  ];
  days.forEach((d, i) =>
    d.series.forEach(([m, ...a]) =>
      rows.push([cfg.title, cfg.target.name, d.date, zone(i), m, d.step, study.pts.length, ...a]),
    ),
  );
  csv(rows, 'sunlight-timeline.csv');
}
function outputLots() {
  const rows = [
    [
      'study',
      'parcel_id',
      'global_id',
      'address',
      'sampled_ground_sqft',
      'date',
      'zone',
      'local_hour',
      'new_shade_sqft',
      'sun_regained_sqft',
    ],
  ];
  lots.forEach((p) =>
    p.snaps.forEach((a, i) => {
      if (a)
        rows.push([
          cfg.title,
          p.id,
          p.gid,
          p.addr,
          p.n * 100,
          E.dates[i >> 2],
          zone(i >> 2),
          9 + 3 * (i % 4),
          ...a,
        ]);
    }),
  );
  csv(rows, 'sampled-parcels.csv');
}
function scenario() {
  return {
    version: 1,
    crs: 'EPSG:2249',
    sources: city.meta.layers,
    title: cfg.title,
    author: cfg.author,
    notes: cfg.notes,
    cap: cfg.cap,
    changes: cfg.changes,
    target: {
      name: cfg.target.name,
      z: cfg.target.z,
      join: cfg.target.join,
      gid: cfg.target.gid,
      ring: cfg.target.join || cfg.target.gid ? undefined : cfg.target.polys[0][0],
    },
  };
}
function loadCase(o) {
  const height = (h) => Number.isFinite(h) && h >= 0 && h <= 1000;
  const outline = (r) =>
    E.valid(r) &&
    r.every((v, i) => (i % 2 ? v > 2950000 && v < 2976000 : v > 745000 && v < 776000));
  const name = (s) => typeof s === 'string' && s.trim() && s.length <= 150;
  if (
    o.version !== 1 ||
    o.crs !== 'EPSG:2249' ||
    !Object.entries(city.meta.layers).every(([k, v]) => v.sha256 === o.sources?.[k]?.sha256) ||
    !name(o.title) ||
    !height(o.cap) ||
    o.cap < 1 ||
    !height(o.target.z) ||
    !Array.isArray(o.changes) ||
    !o.changes.length ||
    o.changes.length > 50
  )
    throw Error('Incompatible snapshot or invalid study.');
  const seen = new Set();
  const changes = o.changes.map((c) => {
    if (!height(c.h)) throw Error('Invalid height.');
    if (data.dict.has(c.row) && !seen.has(c.row)) {
      seen.add(c.row);
      return { row: c.row, h: c.h };
    }
    if (!c.row && outline(c.ring)) return { ring: c.ring, h: c.h };
    throw Error('Check building references and outlines.');
  });
  const a = o.target;
  const park = city.parks.find((p) => p.join === a.join && filterParks(p));
  const lot = city.parcels.find((p) => p.gid === a.gid);
  const target = park
    ? parkRef(park)
    : lot
      ? lotRef(lot)
      : outline(a.ring) && name(a.name)
        ? { name: a.name, polys: [[a.ring]] }
        : null;
  if (!target) throw Error('Unknown study area.');
  target.z = a.z;
  const author = typeof o.author === 'string' ? o.author.slice(0, 54) : '';
  const notes = typeof o.notes === 'string' ? o.notes.slice(0, 350) : '';
  return { title: o.title, changes, cap: o.cap, target, author, notes };
}
function controls() {
  enableMap();
  $('cap').onchange = () => {
    if ($('cap').value && $('cap').validity.valid) {
      remember();
      cfg.cap = +$('cap').value;
      compute();
    } else $('cap').value = cfg.cap;
  };
  $('z').onchange = () => {
    if ($('z').value && $('z').validity.valid) {
      remember();
      cfg.target.z = +$('z').value;
      $('points').checked = cfg.target.z > 0;
      compute();
    } else $('z').value = cfg.target.z;
  };
  $('areaName').onchange = () => {
    const name = $('areaName').value.trim();
    if (name && name !== cfg.target.name) {
      remember();
      cfg.target.name = name;
      refresh(false);
    } else $('areaName').value = cfg.target.name;
  };
  $('target').onchange = () => {
    const p = city.parks.find((p) => p.join === +$('target').value);
    if (p) {
      remember();
      cfg.target = parkRef(p);
      refresh();
    }
  };
  $('new').onclick = () =>
    startTool('new', 'Draw a new building. This replaces your edits and keeps the measured area.');
  $('draw').onclick = () => startTool('draw', 'Tap the corners of a new building.');
  $('multi').onclick = () => startTool('multi', 'Tap another existing building.');
  $('custom').onclick = () => startTool('area', 'Tap the corners of the receiving area.');
  $('undo').onclick = () => {
    sketch.splice(-2);
    paint();
  };
  $('remove').onclick = () => {
    if (cfg.changes.length > 1) {
      remember();
      cfg.changes.pop();
      refresh();
    }
  };
  $('cancel').onclick = endTool;
  $('finish').onclick = finish;
  enableReview();
  $('example').onclick = () => {
    remember();
    cfg = demo();
    $('points').checked = false;
    openPage('studio');
    changeTime(3, 720, 'diff');
    refresh();
  };
  $('save').onclick = () =>
    saveFile('cambridge-shadow.json', JSON.stringify(scenario(), null, 2), 'application/json');
  $('load').onclick = () => $('upload').click();
  $('upload').onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      if (f.size > 2000000) throw Error('File too large.');
      const loaded = loadCase(JSON.parse(await f.text()));
      remember();
      openPage('studio');
      cfg = loaded;
      refresh();
      window.scrollTo(0, 0);
    } catch (err) {
      alert('Could not open this scenario. ' + err.message);
    }
    e.target.value = '';
  };
  $('csv').onclick = outputData;
  $('timeline').onclick = timesCSV;
  $('exportLots').onclick = $('lotsCSV').onclick = outputLots;
  $('print2').onclick = () => $('export').click();
  $('print').onclick = () => {
    $('files').close();
    makeReport();
    window.print();
  };
  window.onbeforeprint = () => {
    if (!$('print').disabled && !$('sheets').children.length) makeReport();
  };
  const normalize = (s) =>
    s
      .toLowerCase()
      .replace(/massachusetts/g, 'mass')
      .replace(/\bstreet\b/g, 'st')
      .replace(/\bavenue\b/g, 'ave')
      .replace(/\broad\b/g, 'rd')
      .replace(/[^a-z0-9]/g, '');
  const index = [...city.parks.filter(filterParks), ...city.parcels].map((p) => ({
    p,
    k: normalize((p.addr || p.name || '') + ' ' + (p.id || '')),
  }));
  $('search').oninput = () => {
    const q = normalize($('search').value);
    $('suggest').replaceChildren();
    if (!q) return;
    const matches = index
      .filter((o) => o.k.includes(q))
      .sort((a, b) => a.k.indexOf(q) - b.k.indexOf(q))
      .slice(0, 8);
    for (const { p } of matches) {
      const b = document.createElement('button');
      b.textContent = (p.name || p.addr || 'Parcel') + ' · ' + (p.id || 'Open space');
      b.onclick = () => {
        focusPlace(p);
        $('search').value = '';
        $('suggest').replaceChildren();
      };
      $('suggest').appendChild(b);
    }
    if (!matches.length) $('suggest').textContent = 'No match. Try a street name or parcel ID.';
  };
  $('search').onkeydown = (e) => {
    if (e.key === 'Enter') $('suggest').firstElementChild?.click();
  };
  bindSearchKeys($('search'), $('suggest'), {
    close: () => $('suggest').replaceChildren(),
    open: () => !!$('suggest').querySelector('button'),
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search')) $('suggest').replaceChildren();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('files').open) {
      endTool();
      $('suggest').replaceChildren();
    }
  });
}
async function start() {
  const bytes = Uint8Array.from(atob(window.SHADOW_PACK), (s) => s.charCodeAt(0));
  window.SHADOW_PACK = null;
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  city = await new Response(stream).json();
  data = E.dataset(city);
  maps = makeMap(E, city);
  const url = URL.createObjectURL(
    new Blob(
      [shadowEngine.toString(), '\n', neighborScreen.toString(), '\n(', analyze.toString(), ')()'],
      { type: 'application/javascript' },
    ),
  );
  worker = new Worker(url);
  URL.revokeObjectURL(url);
  worker.onerror = () => {
    $('report').textContent = 'The computation worker stopped. Reopen in a current browser.';
  };
  worker.onmessage = respond;
  worker.postMessage({ buildings: city.buildings, parcels: city.parcels });
  $('busy').hidden = true;
  document.querySelector('main').hidden = false;
  cfg = demo();
  $('minute').value = minute;
  controls();
  refresh();
  const site = city.parcels.find((p) => p.id === location.hash.slice(1));
  if (site) focusPlace(site);
}
start().catch((e) => {
  $('busy').hidden = false;
  $('busy').textContent = 'Could not open the study. ' + e.message;
  console.error(e);
});
