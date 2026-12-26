import { useEffect, useRef } from "react";
import { NavLink } from "react-router-dom";
import gsap from "gsap";

/* Full-screen menu. A circle of colour spreads from the hamburger button over
   the whole page (clip-path), then the links rise in one after another.

   Props
     id          id of the nav (the hamburger button points at it with aria-controls)
     open        boolean
     anchorRef   ref of the hamburger button (the circle starts from its centre)
     links       [{ to, label, end? }]   big links
     extraLinks  [{ to, label }]         small links under them
     onNavigate  called when any link is clicked (closes the menu)

   Colours: bg-sf-header / text-sf-on-header (orange + dark text in the light
   scheme, black + white text in the dark scheme). Change them on the root
   element below if you want a different menu colour. */

const ITEM = "data-menu-item";

function MenuOverlay({ id, open, anchorRef, links, extraLinks = [], onNavigate }) {
  const rootRef = useRef(null);
  const hasOpened = useRef(false);

  // Start hidden, and stop any running tween when the component unmounts
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    gsap.set(root, { visibility: "hidden" });
    return () => {
      gsap.killTweensOf([root, root.querySelectorAll(`[${ITEM}]`)]);
    };
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const anchor = anchorRef.current;
    if (!root || !anchor) return;
    if (!open && !hasOpened.current) return; // nothing to close on the first render
    hasOpened.current = true;

    const items = root.querySelectorAll(`[${ITEM}]`);
    gsap.killTweensOf([root, items]);

    // Reduced motion: show or hide at once, no movement
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(root, { visibility: open ? "visible" : "hidden", clipPath: "none" });
      gsap.set(items, { opacity: 1, y: 0 });
      return;
    }

    // The circle grows from the centre of the hamburger button
    const rect = anchor.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );
    const closed = `circle(0px at ${x}px ${y}px)`;
    const full = `circle(${radius}px at ${x}px ${y}px)`;

    if (open) {
      gsap.set(root, { visibility: "visible", clipPath: closed });
      gsap.set(items, { y: 40, opacity: 0 });
      gsap
        .timeline()
        .to(root, { clipPath: full, duration: 0.7, ease: "power3.inOut" })
        .to(items, { y: 0, opacity: 1, duration: 0.5, stagger: 0.07, ease: "power3.out" }, 0.3)
        .set(root, { clipPath: "none" }); // fully open: safe if the window is resized
    } else {
      gsap.set(root, { clipPath: full });
      gsap
        .timeline()
        .to(items, {
          y: 20,
          opacity: 0,
          duration: 0.2,
          stagger: { each: 0.03, from: "end" },
          ease: "power2.in",
        })
        .to(root, { clipPath: closed, duration: 0.5, ease: "power3.inOut" }, 0.1)
        .set(root, { visibility: "hidden" });
    }
  }, [open, anchorRef]);

  return (
    <nav
      ref={rootRef}
      id={id}
      aria-label="Site menu"
      inert={!open}
      className="fixed inset-0 z-40 overflow-y-auto bg-sf-header text-sf-on-header"
    >
      <div className="mx-auto flex min-h-full max-w-[1440px] flex-col justify-center gap-10 px-4 pt-24 pb-12 sm:px-8 sm:pt-32 lg:px-12">
        <ul className="flex flex-col gap-2 sm:gap-3">
          {links.map(({ to, label, end }) => (
            <li key={to} {...{ [ITEM]: "" }}>
              <NavLink
                to={to}
                end={end}
                onClick={onNavigate}
                className="group inline-flex items-center gap-4 rounded-full font-heading text-4xl font-extrabold tracking-tight underline-offset-8 transition-transform duration-200 ease-out hover:translate-x-2 hover:underline hover:decoration-4 focus-visible:underline focus-visible:decoration-4 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-current aria-[current=page]:underline aria-[current=page]:decoration-4 motion-reduce:transition-none motion-reduce:hover:translate-x-0 sm:text-6xl"
              >
                {label}
                <span
                  aria-hidden="true"
                  className="-translate-x-2 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 motion-reduce:transition-none"
                >
                  →
                </span>
              </NavLink>
            </li>
          ))}
        </ul>

        {extraLinks.length > 0 && (
          <ul className="flex flex-wrap gap-x-8 gap-y-3 border-t-2 border-current/30 pt-6" {...{ [ITEM]: "" }}>
            {extraLinks.map(({ to, label }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  onClick={onNavigate}
                  className="rounded-full text-base font-semibold underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-current aria-[current=page]:underline"
                >
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        )}
      </div>
    </nav>
  );
}

export default MenuOverlay;