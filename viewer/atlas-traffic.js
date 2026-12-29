import { days, hours, fillJunctions, key, nearestHour, playKind, playLink, reportFor, trafficHash, viewHash } from "./traffic-links.js";
import { historicalHref } from "./intersection-links.mjs";
import { studies } from "./traffic-studies.js";

const dayNames = ["Weekday", "Saturday", "Sunday"];
const hourNames = ["8 AM", "1 PM", "5 PM", "8 PM"];

export function trafficPeriod(params) {
  return Math.max(0, days.indexOf(params.get("day"))) * 4 + Math.max(0, hours.indexOf(params.get("hour") ?? "17"));
}

export function clockPeriod(day, minute) {
  const nearest = nearestHour(minute / 60);
  return dayNames.findIndex(name => name.toLowerCase() === day) * 4 + hours.indexOf(nearest);
}

export function atlasPlace(hash) {
  return hash.split("&").find(part => part && (!part.includes("=") || part.startsWith("point="))) ?? "";
}

export function atlasViewHash(hash, camera, period, item) {
  const parts = trafficHash(hash, false).split("&").filter(part => part && !/^(x|y|w|traffic)=/.test(part));
  if (camera) parts.push(viewHash(...camera, period, item));
  return parts.join("&");
}

export function scenarioSite(sites, params) {
  const pick = params.get("flowPick"), study = params.get("traffic");
  return sites.find(site => pick ? key(site) === pick : study && (site.study === study || reportFor(site)?.id === study));
}

export function scenarioInfo(item, period, link, alternate) {
  const time = hourNames[period % 4] + " ET";
  const nearest = alternate ? " · nearest profile" : "";
  if (item.study) {
    const date = studies.find(study => study.id === item.study).date;
    return link.href.includes("&at=") ? `Study · ${date} · ${time}${nearest}` : `Other hours · weekday study · ${date}`;
  }
  const kind = playKind(item) === "sensor" ? "Sensor average" : "Model estimate";
  const note = reportFor(item)?.warning;
  return `${kind} · ${dayNames[period >> 2]} ${time}${nearest}` + (note ? `. ${note}` : "");
}

export function scenarioPicker({ view, focus, change, cameraKey, prefix = "", junctions, online = "" }) {
  const panel = document.getElementById("whatIf"), controls = panel.querySelector("div");
  const $ = id => panel.querySelector("#" + id);
  const links = online || prefix;
  let sites, pins = [], item, period = 2, pending, loading, alternate = false;

  function update() {
    $("junctions").value = item?.id || "";
    if (focus) {
      $("flowDay").value = days[period >> 2];
      $("flowHour").value = hours[period % 4];
    }
    const link = item && playLink(item, period, view);
    const replay = item && historicalHref(item.id);
    const play = $("playScenario"), counts = $("replayCounts");
    play.hidden = !link;
    counts.hidden = !replay;
    if (replay) counts.href = links + replay;
    else counts.removeAttribute("href");
    if (link) play.href = links + link.href;
    else play.removeAttribute("href");
    $("scenarioInfo").textContent = link
      ? scenarioInfo(item, period, link, alternate)
      : focus ? "Choose an intersection or tap a dot on the map." : "Try a separate simulation at one intersection.";
    if (focus) {
      const page = view === "plan" ? "Cambridge.html" : "baseline.html";
      $("otherMap").href = links + page + "#" + (item ? viewHash(...item.xy, 1400, period, item) : trafficHash("", true, period));
    }
  }

  function select(site, camera, keepView = false) {
    item = site;
    update();
    if (!keepView) {
      if (camera) focus(...camera, true);
      else if (item && focus) focus(...item.xy, 1400);
    }
    change?.();
    if (!keepView) panel.scrollIntoView({ block: "nearest" });
  }

  function moved() {
    return cameraKey?.() !== pending.camera;
  }

  function restore() {
    const site = scenarioSite(sites, pending.params);
    const camera = ["x", "y", "w"].map(key => parseFloat(pending.params.get(key)));
    const keepView = moved();
    pending = null;
    select(site, camera.every(Number.isFinite) && camera[2] > 0 ? camera : null, keepView);
  }

  function ready(rows) {
    loading = false;
    if (!Array.isArray(rows) || !rows.length) {
      controls.innerHTML = 'Intersections unavailable. <button type="button">Retry</button>';
      controls.querySelector("button").onclick = load;
      return;
    }
    sites = rows.filter(playKind);
    controls.innerHTML = `<select id="junctions" aria-label="Choose a what-if intersection"></select>
      ${focus ? `<select id="flowDay" aria-label="Kind of day"></select>
        <select id="flowHour" aria-label="Hour beginning in Cambridge"></select>` : ""}
      <p id="scenarioInfo" aria-live="polite"></p>
      ${online ? "<p>Playback and other maps open on the public site and need an internet connection.</p>" : ""}
      <a id="playScenario" hidden>Play what-if in ${view === "plan" ? "2D" : "3D"} →</a>
      <a id="replayCounts" hidden>Replay Dec 16, 2026 counts →</a>
      ${focus ? `<a id="otherMap">${view === "plan" ? "3D atlas" : "2D map"}</a> · <a href="${links}traffic/">Simulated traffic map</a>` : ""}`;
    fillJunctions($("junctions"), sites);
    $("junctions").onchange = e => select(sites.find(site => site.id === e.target.value));
    if (focus) {
      days.forEach((day, i) => $("flowDay").add(new Option(dayNames[i], day)));
      hours.forEach((hour, i) => $("flowHour").add(new Option(hourNames[i], hour)));
      $("flowDay").onchange = $("flowHour").onchange = () => {
        period = 4 * $("flowDay").selectedIndex + $("flowHour").selectedIndex;
        update();
        change();
      };
    }
    if (pending && panel.open) restore();
    else {
      update();
      change?.();
    }
  }

  function load() {
    if (junctions) return ready(junctions);
    loading = true;
    controls.textContent = "Loading intersections…";
    const script = document.createElement("script");
    script.src = prefix + "data/traffic/city.js";
    script.onload = () => ready(globalThis.OC_TRAFFIC?.junctions);
    script.onerror = () => ready();
    document.head.append(script);
  }

  panel.ontoggle = () => {
    if (!panel.open) {
      pending = null;
      change?.();
    } else if (sites) change?.();
    else if (!loading) load();
  };

  return {
    visit(params) {
      panel.open = params.get("flow") === "1" || !!params.get("traffic") && params.get("traffic") !== "0";
      pending = panel.open ? { params, camera: cameraKey?.() } : null;
      if (!pending) return;
      period = trafficPeriod(params);
      if (sites) restore();
    },
    hash(hash, camera) {
      if (pending && panel.open) {
        if (camera) return hash;
        const current = new URLSearchParams(hash);
        const fields = ["flow", "day", "hour", "flowPick", "traffic"];
        if (!moved()) fields.push("x", "y", "w");
        for (const field of fields) {
          if (pending.params.has(field)) current.set(field, pending.params.get(field));
          else current.delete(field);
        }
        return current.toString();
      }
      if (camera) return atlasViewHash(hash, panel.open ? camera : null, period, item);
      return trafficHash(hash, panel.open, period, item);
    },
    time(day, minute) {
      const next = clockPeriod(day, minute);
      const other = +hours[next % 4] !== Math.floor(minute / 60);
      if (next === period && alternate === other) return;
      period = next;
      alternate = other;
      if (sites) update();
    },
    draw(ctx, project, left = 0) {
      if (!panel.open || !sites) return;
      pins = sites.map(site => ({ site, xy: project(...site.xy) })).filter(p => p.xy[0] >= left);
      ctx.save();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#fffdf6";
      for (const { site, xy } of pins) {
        ctx.beginPath();
        ctx.arc(...xy, site === item ? 9 : 6, 0, 2 * Math.PI);
        ctx.fillStyle = site === item ? "#bd481e" : "#176e7b";
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    },
    pick(x, y) {
      if (!panel.open) return false;
      let closest, distance = 15;
      for (const { site, xy } of pins) {
        const d = Math.hypot(xy[0] - x, xy[1] - y);
        if (d < distance) [closest, distance] = [site, d];
      }
      if (closest) select(closest);
      return !!closest;
    },
  };
}
