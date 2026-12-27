"use client";

import { useCallback, useRef, useSyncExternalStore, type MouseEvent } from "react";

type Device = "phone" | "desktop";
const EVENT = "journey-device";
const ROOT = "[data-journey-device]";

/**
 * Phone / Desktop switch above a feature's journey, for website + app projects
 * whose website is the same product. Same look as the Selected work tabs.
 *
 * The choice lives on the case study's root (data-journey-device, rendered by
 * the server from the project's "Feature steps open on" setting), so every
 * journey on the page (and every toggle) switches together and the page opens
 * on the right device with no flash; CSS (.journey-both) shows the frames.
 */
export function JourneyDeviceToggle({ start }: { start: Device }) {
  const ref = useRef<HTMLDivElement>(null);
  const root = () => ref.current?.closest<HTMLElement>(ROOT) ?? null;

  const subscribe = useCallback((onChange: () => void) => {
    const el = ref.current?.closest<HTMLElement>(ROOT);
    el?.addEventListener(EVENT, onChange);
    return () => el?.removeEventListener(EVENT, onChange);
  }, []);
  const device = useSyncExternalStore(
    subscribe,
    () => {
      const value = ref.current?.closest<HTMLElement>(ROOT)?.dataset.journeyDevice;
      return value === "desktop" || value === "phone" ? value : start;
    },
    () => start,
  );

  const choose = (next: Device) => (e: MouseEvent) => {
    // In the admin's editor a click on a block opens its form: not for the toggle.
    e.stopPropagation();
    const el = root();
    if (!el) return;
    el.dataset.journeyDevice = next;
    el.dispatchEvent(new Event(EVENT));
  };

  return (
    <div
      ref={ref}
      role="group"
      aria-label="Show the screens on"
      // pointer-events-auto: still clickable inside the admin editor's (otherwise inert) page.
      className="pointer-events-auto relative mt-8 inline-grid auto-cols-fr grid-flow-col rounded-full border border-bbw-border bg-bbw-surface p-1.5"
    >
      <span
        aria-hidden
        className="tab-highlight absolute top-1.5 bottom-1.5 left-1.5 w-[calc((100%-12px)/2)] rounded-full bg-bbw-accent"
        style={{ transform: `translateX(${device === "desktop" ? 100 : 0}%)` }}
      />
      {(["phone", "desktop"] as const).map((d) => (
        <button
          key={d}
          type="button"
          aria-pressed={device === d}
          onClick={choose(d)}
          className={`relative min-h-11 rounded-full px-5 font-mono text-[12px] tracking-[0.08em] uppercase transition-colors duration-300 ease-soft ${
            device === d ? "font-bold text-white" : "font-medium text-bbw-muted hover:text-bbw-fg"
          }`}
        >
          {d === "phone" ? "Phone" : "Desktop"}
        </button>
      ))}
    </div>
  );
}
