"use client";

import { useEffect, useRef, useState } from "react";
import BrandLogo from "@/components/BrandLogo";
import Link from "next/link";
import { useStore } from "@/components/StoreProvider";

const rewards = [
  { label: "-5 %", wheelLabel: "-5 %", description: "sur une prochaine commande" },
  { label: "-10 %", wheelLabel: "-10 %", description: "sur une prochaine commande" },
  { label: "Livraison offerte", wheelLabel: "Livraison\nofferte", description: "sur une prochaine commande" },
  { label: "Petit cadeau", wheelLabel: "Petit\ncadeau", description: "avec une prochaine commande" },
];

const storageKey = "grei-wheel-of-beauty";
const weekInMilliseconds = 7 * 24 * 60 * 60 * 1000;

function wheelAngle(index: number) {
  return 360 * 6 + (360 - (index * 90 + 45)) % 360;
}

export default function BeautyWheel() {
  const { activeAccount, hydrated } = useStore();
  const [ready, setReady] = useState(false);
  const [rotating, setRotating] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [wonPrize, setWonPrize] = useState<number | null>(null);
  const [storageError, setStorageError] = useState(false);
  const spinTimeout = useRef<number | null>(null);

  useEffect(() => {
    if (!hydrated || !activeAccount) return;
    try {
      const savedSpin = window.localStorage.getItem(storageKey);
      if (savedSpin) {
        const [timestampValue, prizeValue] = savedSpin.split(":");
        const timestamp = Number(timestampValue);
        const prizeIndex = Number(prizeValue);
        if (
          Number.isFinite(timestamp) &&
          Date.now() - timestamp < weekInMilliseconds &&
          Number.isInteger(prizeIndex) &&
          prizeIndex >= 0 &&
          prizeIndex < rewards.length
        ) {
          setWonPrize(prizeIndex);
          setRotation(wheelAngle(prizeIndex));
        }
      }
    } catch {
      setStorageError(true);
    } finally {
      setReady(true);
    }

    return () => {
      if (spinTimeout.current !== null) {
        window.clearTimeout(spinTimeout.current);
      }
    };
  }, [activeAccount, hydrated]);

  if (!hydrated) return null;

  if (hydrated && !activeAccount) {
    return (
      <section className="beauty-wheel-section" aria-labelledby="beauty-wheel-heading">
        <div className="section-container beauty-wheel-layout">
          <div className="beauty-wheel-copy">
            <span className="section-eyebrow">Le petit jeu GREI</span>
            <h2 id="beauty-wheel-heading">Wheel of Beauty</h2>
            <p>
              La roue est réservée aux membres inscrits. Créez votre espace GREI ou connectez-vous pour tenter votre chance.
            </p>
            <Link href="/compte" className="btn-primary">
              Créer mon compte ou me connecter
            </Link>
          </div>
        </div>
      </section>
    );
  }

  function spinWheel() {
    if (!ready || rotating || wonPrize !== null || storageError) return;

    const prizeIndex = Math.floor(Math.random() * rewards.length);
    try {
      window.localStorage.setItem(storageKey, `${Date.now()}:${prizeIndex}`);
    } catch {
      setStorageError(true);
      return;
    }

    setRotation(wheelAngle(prizeIndex));
    setRotating(true);
    const spinDuration = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 50
      : 4200;
    spinTimeout.current = window.setTimeout(() => {
      setWonPrize(prizeIndex);
      setRotating(false);
      spinTimeout.current = null;
    }, spinDuration);
  }

  const buttonLabel = rotating
    ? "La roue tourne…"
    : !ready
      ? "Chargement…"
      : wonPrize !== null
        ? "Revenez dans 7 jours"
        : "Tourner la roue";

  return (
    <section className="beauty-wheel-section" aria-labelledby="beauty-wheel-heading">
      <div className="section-container beauty-wheel-layout">
        <div className="beauty-wheel-visual">
          <div className="beauty-wheel-board">
            <span className="beauty-wheel-pointer" aria-hidden="true" />
            <div
              className={rotating ? "beauty-wheel rotating" : "beauty-wheel"}
              aria-hidden="true"
              style={{
                transform: `rotate(${rotation}deg)`,
                transition: rotating ? "transform 4.2s cubic-bezier(0.12, 0.72, 0.12, 1)" : "none",
              }}
            >
              {rewards.map((reward) => (
                <span key={reward.label} style={{ transform: `rotate(${-rotation}deg)` }}>
                  {reward.wheelLabel}
                </span>
              ))}
            </div>
            <span className="beauty-wheel-center" aria-hidden="true">
              <BrandLogo className="beauty-wheel-logo" />
            </span>
          </div>
          <button
            type="button"
            className="btn-primary beauty-wheel-button"
            onClick={spinWheel}
            disabled={!ready || rotating || wonPrize !== null || storageError}
          >
            {buttonLabel}
          </button>
        </div>

        <div className="beauty-wheel-copy">
          <span className="section-eyebrow">Le petit jeu GREI</span>
          <h2 id="beauty-wheel-heading">Wheel of Beauty</h2>
          <p>
            Une fois tous les sept jours, tourne la roue pour tenter de gagner un avantage pour ta prochaine commande.
            Les quatre lots ont la même chance de tomber.
          </p>
          <ul className="beauty-wheel-prizes">
            {rewards.map((reward) => (
              <li key={reward.label}>
                <strong>{reward.label}</strong>
                <span>{reward.description}</span>
              </li>
            ))}
          </ul>
          <p className="beauty-wheel-status" role="status" aria-live="polite">
            {storageError
              ? "Le jeu n’est pas disponible : le stockage de ce navigateur est bloqué."
              : rotating
                ? "Bonne chance ! La roue est en train de tourner."
                : wonPrize !== null
                  ? `Bravo ! Tu as gagné ${rewards[wonPrize].label}. Présente ce résultat à l’équipe GREI pour le faire valider avant ta commande.`
                  : "Une partie tous les 7 jours sur cet appareil. Chaque lot a 25 % de chances d’être remporté."}
          </p>
        </div>
      </div>
    </section>
  );
}
