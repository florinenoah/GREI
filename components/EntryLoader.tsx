"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import BrandLogo from "@/components/BrandLogo";

const logoBubbles = [
  [9, 47], [10, 34], [15, 25], [22, 23], [29, 27], [34, 36], [36, 47],
  [34, 57], [29, 66], [21, 70], [14, 67], [10, 59], [9, 48], [37, 47],
  [37, 61], [37, 75], [34, 85], [26, 90],
  [41, 67], [41, 54], [41, 43], [43, 30], [49, 24], [55, 24], [61, 29],
  [62, 38], [60, 48], [55, 54], [47, 55], [41, 55], [46, 60], [52, 66], [58, 70],
  [72, 24], [77, 28], [80, 36], [81, 47], [79, 57], [75, 66], [70, 70], [65, 68],
  [63, 59], [62, 48], [63, 38], [67, 28], [72, 47], [77, 47], [81, 47],
  [92, 31], [92, 43], [92, 55], [92, 67],
] as const;

type BubbleStyle = CSSProperties & {
  "--bubble-x": string;
  "--bubble-y": string;
  "--bubble-size": string;
  "--bubble-delay": string;
};

export default function EntryLoader({ onComplete }: { onComplete: () => void }) {
  const [leaving, setLeaving] = useState(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fadeDelay = reduceMotion ? 100 : 5400;
    const finishDelay = reduceMotion ? 500 : 6100;
    const fadeTimer = window.setTimeout(() => setLeaving(true), fadeDelay);
    const finishTimer = window.setTimeout(() => onCompleteRef.current(), finishDelay);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(finishTimer);
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <div
      className={leaving ? "grei-entry-loader is-leaving" : "grei-entry-loader"}
      role="status"
      aria-label="Chargement de votre espace GREI"
      aria-live="polite"
    >
      <div className="grei-entry-loader-stage" aria-hidden="true">
        <div className="grei-entry-loader-drop" />
        <div className="grei-entry-loader-ripple" />
        <div className="grei-entry-loader-bubbles">
          {logoBubbles.map(([x, y], index) => {
            const style: BubbleStyle = {
              "--bubble-x": `${x}%`,
              "--bubble-y": `${y}%`,
              "--bubble-size": `${4 + (index % 3)}px`,
              "--bubble-delay": `${index * 0.045}s`,
            };
            return <i className="grei-entry-loader-bubble" key={`${x}-${y}-${index}`} style={style} />;
          })}
        </div>
        <div className="grei-entry-loader-logo">
          <div className="grei-entry-loader-logo-bob">
            <BrandLogo className="grei-entry-loader-wordmark" />
          </div>
        </div>
      </div>
    </div>
  );
}
