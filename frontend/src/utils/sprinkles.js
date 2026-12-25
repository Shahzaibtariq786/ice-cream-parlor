/* Party-popper sprinkle burst.

   Usage:
     import { burstSprinkles } from "../../utils/sprinkles";
     <a className="btn" onClick={(e) => burstSprinkles(e.currentTarget)}>...</a>

   The <Button> component already calls this when you pass the `sprinkles` prop.

   - Uses the Web Animations API, so it adds no library weight.
   - Colours come from the --sprinkle-1 ... --sprinkle-6 CSS variables (index.css).
   - Does nothing when the user prefers reduced motion.
   - Every piece removes itself when its animation ends. */

const COUNT = 22;
const MAX_ACTIVE = 80; // safety cap if someone clicks very fast
let active = 0;

const FALLBACK_COLORS = ["#ED756C", "#FFE066", "#849532", "#FB6C00", "#FFFFFF", "#C1CE9C"];

const rand = (min, max) => min + Math.random() * (max - min);

function readPalette() {
  const styles = getComputedStyle(document.documentElement);
  const colors = [1, 2, 3, 4, 5, 6]
    .map((i) => styles.getPropertyValue(`--sprinkle-${i}`).trim())
    .filter(Boolean);
  return colors.length ? colors : FALLBACK_COLORS;
}

export function burstSprinkles(target, { count = COUNT } = {}) {
  if (typeof window === "undefined" || !target?.getBoundingClientRect) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (active > MAX_ACTIVE) return;

  const rect = target.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const colors = readPalette();
  const fragment = document.createDocumentFragment();
  const pieces = [];

  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
    const isDot = Math.random() < 0.25;
    const width = isDot ? 7 : 5;
    const height = isDot ? 7 : rand(12, 17);

    // Start on the button's edge so the sprinkles fly out of it, not over it.
    const startX = cx + Math.cos(angle) * (rect.width / 2) * 0.9 - width / 2;
    const startY = cy + Math.sin(angle) * (rect.height / 2) * 0.9 - height / 2;

    const distance = rand(70, 150);
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance - rand(10, 40); // small upward pop
    const fall = rand(50, 110); // gravity
    const spin = rand(-360, 360);

    const piece = document.createElement("span");
    piece.setAttribute("aria-hidden", "true");
    Object.assign(piece.style, {
      position: "fixed",
      left: "0",
      top: "0",
      width: `${width}px`,
      height: `${height}px`,
      borderRadius: "999px",
      background: colors[i % colors.length],
      border: "1.5px solid var(--color-edge)",
      boxSizing: "border-box",
      pointerEvents: "none",
      zIndex: "9999",
      willChange: "transform, opacity",
      transform: `translate(${startX}px, ${startY}px)`,
    });

    fragment.appendChild(piece);
    pieces.push({ piece, startX, startY, dx, dy, fall, spin });
  }

  document.body.appendChild(fragment);
  active += count;

  pieces.forEach(({ piece, startX, startY, dx, dy, fall, spin }) => {
    const animation = piece.animate(
      [
        {
          transform: `translate(${startX}px, ${startY}px) rotate(0deg) scale(0.4)`,
          opacity: 1,
          easing: "cubic-bezier(0.1, 0.7, 0.3, 1)",
        },
        {
          transform: `translate(${startX + dx}px, ${startY + dy}px) rotate(${spin / 2}deg) scale(1)`,
          opacity: 1,
          offset: 0.55,
          easing: "cubic-bezier(0.5, 0, 0.9, 0.6)",
        },
        {
          transform: `translate(${startX + dx * 1.15}px, ${startY + dy + fall}px) rotate(${spin}deg) scale(0.9)`,
          opacity: 0,
        },
      ],
      { duration: rand(750, 1100), fill: "forwards" },
    );

    const cleanup = () => {
      piece.remove();
      active -= 1;
    };
    animation.onfinish = cleanup;
    animation.oncancel = cleanup;
  });
}