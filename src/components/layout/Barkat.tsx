"use client";
/** Shopping events Barkat Uncle (BarkatBuddy) listens to. */

export const ADDED_EVENT = "ph:added";
export type Point = { x: number; y: number };
export type AddedDetail = { image?: string; name?: string; from?: Point };

/** Fire from anywhere when something goes into the basket. Uses the clicked button's position as the pick-up point. */
export function announceAdded(detail: AddedDetail) {
  if (typeof window === "undefined") return;
  let from = detail.from;
  if (!from) {
    const el = document.activeElement as HTMLElement | null;
    const r = el && el !== document.body ? el.getBoundingClientRect() : null;
    if (r && r.width && r.bottom > 0 && r.top < window.innerHeight) from = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  window.dispatchEvent(new CustomEvent<AddedDetail>(ADDED_EVENT, { detail: { ...detail, from } }));
}

/** A page moment Barkat Chacha may speak about (e.g. the product reveal). He decides whether it is fresh enough to say. */
export const MOMENT_EVENT = "ph:barkat-moment";
export function barkatMoment(key: "nature" | "surprise" | "wisdom" | "advice") {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(MOMENT_EVENT, { detail: key }));
}
