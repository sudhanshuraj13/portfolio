"use client";

import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";

export function OverviewLinks({ children }: { children: ReactNode }) {
  const cleanup = useRef<() => void>(() => {});
  useEffect(() => () => cleanup.current(), []);

  function navigate(event: MouseEvent<HTMLUListElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element).closest("a");
    if (!link?.hash) return;
    const section = document.getElementById(link.hash.slice(1));
    if (!section) return;

    cleanup.current();
    // Keep native fragment navigation, including focus and browser history.
    const root = document.documentElement;
    root.classList.add("overview-scroll");
    let timer: number;
    function onScroll() {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        stopScrolling();
        const heading = section?.querySelector("h2")?.getBoundingClientRect();
        if (!heading || heading.top < 0 || heading.bottom > window.innerHeight) return;
        section?.classList.add("overview-arrival");
        timer = window.setTimeout(() => section?.classList.remove("overview-arrival"), 1600);
      }, 100);
    }
    function stopScrolling() {
      root.classList.remove("overview-scroll");
      window.removeEventListener("scroll", onScroll);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    cleanup.current = () => {
      stopScrolling();
      window.clearTimeout(timer);
      section.classList.remove("overview-arrival");
    };
  }

  return <ul className="wrap achievements" aria-label="Career and education highlights" onClick={navigate}>
    {children}
  </ul>;
}
