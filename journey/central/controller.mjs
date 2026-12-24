// OC128 view controller. Dependency-free ES module.
// World frame (Three.js convention used here): Y up, metres, east = +X, north = -Z.
// Pose: east/north in metres on a clamped walk segment, heading in degrees
// clockwise from true north, pitch in degrees (+ looks up), era 'then' | 'now'.

const DEG = Math.PI / 180;
const ERAS = ['then', 'now'];

export const DEFAULTS = Object.freeze({
  eyeHeight: 1.65,        // m above groundY
  groundY: 0,             // m
  fov: 62,                // vertical, degrees
  heading: 0,             // true north
  pitch: 0,
  era: 'now',
  pitchLimit: 85,         // degrees
  keyYawRate: 60,         // deg/s for arrow keys
  keyPitchRate: 45,       // deg/s
  walkSpeed: 1.4,         // m/s for WASD
  dragDegPerPx: null,     // null = fov / element height
  touchWalkMPerPx: 0.01,  // two-finger vertical drag
  circleSeconds: 60,      // slow full circle
  hashKey: 'oc'
});

const wrap360 = (d) => ((d % 360) + 360) % 360;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);

export function createViewController(options = {}) {
  const o = { ...DEFAULTS, ...options };
  const seg = o.segment || { a: { east: 0, north: 0 }, b: { east: 0, north: 0 } };
  for (const p of [seg.a, seg.b]) {
    if (!isNum(p.east) || !isNum(p.north)) throw new TypeError('segment points need numeric east and north');
  }
  const dx = seg.b.east - seg.a.east;
  const dn = seg.b.north - seg.a.north;
  const segLen = Math.hypot(dx, dn);
  const ux = segLen > 0 ? dx / segLen : 0;
  const un = segLen > 0 ? dn / segLen : 0;

  const startT = isNum(o.startT) ? clamp(o.startT, 0, 1) : 0;
  const initial = Object.freeze({
    t: startT,
    heading: wrap360(o.heading),
    pitch: clamp(o.pitch, -o.pitchLimit, o.pitchLimit),
    era: ERAS.includes(o.era) ? o.era : 'now'
  });

  let s = { ...initial };
  const held = new Set();
  const listeners = new Set();
  let circle = null; // { rate, remaining }
  let el = null;
  let keyEl = null;
  const pointers = new Map();
  let lastMid = null;

  const posOf = (t) => ({ east: seg.a.east + dx * t, north: seg.a.north + dn * t });
  const tOf = (east, north) => {
    if (segLen === 0) return 0;
    return clamp(((east - seg.a.east) * ux + (north - seg.a.north) * un) / segLen, 0, 1);
  };

  function emit(reason) {
    const pose = api.getPose();
    for (const cb of listeners) cb(pose, reason);
  }

  function look(dHeading, dPitch, reason) {
    s.heading = wrap360(s.heading + dHeading);
    s.pitch = clamp(s.pitch + dPitch, -o.pitchLimit, o.pitchLimit);
    emit(reason);
  }

  // Move in the view's horizontal frame, then keep only the part along the segment.
  function walk(forwardM, rightM, reason) {
    if (segLen === 0) return;
    const h = s.heading * DEG;
    const moveE = forwardM * Math.sin(h) + rightM * Math.cos(h);
    const moveN = forwardM * Math.cos(h) - rightM * Math.sin(h);
    const along = moveE * ux + moveN * un;
    const t = clamp(s.t + along / segLen, 0, 1);
    if (t !== s.t) { s.t = t; emit(reason); }
  }

  function userInput() { if (circle) { circle = null; emit('circle-stop'); } }

  // ---- DOM handlers ----
  function degPerPx() {
    if (isNum(o.dragDegPerPx)) return o.dragDegPerPx;
    const h = el && el.getBoundingClientRect ? el.getBoundingClientRect().height : 0;
    return h > 0 ? o.fov / h : 0.15;
  }
  function midpoint() {
    let x = 0, y = 0;
    for (const p of pointers.values()) { x += p.x; y += p.y; }
    return { x: x / pointers.size, y: y / pointers.size };
  }
  function onPointerDown(e) {
    // Only the main mouse button drags; right and middle clicks keep their browser meaning.
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    userInput();
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    lastMid = midpoint();
    if (el && el.setPointerCapture) { try { el.setPointerCapture(e.pointerId); } catch (_) {} }
  }
  function onPointerMove(e) {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    p.x = e.clientX; p.y = e.clientY;
    const mid = midpoint();
    const ddx = mid.x - lastMid.x;
    const ddy = mid.y - lastMid.y;
    lastMid = mid;
    if (pointers.size === 1) {
      const k = degPerPx();
      // Drag the scene: moving the pointer right turns the view left.
      look(-ddx * k, ddy * k, 'drag');
    } else if (pointers.size === 2) {
      walk(-ddy * o.touchWalkMPerPx, ddx * o.touchWalkMPerPx, 'touch-walk');
    }
  }
  // Ends one pointer on pointerup, pointercancel or lostpointercapture. A pointer whose capture
  // was taken away (system gesture, element removed, capture released) may never send pointerup,
  // so it must not stay in the map: a stale entry turns later one-finger drags into walks.
  function onPointerEnd(e) {
    if (!pointers.delete(e.pointerId)) return;
    if (e.type !== 'lostpointercapture' && el && el.hasPointerCapture && el.releasePointerCapture) {
      try { if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId); } catch (_) {}
    }
    // Rebase on the fingers still down, so going from two fingers to one does not jump the view.
    lastMid = pointers.size ? midpoint() : null;
  }
  function clearPointers() {
    if (el && el.hasPointerCapture && el.releasePointerCapture) {
      for (const id of pointers.keys()) {
        try { if (el.hasPointerCapture(id)) el.releasePointerCapture(id); } catch (_) {}
      }
    }
    pointers.clear();
    lastMid = null;
  }
  function onVisibility() {
    const d = el && el.ownerDocument;
    if (d && d.visibilityState === 'hidden') clearPointers();
  }
  function isTyping(e) {
    const t = e.target;
    const tag = t && t.tagName ? String(t.tagName).toUpperCase() : '';
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable);
  }
  const KEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyW', 'KeyA', 'KeyS', 'KeyD']);
  function onKeyDown(e) {
    if (isTyping(e) || e.altKey || e.ctrlKey || e.metaKey) return;
    if (KEYS.has(e.code)) {
      userInput();
      held.add(e.code);
      if (e.preventDefault) e.preventDefault();
    } else if (e.code === 'KeyR' && !e.repeat) {
      const era = s.era;
      api.reset();
      api.setEra(era);
    } else if (e.code === 'KeyT' && !e.repeat) {
      api.toggleEra();
    }
  }
  function onKeyUp(e) { held.delete(e.code); }
  function onBlur() { held.clear(); clearPointers(); }

  const api = {
    getPose() {
      const p = posOf(s.t);
      return { east: p.east, north: p.north, heading: s.heading, pitch: s.pitch, era: s.era, t: s.t };
    },
    setPose(p = {}) {
      if (isNum(p.t)) s.t = clamp(p.t, 0, 1);
      else if (isNum(p.east) && isNum(p.north)) s.t = tOf(p.east, p.north);
      if (isNum(p.heading)) s.heading = wrap360(p.heading);
      if (isNum(p.pitch)) s.pitch = clamp(p.pitch, -o.pitchLimit, o.pitchLimit);
      if (ERAS.includes(p.era)) s.era = p.era;
      emit('set');
    },
    reset() { circle = null; held.clear(); s = { ...initial }; emit('reset'); },
    getEra() { return s.era; },
    setEra(era) {
      if (!ERAS.includes(era)) throw new RangeError('era must be "then" or "now"');
      if (era !== s.era) { s.era = era; emit('era'); } // pose fields untouched
    },
    toggleEra() { api.setEra(s.era === 'then' ? 'now' : 'then'); },
    startCircle(seconds = o.circleSeconds) {
      if (!isNum(seconds) || seconds <= 0) throw new RangeError('seconds must be > 0');
      circle = { rate: 360 / seconds, remaining: 360, end: s.heading };
      emit('circle-start');
    },
    stopCircle() { if (circle) { circle = null; emit('circle-stop'); } },
    isCircling() { return circle !== null; },
    update(dt) {
      if (!isNum(dt) || dt <= 0) return;
      dt = Math.min(dt, 0.1); // avoid jumps after a stalled tab
      if (circle) {
        const step = Math.min(circle.rate * dt, circle.remaining);
        circle.remaining -= step;
        if (circle.remaining <= 1e-9) {
          s.heading = circle.end; // land exactly where it started
          circle = null;
          emit('circle-done');
        } else {
          look(step, 0, 'circle');
        }
      }
      const yaw = (held.has('ArrowRight') ? 1 : 0) - (held.has('ArrowLeft') ? 1 : 0);
      const pit = (held.has('ArrowUp') ? 1 : 0) - (held.has('ArrowDown') ? 1 : 0);
      if (yaw || pit) look(yaw * o.keyYawRate * dt, pit * o.keyPitchRate * dt, 'keys');
      const fwd = (held.has('KeyW') ? 1 : 0) - (held.has('KeyS') ? 1 : 0);
      const rgt = (held.has('KeyD') ? 1 : 0) - (held.has('KeyA') ? 1 : 0);
      if (fwd || rgt) walk(fwd * o.walkSpeed * dt, rgt * o.walkSpeed * dt, 'walk');
    },
    applyToCamera(camera) {
      const p = posOf(s.t);
      camera.position.set(p.east, o.groundY + o.eyeHeight, -p.north);
      camera.rotation.order = 'YXZ';
      camera.rotation.set(s.pitch * DEG, -s.heading * DEG, 0);
      if (camera.fov !== o.fov) {
        camera.fov = o.fov;
        if (typeof camera.updateProjectionMatrix === 'function') camera.updateProjectionMatrix();
      }
      return camera;
    },
    toShareURL(baseHref) {
      const u = new URL(baseHref);
      const p = posOf(s.t);
      const v = [p.east.toFixed(2), p.north.toFixed(2), s.heading.toFixed(1), s.pitch.toFixed(1), s.era].join(',');
      const params = new URLSearchParams(u.hash.replace(/^#/, ''));
      params.set(o.hashKey, v);
      u.hash = params.toString();
      return u.toString();
    },
    applyShareURL(href) {
      const pose = parseShareURL(href, o.hashKey);
      if (!pose) return false;
      api.setPose(pose);
      return true;
    },
    onChange(cb) { listeners.add(cb); return () => listeners.delete(cb); },
    attach(element, keyTarget) {
      api.detach();
      el = element;
      keyEl = keyTarget || element;
      if (el.style) el.style.touchAction = 'none';
      el.addEventListener('pointerdown', onPointerDown);
      el.addEventListener('pointermove', onPointerMove);
      el.addEventListener('pointerup', onPointerEnd);
      el.addEventListener('pointercancel', onPointerEnd);
      el.addEventListener('lostpointercapture', onPointerEnd);
      if (el.ownerDocument && el.ownerDocument.addEventListener) {
        el.ownerDocument.addEventListener('visibilitychange', onVisibility);
      }
      keyEl.addEventListener('keydown', onKeyDown);
      keyEl.addEventListener('keyup', onKeyUp);
      keyEl.addEventListener('blur', onBlur);
    },
    detach() {
      if (el) {
        el.removeEventListener('pointerdown', onPointerDown);
        el.removeEventListener('pointermove', onPointerMove);
        el.removeEventListener('pointerup', onPointerEnd);
        el.removeEventListener('pointercancel', onPointerEnd);
        el.removeEventListener('lostpointercapture', onPointerEnd);
        if (el.ownerDocument && el.ownerDocument.removeEventListener) {
          el.ownerDocument.removeEventListener('visibilitychange', onVisibility);
        }
        clearPointers();
      }
      if (keyEl) {
        keyEl.removeEventListener('keydown', onKeyDown);
        keyEl.removeEventListener('keyup', onKeyUp);
        keyEl.removeEventListener('blur', onBlur);
      }
      el = keyEl = null; held.clear(); pointers.clear(); lastMid = null;
    },
    get segmentLength() { return segLen; },
    get fov() { return o.fov; },
    get eyeHeight() { return o.eyeHeight; }
  };
  return api;
}

// Returns {east, north, heading, pitch, era} or null.
export function parseShareURL(href, hashKey = DEFAULTS.hashKey) {
  let u;
  try { u = new URL(href); } catch (_) { return null; }
  const raw = new URLSearchParams(u.hash.replace(/^#/, '')).get(hashKey);
  if (!raw) return null;
  const parts = raw.split(',');
  if (parts.length !== 5) return null;
  if (parts.slice(0, 4).some(p => !p.trim())) return null;
  const [east, north, heading, pitch] = parts.slice(0, 4).map(Number);
  const era = parts[4];
  if (![east, north, heading, pitch].every(Number.isFinite) || !ERAS.includes(era)) return null;
  return { east, north, heading, pitch, era };
}
