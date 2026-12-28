'use strict';
function makeReport() {
  if (!study || days.filter(Boolean).length !== 4 || $('print').disabled) return;
  const sheets = [],
    n = study.pts.length;
  const name = esc(short(cfg.target.name, 47)),
    title = esc(short(cfg.title, 54)),
    author = esc(short(cfg.author?.trim() || 'Open Cambridge', 54)),
    notes = esc(short(cfg.notes?.trim() || '', 350));
  const date = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format();
  const subject = cfg.target.z
    ? 'Receiver ' + cfg.target.z + ' ft above common grade'
    : 'Ground-level receiver';
  const plane = cfg.target.z ? 'Shadows at ' + cfg.target.z + ' ft' : 'Ground shadows';
  const height = tall(),
    old = model.old[0]?.h;
  const variant =
    cfg.changes.length === 1
      ? (old ? old + ' ft mapped → ' : '') + height + ' ft test'
      : cfg.changes.length + ' edited footprints · ' + height + ' ft maximum';
  const heading = `${variant}  /  ${cfg.cap} ft cap for the lower option`;
  const share = (count) => ratio(count, n);
  // For elevated areas, isolate the sampled plane from the ground plan.
  const elevated = cfg.target.z > 0 ? E.prepare(data, cfg) : null;
  const q = E.bounds(cfg.target.polys),
    all = E.union(q, model.box);
  function img(i, minute, mode, w, h, v = maps.fit(all, w, h, 1.24)) {
    const c = document.createElement('canvas');
    const s = E.sun(model.loc, E.dates[i], minute);
    const points = mode === 'samples' ? new Uint8Array(n) : null;
    if (points) E.instant(elevated, E.dates[i], minute, points);
    maps.render(c, w, h, 2.5, v, model, cfg, mode, s, study, days[i], [], true, points);
    const caption =
      mode === 'hours'
        ? 'Daily sunlight loss'
        : `${{ old: 'Existing', add: 'Proposed', alt: 'Capped', samples: 'Elevated sample', diff: 'Change in' }[mode]} shadows at ${formatTime(minute)} ${zone(i)}`;
    const src = c.toDataURL('image/png');
    c.width = c.height = 0;
    return `<img alt="${labels[i]} · ${caption}" src="${src}">`;
  }
  const add = (type, body) => sheets.push({ type, body });
  const worst = days.reduce((a, b) => (a.lost - a.gain >= b.lost - b.gain ? a : b)),
    idx = days.indexOf(worst);
  const t = worst.peakAt || 720;
  const scenarioText =
    cfg.changes.length === 1 && cfg.changes[0].row
      ? `The test holds the mapped footprint fixed at ${int(E.area(model.add[0].polys))} ft² and changes its maximum height from ${old ? old + ' ft' : 'an unknown height'} to ${height} ft. The second option uses ${Math.min(cfg.cap, height)} ft.`
      : `The proposal edits ${cfg.changes.length === 1 ? 'one drawn volume' : cfg.changes.length + ' building volumes'}. The lower option limits each edited volume to ${cfg.cap} ft. Untouched buildings keep their mapped heights.`;
  const recovery = worst.mean[2] - worst.mean[1];
  const mitigation = !height
    ? 'The edited volumes have no remaining height. The comparison excludes land covered by either building layout.'
    : height <= cfg.cap
      ? 'The cap leaves every edited height unchanged. Test a lower height or shift the upper floors away from sensitive areas.'
      : `The ${cfg.cap} ft cap ${recovery >= 0.5 ? 'restores ' + int(recovery) + ' min of average sun' : 'changes average sun by less than a minute'} on ${labels[idx]}.` +
        (isDemo()
          ? ` It restores ${int(days[2].mean[2] - days[2].mean[1])} min in autumn. Test a setback away from the park to protect winter sunlight.`
          : ' Compare the hours of new shade with the times people use the space. Test a setback where they overlap.');
  const net = worst.mean[1] - worst.mean[0];
  const finding =
    net < 0
      ? 'This date shows the largest average loss over the four days.'
      : 'No study date shows a net loss of average sunlight.';
  add(
    'Overview',
    `<h2 class="${cfg.title.length > 32 ? 'long-title' : ''}">Shadow study  /  ${title}</h2>
    <div class="spread">
      <div>${img(idx, t, 'diff', 800, 416, maps.fit(maps.sweptBounds(model, cfg, [E.sun(model.loc, E.dates[idx], t)]), 800, 416, 1.16))}
        <p class="small">${plane} · ${labels[idx]}, 2026 at ${formatTime(t)} ${zone(idx)} · Grid north up</p>
      </div>
      <div>
        <div class="eyebrow">Mean daily sun change at ${name}</div>
        <div class="keynum ${net < 0 ? 'loss' : net > 0 ? 'gain' : ''}">${signed(net)} on ${labels[idx]}</div>
        <p>${finding} ${worst.peak ? `New shade reaches ${share(worst.peak)} of sampled points at ${formatTime(t)} and ${share(worst.affected)} at some time during the day.` : 'No sampled point receives new shade that day.'}</p>
        <p>${scenarioText}</p>
        <p class="rule"><b>Mitigation</b> · ${mitigation}</p>
        <p class="small">Hypothetical test using City GIS. ${study.missing.length} nearby footprints lack heights. Confirm site geometry, surrounding projects, solar equipment and review scope with City staff before filing.</p>
      </div>
    </div>
    <div class="legend">${legend('diff')}</div>
    ${summaryTable(days, n)}
    <p class="small">Mean direct sunlight across ${int(n)} points at ${cfg.target.z} ft above common grade. Peak is the first maximum across daylight samples. ¹ Share receiving at least five continuous hours of sun, existing → proposed. Values round independently.</p>`,
  );

  // Shared framing for all twelve plans, independent of the interactive pan
  // and zoom. The seasonal detail sheets below zoom in on the study area.
  const times = [540, 720, 900];
  const overview = maps.fitComparison(model, cfg, 350, 190, times);
  function changeCaption(c) {
    if (!c) return 'Sun below horizon';
    if (!c[3] && !c[4]) return 'No change';
    const losses = c[3] ? share(c[3]) + ' new shade' : '';
    const gains = c[4] ? share(c[4]) + ' regained sun' : '';
    return [losses, gains].filter(Boolean).join(' · ');
  }
  add(
    'Seasonal comparison',
    `<div class="row"><h2>${plane} through the year</h2><strong>${heading}</strong></div>
    <div class="legend">${legend('diff')}</div>
    <div class="matrix">
      <b>2026</b>
      ${days.map((_, i) => `<div class="row"><h3>${seasons[i]}</h3><span>${labels[i]} · ${zone(i)}</span></div>`).join('')}
      ${times
        .map(
          (m, j) =>
            `<div class="time-label">${m === 720 ? 'Noon' : formatTime(m)}</div>` +
            days
              .map((d, i) => {
                const c = d.snaps[j];
                return `<figure>${img(i, m, 'diff', 350, 190, overview)}<figcaption><span>Study area</span><span>${changeCaption(c)}</span></figcaption></figure>`;
              })
              .join(''),
        )
        .join('')}
    </div>
    <p class="small">Same scale and extent · Grid north up · Cambridge local time. Captions measure change only at sampled points in ${name}, ${cfg.target.z} ft above grade. Shadows can extend beyond the frame.</p>`,
  );

  const counts = worst.peakAt ? worst.series.find((r) => r[0] === t) : [720, ...worst.snaps[1]];
  const current = cfg.changes.length === 1 && old ? old + ' ft' : 'baseline';
  const planNames = [
    'Existing · ' + current,
    'Proposed · ' + height + ' ft',
    'Capped · ' + Math.min(cfg.cap, height) + ' ft',
  ];
  add(
    'Design comparison',
    `<div class="row"><h2>Existing, proposed and capped heights</h2><strong>${name}  /  ${labels[idx]}, ${formatTime(counts[0])} ${zone(idx)}</strong></div>
  <p>${plane} ${worst.peak ? 'at the first peak of new shade on this date.' : 'near noon on this date.'} Percentages give the share of points in sunlight in the outlined area at ${cfg.target.z} ft.</p>
  <div class="triptych">${['old', 'add', 'alt'].map((m, j) => `<div><div class="row"><h3>${planNames[j]}</h3><b>${share(n - counts[j + 1])} in sun</b></div>${img(idx, counts[0], m, 500, notes ? 302 : 370)}</div>`).join('')}</div>
  <div class="legend">${legend('add')}<span><i style="background:${palette.old}"></i>Existing project footprint</span></div>
  <table><thead><tr><th>Daily sunlight</th><th>Existing</th><th>Proposed</th><th>Lower option</th><th>Recovered vs. proposal</th><th>5 continuous hours · existing / proposed / lower</th></tr></thead>
  <tbody>${days.map((d, i) => `<tr><th>${labels[i]} · ${zone(i)}</th>${d.mean.map((m) => '<td>' + duration(m) + '</td>').join('')}<td>${signed(d.mean[2] - d.mean[1])}</td><td>${d.five.map(pct).join(' / ')}</td></tr>`).join('')}</tbody></table>
  <p class="small">The ${cfg.cap} ft cap applies to edited volumes only. The last column gives the share of points reaching five uninterrupted hours of direct sunlight. This comparison sets no pass mark.</p>
  ${notes ? `<p class="rule small"><b>Design notes</b> · ${notes}</p>` : ''}`,
  );
  for (let i = 0; i < 4; i++) {
    const d = days[i];
    add(
      'Shadow plans',
      `<div class="row"><h2>${seasons[i]}  /  ${labels[i]}, 2026</h2><strong>${heading}</strong></div>
      <div class="legend">${legend('diff')}</div>
      <div class="quad">${[540, 720, 900, 1080]
        .map((m, j) => {
          const s = E.sun(model.loc, d.date, m),
            c = d.snaps[j];
          const stats = c
            ? `Sun ${s.altitude.toFixed(1)}° high · ${s.azimuth.toFixed(1)}° az. · Shadow ${direction(s.gridAzimuth + 180)} &emsp;${share(c[0])} → ${share(c[1])} shaded · ${share(c[3])} new · ${share(c[4])} regained`
            : 'After sunset · no direct sun';
          return `<div><div class="row"><b>${formatTime(m)} ${zone(i)}</b><span>${stats}</span></div>${img(i, m, 'diff', 756, 310)}</div>`;
        })
        .join('')}</div>
      <p class="small">Grid north up · Sun azimuth clockwise from true north. Shadows may extend beyond this detail. Percentages refer to ${name} at ${cfg.target.z} ft. Existing → proposed shade, newly shaded points and points regaining sun are shown separately.</p>`,
    );
  }
  add(
    'Daily exposure',
    `<div class="row"><h2>Where sunlight is lost</h2><strong>${name}  /  ${subject}</strong></div>
  <div class="legend">${legend('hours')}</div>
  <div class="quad">${days
    .map(
      (
        d,
        i,
      ) => `<div><div class="row"><b>${labels[i]} · ${zone(i)}</b><span>${pct(d.affected / n)} affected · ${int(d.lost)} min mean loss · ${int(d.worst)} min maximum</span></div>
  ${img(i, 720, 'hours', 756, 310, maps.fit(q, 756, 310, 1.18, 48))}</div>`,
    )
    .join('')}</div>
  <p class="small">Minutes when existing sun turns to shade, shown over the study area. This measure adds all newly shaded intervals, before gains. Mean sun regained in date order is ${days.map((d) => int(d.gain)).join(', ')} minutes. Colors show sample cells clipped to the receiver.</p>`,
  );
  if (elevated) {
    const frame = maps.fit(q, 756, 310, 1.25, 48);
    add(
      'Elevated exposure',
      `<div class="row"><h2>Sunlight at ${cfg.target.z} ft above grade</h2><strong>${name}</strong></div>
      <div class="legend">${[
        ['#fff', 'Sun in both'],
        [palette.ink, 'Shade in both'],
        [palette.added, 'New shade'],
        [palette.removed, 'Sun regained'],
      ]
        .map(
          ([c, t]) =>
            `<span><i style="background:${c};border-radius:50%;border-color:#203752"></i>${t}</span>`,
        )
        .join('')}</div>
      <div class="quad">${days
        .map((d, i) => {
          const minute = d.peakAt || 720;
          const counts = d.peakAt ? d.series.find((a) => a[0] === minute).slice(1) : d.snaps[1];
          return `<div><div class="row"><b>${labels[i]} · ${formatTime(minute)} ${zone(i)}</b><span>${share(counts[3])} new shade · ${share(counts[4])} regained sun</span></div>
          ${img(i, minute, 'samples', 756, 310, frame)}</div>`;
        })
        .join('')}</div>
      <p class="small">These points isolate the measured plane. Buildings at or below this height are outlines. Each plan shows the first peak of new shade or noon if none is added. Confirm the elevation and roof geometry. These samples cannot predict solar energy production.</p>`,
    );
  }
  add(
    'Timing and calculation',
    `<div class="row"><h2>When does sunlight change?</h2><strong>${name} / ${subject}</strong></div>
    <p>Each band marks intervals when at least one of ${int(n)} points changes. Gaps indicate no such change. Different parts of the site can lose and regain sun at once. Times are local, with the first peak shown for ties.</p>
    <div class="timingGrid">${days.map((d,i) => timing(d,i,true)).join('')}</div>
    <h3>From point counts to mean minutes of direct sunlight</h3>
    <table><thead><tr><th>2026</th><th>Existing sun</th><th>Proposed sun</th><th>Lost point-min</th><th>Regained point-min</th><th>Mean change</th><th>Capped vs. proposed</th></tr></thead>
    <tbody>${days.map((d,i) => {
      const loss = E.exposure(d,4).total, gain = E.exposure(d,5).total;
      return '<tr><th>' + labels[i] + '</th>' + d.mean.slice(0,2).map(m => '<td>' + m.toFixed(2) + ' min</td>').join('') +
        '<td>' + int(loss) + '</td><td>' + int(gain) + '</td><td>' + ((gain-loss)/n).toFixed(2) +
        ' min</td><td>' + (d.mean[2]-d.mean[1]).toFixed(2) + ' min</td></tr>';
    }).join('')}</tbody></table>
    <p>At each two-minute midpoint count the points newly shaded or back in sun. Multiply by two and sum across daylight. Mean change = (regained − lost point-minutes) ÷ ${int(n)}. Compare the unrounded sums in the timeline CSV. Band duration measures time anywhere on site, not the loss at one location.</p>`,
  );
  const groups = Math.max(1, Math.ceil(lots.length / 16));
  for (let j = 0; j < groups; j++) {
    const pageSize = Math.ceil(lots.length / groups);
    const chunk = lots.slice(j * pageSize, (j + 1) * pageSize);
    add(
      'Parcel comparison',
      `<div class="row"><h2>Change on surrounding lots</h2><strong>${lots.length} parcels with changes · ${j + 1} of ${groups}</strong></div>
      <p>Modeled area on ground open in both plans, including the project lot where affected. Estimates use a 10 ft grid and 100 ft² per sample. Each row reports the largest addition and removal separately across 15 daylight snapshots. Peaks can occur at different times.</p>
      ${chunk.length ? `<div class="dense">${lotTable(chunk)}</div>` : '<p>No sampled parcel changed at the mapped times.</p>'}
      <p class="small">² First peak of added shade, or first peak of restored sun if no shade was added. Ties use the earliest date. The study window extends 600 ft beyond each edge of the project bounds. Small strips between samples, changes between snapshots and effects outside the window can be missed.</p>
      <p class="rule">${isDemo() ? 'The 90 Bristol St parcel covers nearly the same ground as Market Street Park. ' : ''}An open space and a parcel can overlap. Keep their results separate. Use the parcel CSV to check individual dates, times and IDs.</p>`,
    );
  }
  if (cfg.changes.length > 1 || !cfg.changes[0].row) {
    for (let offset = 0; offset < cfg.changes.length; offset += 14) {
      add(
        'Model inputs',
        `<h2>Building volumes</h2><p>${heading} · All heights are total feet above the same horizontal plane. Overlapping volumes form a union.</p>
        <table><thead><tr><th>Volume</th><th>Source</th><th>Footprint</th><th>Existing</th><th>Proposed</th><th>Lower option</th></tr></thead><tbody>${cfg.changes
          .slice(offset, offset + 14)
          .map((o, j) => {
            const a = data.dict.get(o.row);
            return `<tr><th>${offset + j + 1}</th><td>${a ? 'Row ' + a.row + ' · ' + esc(a.id) : 'Drawn'}</td><td>${int(E.area(model.add[offset + j].polys))} ft²</td><td>${a ? (a.h ? a.h + ' ft' : 'Unknown') : 'No added volume'}</td><td>${o.h} ft</td><td>${Math.min(o.h, cfg.cap)} ft</td></tr>`;
          })
          .join(
            '',
          )}</tbody></table><p>Archive the scenario file with these sheets. It stores the source rows and traced corners in State Plane coordinates.</p>`,
      );
    }
  }
  const first = model.old[0];
  add(
    'Technical notes',
    `<h2>Inputs, checks and limits</h2>
    <div class="notes"><div>
      <h3>Place and geometry</h3>
      <p>${title} · ${heading}. ${first ? 'The first edited municipal record is row ' + first.row + ', building ' + esc(first.id) + '.' : ''} Project bounds are ${(model.box.r - model.box.l).toFixed(1)} ft east–west by ${(model.box.t - model.box.b).toFixed(1)} ft north–south.</p>
      <p>${name} · ${subject}. ${cfg.target.join ? 'Open space JOIN_ID ' + cfg.target.join : cfg.target.gid ? 'Parcel ' + esc(cfg.target.gid) : 'User-drawn polygon'}. The outline covers ${int(E.area(cfg.target.polys))} ft² before excluding solid footprints. The calculation samples ${int(n)} exposed points ${study.spacing} ft apart.</p>
      <p>City of Cambridge GIS · NAD83 Massachusetts Mainland, EPSG 2249, US survey feet. Buildings revised Oct 28, 2026. Open space revised Jun 16, 2026. FY2027 assessment parcels revised Sep 29, 2026. Address labels represent parcels.</p>
    </div><div>
      <h3>Sun and shadow</h3>
      <p>Solar origin ${model.loc.lat.toFixed(6)}° N, ${(-model.loc.lon).toFixed(6)}° W. The calculation uses the <a href="https://gml.noaa.gov/grad/solcalc/calcdetails.html">Meeus equations described by NOAA</a>, geometric solar center, no refraction. Grid azimuth subtracts ${model.loc.convergence.toFixed(3)}° convergence. Local time is EDT in March, June and September and EST in December.</p>
      <p>Every two minutes, a ray from each point toward the sun tests all mapped solids that could intersect it. A point is in sun if the solar center is above the horizon and no solid blocks that ray. Maps sweep the part of each wall above the study plane in the opposite direction. The daily results use the entire daylight period.</p>
      <p>Open ground excludes structures in either layout. New shadow counts only existing sun lost. The difference in mean hours also credits any sunlight regained. These are clear-sky opportunities, independent of cloud cover.</p>
    </div><div>
      <h3>Evidence and uncertainty</h3>
      <p>The model applies the highest mapped point (TOP_GL) to the full building. Within a 1,000 ft margin of the receiver bounds, ${study.missing.length} of ${study.local} footprints have unknown heights and cast no modeled shade. The citywide total is 250 of 18,235.</p>
      <p>${isDemo() ? 'An independent check with full-precision GIS edges and PyEphem matched 44 of 45 daylight counts. One differed by one point. A 2.5 ft grid with one-minute intervals changed the mean sunlight loss by less than half a minute. These checks test the calculation on the same assumed forms.' : 'The baseline uses a common ground plane. Changes in grade or roof profiles may shift shadow edges. This scenario has not been independently surveyed or reviewed.'}</p>
      <p class="mono">BASEMAP_Buildings · SHA-256 of selected members<br>${city.meta.layers.BASEMAP_Buildings.sha256}</p>
    </div><div>
      <h3>Review before project use</h3>
      <p>Obtain surveyed grades, roof forms, equipment and surrounding construction. Check low-angle shadows beyond the municipal coverage. Terrain, vegetation, windows, reflections and façade exposure are outside this model. No inventory of registered solar equipment was supplied.</p>
      <p>Confirm affected public spaces, nearby properties, registered solar systems, district requirements and study times with City staff. Review mitigation where impacts overlap important uses. The five-hour comparison illustrates a design question in Figure 28 of the City guidelines. Requirements vary by district and review process.</p>
      <p><a href="https://www.cambridgema.gov/-/media/files/cdd/zoningdevel/forms/2025/pbac_checklist_2025.pdf#page=2">Final advisory checklist · §19.47</a> · <a href="https://www.cambridgema.gov/-/media/files/cdd/planning/studies/citywideurbandesign/cudg_final_20250908.pdf#page=28">Citywide Urban Design Guidelines · B.2.9</a> · <a href="https://www.cambridgema.gov/-/media/files/cdd/zoningdevel/specialpermitsadvisory/forms/2025/pbapp_checklist_2025.pdf#page=2">Planning Board permit checklist</a></p>
      <p class="small">Seasonal layout reference · <a href="https://www.cambridgema.gov/-/media/files/cdd/zoningdevel/specialpermitsadvisory/sp243/sp243_appgraphics_161firstst_20190724.pdf#page=22">161 First Street, July 2019, sheet 22</a>. City acceptance of this model remains unverified.</p>
    </div></div>`,
  );
  $('sheets').innerHTML = sheets
    .map(
      ({ type, body }, i) =>
        `<article class="sheet"><div class="kicker"><span>OPEN CAMBRIDGE  /  SHADOW STUDY</span><span>${title} · Cambridge, MA</span><strong>${type}</strong></div>${body}<footer><span>Prepared by ${author} · ${esc(date)}</span><strong>Preliminary study · Unverified site conditions</strong><span>City GIS · 11 × 17 in · S-${String(i + 1).padStart(2, '0')} / ${sheets.length}</span></footer></article>`,
    )
    .join('');
}
