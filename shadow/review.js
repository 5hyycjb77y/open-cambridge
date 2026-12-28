'use strict';
// UI state is separate from the saved geometry and the ray-tracing worker.
const past = [];
let requested,
  snapshot,
  playback,
  panelKind = 'times',
  panelVersion = 0;
function remember() {
  past.push(structuredClone(cfg));
  if (past.length > 30) past.shift();
  $('restore').disabled = false;
}
function inspect(building, park, lot) {
  const bar = $('pickBar');
  bar.replaceChildren();
  bar.hidden = !building && !park && !lot;
  if (bar.hidden) return;
  const label = document.createElement('span');
  label.textContent = building
    ? (lot?.addr || 'Building ' + building.row) +
      (building.h ? ' · ' + building.h + ' ft' : ' · Height unknown')
    : park?.name || lot.addr || lot.id;
  bar.append(label);
  const action = (text, handler) => {
    const b = document.createElement('button');
    b.textContent = text;
    b.onclick = () => {
      bar.hidden = true;
      handler();
    };
    bar.append(b);
  };
  if (building) {
    const i = cfg.changes.findIndex((c) => c.row === building.row);
    if (i !== -1)
      action('Edit height', () => {
        $('h' + i).focus();
        $('h' + i).select();
      });
    else {
      action('Start study here', () => chooseBuilding(building, lot));
      if (cfg.changes.length < 50)
        action('Add building', () => {
          remember();
          cfg.changes.push({ row: building.row, h: tall() || 100 });
          refresh();
        });
    }
  }
  const measure = (area) => {
    remember();
    cfg.target = area;
    refresh();
  };
  if (park) action('Measure park', () => measure(parkRef(park)));
  if (lot) action('Measure lot', () => measure(lotRef(lot)));
  action('Close', () => $('plan').focus());
}
function stopPlay() {
  clearInterval(playback);
  playback = null;
  $('play').textContent = '▶';
  $('play').title = 'Play daylight hours';
  $('play').setAttribute('aria-label', $('play').title);
}
function changeTime(i, m, layer = mode, play = false) {
  if (!play) stopPlay();
  season = i;
  minute = m;
  mode = layer;
  $('minute').value = m;
  if (days[i]) {
    if (!play) display();
  } else if (study) {
    $('report').textContent = 'Calculating…';
    $('note').textContent = '';
  }
  paint();
}
function openPage(id) {
  stopPlay();
  endTool();
  document.querySelectorAll('.page').forEach((p) => (p.hidden = p.id !== id));
  document
    .querySelectorAll('[data-page]')
    .forEach((b) => b.setAttribute('aria-pressed', b.dataset.page === id));
  if (id === 'compare') renderPanels();
  if (id === 'summary' && !$('print').disabled) updateReading();
  if (id === 'studio') paint();
  window.scrollTo(0, 0);
}
function direction(az) {
  return ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(az / 45) % 8];
}
function ratio(count, n) {
  return count > 0 && count / n < 0.005
    ? '<1%'
    : count < n && count / n >= 0.995
      ? '>99%'
      : pct(count / n);
}
function updateMoment(s, current) {
  const daily = mode === 'hours',
    night = s.altitude <= 0;
  const label = formatTime(minute) + ' ' + zone(season);
  $('clock').textContent = daily ? 'Full day' : label;
  $('minute').setAttribute('aria-valuetext', label);
  $('minute').disabled = daily;
  $('points').disabled = daily || night;
  $('reach').disabled = daily || night;
  $('play').disabled = !days[season] || !!tool;
  $('mapInfo').textContent = daily
    ? 'Daily loss · ' + cfg.target.z + ' ft'
    : cfg.target.z ? cfg.target.z + ' ft plane · North up' : 'Ground plan · North up';
  $('pointKey').hidden = daily || night || !$('points').checked;
  $('pointKey').textContent =
    'Points at ' +
    cfg.target.z +
    ' ft · White in sun, navy in shade' +
    (mode === 'diff' ? ', orange newly shaded, teal back in sun.' : '.');
  $('sun').innerHTML = daily
    ? 'Total minutes of new shade · ' + labels[season]
    : night
      ? 'Sun below the horizon'
      : `<span><i class="sunDot"></i>Sun ${direction(s.gridAzimuth)} · ${s.altitude.toFixed(1)}° high</span>
    <span><i class="arrow" style="transform:rotate(${s.gridAzimuth + 180}deg)">↑</i>Shadow ${direction(s.gridAzimuth + 180)}</span>`;
  $('sun').title =
    night || daily ? '' : 'Sun azimuth ' + s.azimuth.toFixed(1) + '° clockwise from true north';
  document
    .querySelectorAll('#ticks button')
    .forEach((b) => b.setAttribute('aria-pressed', !daily && minute === +b.dataset.time));
  const trace = $('projection');
  trace.hidden = daily || night || !study;
  if (!trace.hidden) {
    const high = mode === 'old' ? Math.max(0, ...model.old.map(o => o.h || 0))
      : mode === 'alt' ? Math.min(cfg.cap, tall()) : tall();
    const delta = Math.max(0, high - cfg.target.z);
    const reach = delta / s.slope;
    $('projectionText').textContent =
      'Highest edited roof in this view · ' + high + ' ft above common grade. ' +
      (delta ? 'At ' + s.altitude.toFixed(2) + '° solar altitude, the ' +
        Number(delta.toFixed(2)) + ' ft height above the study plane projects about ' +
        int(reach) + ' ft ' + direction(s.gridAzimuth + 180) + ' from the roof edge. ' +
        'Horizontal distance equals height divided by the tangent of the altitude, adjusted for map scale.'
        : 'No edited roof in this view rises above the study plane.') +
      ' The change map counts only additional shade beyond the existing shadows.';
  }
  const result = $('instant');
  const quick = $('quickResult');
  if (!study) return;
  quick.hidden = false;
  const n = study.pts.length;
  if (daily) {
    quick.textContent = 'Calculating the full day…';
    const d = days[season];
    result.innerHTML = d
      ? `<b>${ratio(d.affected, n)} newly shaded at some point</b><br>Most affected point · ${duration(d.worst)} of new shade`
      : '';
    if (d) {
      quick.textContent =
        short(cfg.target.name, 24) + ' · ' + signed(d.mean[1] - d.mean[0]) + ' mean sun ↓';
    }
  } else if (night) {
    quick.textContent = 'No direct sunlight at this hour';
    result.textContent = 'Choose a daylight hour to compare shadows.';
  } else if (!current?.counts) {
    quick.textContent = 'Checking ' + label + '…';
    result.textContent = quick.textContent;
  } else {
    const [before, after, alt, lost, gain] = current.counts;
    const metric =
      mode === 'alt'
        ? ratio(n - alt, n) + ' in sun with cap'
        : mode === 'old'
          ? ratio(n - before, n) + ' in sun'
          : mode === 'add'
            ? ratio(n - after, n) + ' in sun as proposed'
            : lost
              ? ratio(lost, n) + ' newly shaded'
              : gain
                ? ratio(gain, n) + ' back in sun'
                : 'No new shade';
    quick.textContent = short(cfg.target.name, 22) + ' · ' + metric + ' ↓';
    result.innerHTML = `<div class="row"><b>${labels[season]} · ${label}</b><strong>${metric}</strong></div>
      <div class="sunbars">${[before, after, alt].map((a, i) => `<div class="sunrow"><span>${['Existing', 'Proposed', 'Capped'][i]}</span><i><i style="width:${(100 * (n - a)) / n}%"></i></i><b>${ratio(n - a, n)} sun</b></div>`).join('')}</div>
      ${mode === 'diff' && lost && gain ? ratio(gain, n) + ' also regains sun.' : ''}`;
  }
}
function exportStatus() {
  $('exportStatus').textContent = !study
    ? $('grid').textContent === 'Check area'
      ? $('report').textContent
      : 'Calculating…'
    : 'Preliminary study · ' +
      study.missing.length +
      ' unknown heights within the 1,000 ft margin. Check surveyed geometry, sensitive sites and scope with City staff.';
}
function describeResults() {
  $('description').textContent =
    cfg.title +
    ' → ' +
    cfg.target.name +
    ' at ' +
    cfg.target.z +
    ' ft' +
    ' · Mean direct sunlight per point. ¹ Share with at least five continuous hours, existing → proposed.';
}
// The export and screen read the same two-minute series as the timeline CSV.
function timing(d, i, print = false) {
  const n = study.pts.length;
  const lost = E.exposure(d, 4), gained = E.exposure(d, 5);
  const net = (gained.total - lost.total) / n;
  const peak = (data) => data.peak
    ? ratio(data.peak, n) + ' at ' + formatTime(data.at) : 'None';
  const bar = (key, label, data) => {
    const bands = data.runs.map(({ start, end }) => {
      const left = (start - d.step / 2 - 240) / 10.2;
      const width = (end - start + d.step) / 10.2;
      return '<i style="left:' + left + '%;width:' + width + '%"></i>';
    }).join('');
    const a = data.runs[0], b = data.runs.at(-1);
    const span = a ? formatTime(a.start) + ' – ' + formatTime(b.end) : 'None';
    const description = label + ' · ' + span + ' · ' + duration(data.minutes) + ' total';
    return '<div class="impactLine ' + key + '"><b>' + label + '</b><div class="impactTrack" role="img" aria-label="' +
      description + '">' + bands + '</div><span>' + duration(data.minutes) + '</span></div>';
  };
  const axis = '<div class="impactAxis"><span>4 am</span><span>8 am</span><span>Noon</span><span>4 pm</span><span>9 pm</span></div>';
  const tracks = '<div class="impactBars">' + bar('lossBar','New shade',lost) +
    bar('gainBar','Sun regained',gained) + axis + '</div>';
  if (print) return '<div class="impactDay"><div><h3>' + labels[i] + ' · ' + zone(i) + '</h3>' +
    '<p>Peak new shade · ' + peak(lost) + '</p><p>Peak recovery · ' + peak(gained) + '</p></div>' + tracks + '</div>';
  const controls = (label, data) => {
    if (!data.peak) return '<div><b>' + label + '</b> · None during sampled daylight</div>';
    const moments = new Map();
    for (const [key, t] of [['First',data.runs[0].start],['Peak',data.at],['Last',data.runs.at(-1).end]])
      moments.set(t, moments.has(t) ? moments.get(t) + ' / ' + key : key);
    return '<div class="impactLinks"><b>' + label + '</b>' +
      [...moments].map(([t,key]) => '<button data-moment="' + t + '">' + key + ' · ' + formatTime(t) +
      (t === data.at ? ' (' + ratio(data.peak,n) + ')' : '') + ' ↗</button>').join('') + '</div>';
  };
  return '<section class="impactDetail"><h3>When does sunlight change? · ' + labels[i] + ' ' + zone(i) + '</h3>' +
    '<p>Each band marks times when at least one sample changes. Gaps mean no change of that kind. Choose a time to see where.</p>' +
    tracks + controls('New shade',lost) + controls('Sun regained',gained) +
    '<details><summary>How the daily change is calculated</summary><p>Every ' + d.step +
    ' minutes, count points that go from sun to shade and from shade to sun. Multiply each count by ' +
    d.step + ' minutes and add across daylight. Divide by all ' + int(n) + ' points at ' + cfg.target.z +
    ' ft to get the mean change per point.</p><p><b>(' + int(gained.total) + ' regained − ' + int(lost.total) +
    ' lost) ÷ ' + int(n) + ' = ' + net.toFixed(2) + ' min</b> of direct sun per point.</p>' +
    '<p>Both counts can be positive at the same time on different parts of the site. Times are sampled midpoints in Cambridge local time.</p>' +
    '<button id="traceCSV">Download all four days of counts ↓</button></details></section>';
}
function updateReading() {
  const d = days[season];
  $('reading').innerHTML = `<div class="row"><h3>Share of the area in direct sun</h3>
    <select id="readDate" aria-label="Chart date">${labels.map((l, i) => `<option value="${i}" ${season === i ? 'selected' : ''}>${l} · ${zone(i)}</option>`).join('')}</select></div>
    <div class="chartRow"><div><div class="key"><span class="blue">━ Existing</span> &nbsp; <span class="red">┄ Proposed</span></div><div id="chart">${chart(d, study.pts.length)}</div></div>
    <div><h3>${esc(cfg.target.name)} · ${labels[season]}</h3>
    <p>On average, the proposal adds ${int(d.lost)} minutes of shade and restores ${int(d.gain)} minutes of sun. ${ratio(d.affected, study.pts.length)} of points experience new shade. The largest loss at one point is ${duration(d.worst)}.</p>
    <p>The ${cfg.cap} ft cap changes mean sunlight by ${signed(d.mean[2] - d.mean[1])} compared with the proposal.</p>
    <button id="seeDay">View ${d.peak ? 'peak new shade' : 'noon'} on map →</button></div></div>`;
  $('reading').insertAdjacentHTML('beforeend', timing(d, season));
  for (const button of $('reading').querySelectorAll('[data-moment]'))
    button.onclick = () => jumpTo(season, Number(button.dataset.moment), 'diff');
  $('traceCSV').onclick = timesCSV;
  $('readDate').onchange = (e) => {
    changeTime(+e.target.value, minute);
    updateReading();
  };
  $('seeDay').onclick = () => jumpTo(season, d.peakAt || 720, 'diff');
}
function jumpTo(i, m, layer) {
  openPage('studio');
  changeTime(i, m, layer);
  fit(E.sun(model.loc, E.dates[i], m).altitude > 6);
}
function renderPanels() {
  if ($('compare').hidden || $('print').disabled) return;
  const designs = panelKind === 'designs';
  const version = ++panelVersion;
  const n = study.pts.length;
  $('compareCaption').textContent =
    cfg.title +
    ' → ' +
    cfg.target.name +
    ' · Grid north up. ' +
    (cfg.target.z
      ? 'Shadows and percentages use a horizontal plane at ' +
        cfg.target.z +
        ' ft.'
      : 'Percentages measure the green outline at ground level.') +
    ' Select a plan to enlarge.';
  $('compareLegend').innerHTML = designs
    ? legend('add').replace('Proposal', 'Proposed or capped') +
      '<span><i style="background-color:' +
      palette.old +
      '"></i>Existing footprint</span>'
    : legend('diff');
  const grid = $('panels');
  grid.replaceChildren();
  const panels = [];
  for (let i = 0; i < 4; i++) {
    const group = document.createElement('section');
    const d = days[i];
    const m = designs ? d.peakAt || 720 : 0;
    const peak = designs
      ? d.peak
        ? d.series.find((row) => row[0] === m).slice(1)
        : d.snaps[1]
      : null;
    group.innerHTML = `<div class="row"><h3>${seasons[i]} · ${labels[i]}</h3><b>${designs ? (d.peak ? 'Peak new shade · ' : '') + formatTime(m) + ' ' + zone(i) : zone(i) + ' · ' + signed(d.mean[1] - d.mean[0]) + ' daily sun change'}</b></div>`;
    const line = document.createElement('div');
    line.className = 'panelLine';
    group.append(line);
    grid.append(group);
    for (let j = 0; j < 3; j++) {
      const b = document.createElement('button');
      const layer = designs ? ['old', 'add', 'alt'][j] : 'diff';
      const tm = designs ? m : 540 + j * 180;
      const a = d.snaps[j];
      const label = designs ? ['Existing', 'Proposed', 'Capped'][j] : ['9 am', 'Noon', '3 pm'][j];
      const stat = designs
        ? ratio(n - peak[j], n) + ' in sun'
        : [a[3] ? ratio(a[3], n) + ' new shade' : '', a[4] ? ratio(a[4], n) + ' regained' : '']
            .filter(Boolean)
            .join(' · ') || 'No change in study area';
      b.innerHTML = `<canvas></canvas><span class="row"><b>${label}</b><span>${stat}</span></span>`;
      b.onclick = () => jumpTo(i, tm, layer);
      line.append(b);
      panels.push({ c: b.firstChild, layer, i, tm });
    }
  }
  // Render a row at a time and discard a pending pass if inputs or tabs change.
  const w = panels[0].c.clientWidth || 340,
    h = Math.round(w * 0.65);
  const v = designs
    ? maps.fit(E.union(model.box, E.bounds(cfg.target.polys)), w, h, 1.24)
    : maps.fitComparison(model, cfg, w, h);
  const id = job;
  function drawRow() {
    if (version !== panelVersion || job !== id || $('compare').hidden) return;
    for (const { c, layer, i, tm } of panels.splice(0, 3)) {
      maps.render(
        c,
        w,
        h,
        Math.min(2, window.devicePixelRatio || 1),
        v,
        model,
        cfg,
        layer,
        E.sun(model.loc, E.dates[i], tm),
        study,
        days[i],
        [],
        true,
      );
    }
    if (panels.length) requestAnimationFrame(drawRow);
  }
  requestAnimationFrame(drawRow);
}
function enableReview() {
  document
    .querySelectorAll('[data-page]')
    .forEach((b) => (b.onclick = () => openPage(b.dataset.page)));
  document.querySelectorAll('[data-kind]').forEach(
    (b) =>
      (b.onclick = () => {
        panelKind = b.dataset.kind;
        document
          .querySelectorAll('[data-kind]')
          .forEach((t) => t.setAttribute('aria-pressed', t === b));
        renderPanels();
      }),
  );
  $('restore').onclick = () => {
    if (!past.length) return;
    cfg = past.pop();
    refresh();
  };
  $('points').onchange = paint;
  $('quickResult').onclick = () => {
    stopPlay();
    $('instant').scrollIntoView({ block: 'center' });
  };
  document
    .querySelectorAll('#seasons button')
    .forEach((b, i) => (b.onclick = () => changeTime(i, minute)));
  document
    .querySelectorAll('#modes button')
    .forEach((b) => (b.onclick = () => changeTime(season, minute, b.dataset.view)));
  const layer = () => (mode === 'hours' ? 'diff' : mode);
  $('minute').oninput = (e) => changeTime(season, +e.target.value, layer());
  for (const h of [6, 9, 12, 15, 18, 20]) {
    const b = document.createElement('button');
    b.textContent = h === 12 ? 'Noon' : (h % 12) + (h < 12 ? ' am' : ' pm');
    b.dataset.time = h * 60;
    b.style.left = ((h * 60 - 300) / 930) * 100 + '%';
    b.onclick = () => changeTime(season, h * 60, layer());
    $('ticks').appendChild(b);
  }
  $('play').onclick = () => {
    if (playback) return stopPlay();
    const series = days[season].series;
    const start = series[0][0],
      end = series.at(-1)[0];
    $('play').textContent = 'Ⅱ';
    $('play').title = 'Pause';
    $('play').setAttribute('aria-label', 'Pause');
    let t = minute >= end || minute < start ? start : minute;
    changeTime(season, t, layer(), true);
    playback = setInterval(() => {
      t = Math.min(t + 10, end);
      changeTime(season, t, layer(), true);
      if (t >= end) stopPlay();
    }, 170);
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopPlay();
  });
  let metadataEdited = false;
  $('export').onclick = () => {
    metadataEdited = false;
    stopPlay();
    $('titleEdit').value = cfg.title;
    $('author').value = cfg.author || '';
    $('notes').value = cfg.notes || '';
    exportStatus();
    $('files').showModal();
  };
  $('close').onclick = () => $('files').close();
  for (const [field, key] of [
    ['titleEdit', 'title'],
    ['author', 'author'],
    ['notes', 'notes'],
  ]) {
    $(field).oninput = () => {
      const value = $(field).value.trim() || (key === 'title' ? 'Untitled study' : '');
      if (value === (cfg[key] || '')) return;
      // Treat all the report fields in one visit as a single undoable edit.
      if (!metadataEdited) remember();
      metadataEdited = true;
      cfg[key] = value;
      $('project').textContent = cfg.title;
      $('sheets').replaceChildren();
    };
  }
  $('files').onclose = () => {
    $('caseType').textContent = isDemo() ? 'Hypothetical example' : 'Hypothetical study';
    if (!$('print').disabled) {
      describeResults();
      renderPanels();
    }
  };
}
