/**
 * Tiny event bus so any part of the marketing site (header, footer, cards) can
 * open the demo modal or jump to a specific tab in a homepage section.
 */

const PENDING_KEY = "wa:pending-tab";

export function openDemo(source = "landing") {
  window.dispatchEvent(new CustomEvent("wa:open-demo", { detail: { source } }));
}

/**
 * Scroll to a homepage section and optionally select one of its tabs.
 * From another page, navigates to the homepage and hands the tab over via sessionStorage.
 * @param {{ section: string, tab?: string }} target - section id, plus tab key for "modules" / "solutions"
 */
export function goTo(target) {
  const el = document.getElementById(target.section);
  if (!el) {
    try {
      if (target.tab) sessionStorage.setItem(PENDING_KEY, JSON.stringify(target));
    } catch {}
    window.location.assign(`/#${target.section}`);
    return;
  }
  if (target.tab) {
    window.dispatchEvent(new CustomEvent(`wa:select-${target.section}`, { detail: target.tab }));
  }
  el.scrollIntoView({ behavior: "smooth", block: "start" });
}

/** Returns (and clears) a tab requested from another page for this section, if any. */
export function takePendingTab(section) {
  try {
    const raw = sessionStorage.getItem(PENDING_KEY);
    if (!raw) return null;
    const target = JSON.parse(raw);
    if (target.section !== section) return null;
    sessionStorage.removeItem(PENDING_KEY);
    return target.tab;
  } catch {
    return null;
  }
}
