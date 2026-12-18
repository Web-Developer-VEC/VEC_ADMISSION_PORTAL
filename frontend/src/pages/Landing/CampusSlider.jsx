import { useEffect, useState } from "react";
import styles from "./CampusSlider.module.css";

/*
  Focus slider: one big rounded card in the centre, narrow slivers of the
  previous / next photo on the sides. Moves to the next photo automatically.

  Props
    images    : array of image URLs (import them in the parent)
    altPrefix : text used for the alt of each image
    interval  : ms between slides (default 2600)
*/
function getPosition(index, active, count) {
  const d = (index - active + count) % count;
  if (d === 0) return "center";
  if (d === 1) return "next";
  if (d === count - 1) return "prev";
  return d <= count / 2 ? "farnext" : "farprev";
}

function CampusSlider({ images = [], altPrefix = "Campus view", interval = 2600 }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = images.length;

  useEffect(() => {
    if (count < 2 || paused) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const id = setInterval(() => setActive((a) => (a + 1) % count), interval);
    return () => clearInterval(id);
  }, [count, paused, interval]);

  if (count === 0) return null;

  const onKeyDown = (e) => {
    if (e.key === "ArrowRight") setActive((a) => (a + 1) % count);
    if (e.key === "ArrowLeft") setActive((a) => (a - 1 + count) % count);
  };

  return (
    <div
      className={styles.stage}
      role="group"
      aria-roledescription="carousel"
      aria-label="Campus photos"
      tabIndex={0}
      onKeyDown={onKeyDown}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {images.map((src, i) => {
        const pos = getPosition(i, active, count);
        const clickable = pos === "next" || pos === "prev";

        return (
          <div
            key={i}
            className={styles.card}
            data-pos={pos}
            aria-hidden={pos !== "center"}
            onClick={clickable ? () => setActive(i) : undefined}
          >
            <img
              className={styles.cardImg}
              src={src}
              alt={`${altPrefix} ${i + 1}`}
              draggable={false}
              decoding="async"
            />
          </div>
        );
      })}
    </div>
  );
}

export default CampusSlider;