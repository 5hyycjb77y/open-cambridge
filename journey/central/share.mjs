// OC216 share and reset helpers for journey/central. Dependency-free, testable without a DOM.

// Builds the link the Share button hands out: the split position only while comparing,
// then the controller's pose hash.
export function shareLink(href, {comparing, split, toShareURL}) {
  const link = new URL(href);
  if (comparing) link.searchParams.set('split', String(split));
  else link.searchParams.delete('split');
  return toShareURL(link.href);
}

// The address after Reset: drops the pose from the hash (other hash parameters stay),
// so reloading a reset view does not jump back to an old shared pose.
export function withoutPose(href, hashKey = 'oc') {
  const u = new URL(href);
  const params = new URLSearchParams(u.hash.replace(/^#/, ''));
  if (!params.has(hashKey)) return u.toString();
  params.delete(hashKey);
  const rest = params.toString();
  u.hash = rest;
  return rest ? u.toString() : u.toString().replace(/#$/, '');
}

// Hands the link to the system share sheet on touch devices, else copies it.
// Resolves to 'shared', 'cancelled', 'copied' or 'manual'. 'manual' means nothing could be
// done automatically, so the caller should show the link for the person to copy.
export async function deliverLink(url, {nav, coarse = false, title = globalThis.document?.title} = {}) {
  if (coarse && nav && typeof nav.share === 'function') {
    try {
      await nav.share({title, url});
      return 'shared';
    } catch (e) {
      if (e && e.name === 'AbortError') return 'cancelled'; // the person closed the sheet
      // Any other failure (not allowed, no share target) falls through to copying.
    }
  }
  if (nav && nav.clipboard && typeof nav.clipboard.writeText === 'function') {
    try { await nav.clipboard.writeText(url); return 'copied'; } catch (_) {}
  }
  return 'manual';
}

// Words for the polite status region after each outcome.
export const MESSAGES = Object.freeze({
  shared: 'Link shared',
  cancelled: '',
  copied: 'Link copied',
  manual: 'Copy the link from the dialog',
  reset: 'View reset to the starting position'
});

// Writes a message into a live region so screen readers announce it once. Clearing first
// makes a repeat of the same message announce again.
export function announce(region, text, schedule = (f) => setTimeout(f, 50)) {
  if (!region) return;
  region.textContent = '';
  if (text) schedule(() => { region.textContent = text; });
}
