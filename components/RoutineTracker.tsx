"use client";

import { useEffect, useMemo, useState } from "react";
import { useStore } from "@/components/StoreProvider";

type RoutinePeriod = "morning" | "evening";
type RoutineDay = Record<RoutinePeriod, Record<string, boolean>>;

type RoutineData = {
  days: Record<string, RoutineDay>;
  reminderEnabled: boolean;
  morningTime: string;
  eveningTime: string;
  lastNotified: Record<string, string>;
};

const routineSteps: Record<RoutinePeriod, { id: string; label: string }[]> = {
  morning: [
    { id: "cleanse", label: "Nettoyer le visage" },
    { id: "targeted-care", label: "Appliquer son soin ciblé" },
    { id: "moisturize", label: "Hydrater la peau" },
    { id: "sun-protection", label: "Appliquer la protection solaire" },
  ],
  evening: [
    { id: "cleanse", label: "Nettoyer le visage" },
    { id: "targeted-care", label: "Appliquer son soin ciblé" },
    { id: "moisturize", label: "Hydrater la peau" },
  ],
};

function createEmptyData(): RoutineData {
  return {
    days: {},
    reminderEnabled: false,
    morningTime: "08:00",
    eveningTime: "20:00",
    lastNotified: {},
  };
}

function localDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function hasCompletedStep(day: RoutineDay | undefined) {
  return Boolean(day && [...Object.values(day.morning), ...Object.values(day.evening)].some(Boolean));
}

function completedStepCount(day: RoutineDay | undefined) {
  return day
    ? [...Object.values(day.morning), ...Object.values(day.evening)].filter(Boolean).length
    : 0;
}

function isRoutineDay(value: unknown): value is RoutineDay {
  if (typeof value !== "object" || value === null) return false;
  const day = value as Record<string, unknown>;
  return (["morning", "evening"] as const).every((period) => {
    const steps = day[period];
    return (
      typeof steps === "object" &&
      steps !== null &&
      Object.values(steps).every((completed) => typeof completed === "boolean")
    );
  });
}

function isRoutineData(value: unknown): value is RoutineData {
  if (typeof value !== "object" || value === null) return false;
  const routine = value as Record<string, unknown>;
  return (
    typeof routine.days === "object" &&
    routine.days !== null &&
    Object.values(routine.days).every(isRoutineDay) &&
    typeof routine.reminderEnabled === "boolean" &&
    typeof routine.morningTime === "string" &&
    /^\d{2}:\d{2}$/.test(routine.morningTime) &&
    typeof routine.eveningTime === "string" &&
    /^\d{2}:\d{2}$/.test(routine.eveningTime) &&
    typeof routine.lastNotified === "object" &&
    routine.lastNotified !== null &&
    Object.values(routine.lastNotified).every((date) => typeof date === "string")
  );
}

export default function RoutineTracker() {
  const { hydrated, activeAccount } = useStore();
  const [data, setData] = useState<RoutineData>(createEmptyData);
  const [loaded, setLoaded] = useState(false);
  const [notice, setNotice] = useState("");
  const today = localDateKey(new Date());
  const [calendarDate, setCalendarDate] = useState(() => new Date());
  const storageKey = `grei-routine-v1:${activeAccount?.email.toLocaleLowerCase("fr-FR") ?? ""}`;

  useEffect(() => {
    if (!hydrated || !activeAccount) return;
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (!isRoutineData(parsed)) throw new Error("Format de routine invalide.");
        setData(parsed);
      } else {
        setData(createEmptyData());
      }
    } catch {
      setData(createEmptyData());
      setNotice("Les données locales de la routine n’ont pas pu être lues.");
    } finally {
      setLoaded(true);
    }
  }, [activeAccount, hydrated, storageKey]);

  useEffect(() => {
    if (!loaded || !activeAccount) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(data));
    } catch {
      setNotice("La sauvegarde locale est indisponible sur cet appareil.");
    }
  }, [activeAccount, data, loaded, storageKey]);

  useEffect(() => {
    if (!loaded || !activeAccount || !data.reminderEnabled || typeof Notification === "undefined") return;
    if (Notification.permission !== "granted") return;

    function checkReminder() {
      const now = new Date();
      const minutesNow = now.getHours() * 60 + now.getMinutes();
      const morningMinutes = Number(data.morningTime.slice(0, 2)) * 60 + Number(data.morningTime.slice(3, 5));
      const eveningMinutes = Number(data.eveningTime.slice(0, 2)) * 60 + Number(data.eveningTime.slice(3, 5));
      const date = localDateKey(now);
      const period: RoutinePeriod | null =
        minutesNow >= morningMinutes && minutesNow < eveningMinutes
          ? "morning"
          : minutesNow >= eveningMinutes
            ? "evening"
            : null;

      if (!period || data.lastNotified[period] === date) return;
      try {
        new Notification("Petit rappel GREI", {
          body: period === "morning" ? "Votre routine du matin vous attend, à votre rythme." : "Un petit moment pour votre routine du soir ?",
        });
      } catch {
        setNotice("Le navigateur n’a pas pu afficher le rappel demandé.");
        return;
      }
      setData((current) => ({
        ...current,
        lastNotified: { ...current.lastNotified, [period]: date },
      }));
    }

    checkReminder();
    const timer = window.setInterval(checkReminder, 60_000);
    return () => window.clearInterval(timer);
  }, [activeAccount, data.eveningTime, data.lastNotified, data.morningTime, data.reminderEnabled, loaded]);

  const todayData = data.days[today];
  const completeToday = completedStepCount(todayData);
  const totalSteps = routineSteps.morning.length + routineSteps.evening.length;
  const progress = Math.round((completeToday / totalSteps) * 100);
  const activeStreak = useMemo(() => {
    let cursor = new Date(`${today}T12:00:00`);
    if (!hasCompletedStep(data.days[today])) cursor.setDate(cursor.getDate() - 1);
    let days = 0;
    while (days < 366 && hasCompletedStep(data.days[localDateKey(cursor)])) {
      days += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return days;
  }, [data.days, today]);

  const calendarYear = calendarDate.getFullYear();
  const calendarMonth = calendarDate.getMonth();
  const monthStartOffset = (new Date(calendarYear, calendarMonth, 1).getDay() + 6) % 7;
  const calendarCellCount = Math.ceil((monthStartOffset + new Date(calendarYear, calendarMonth + 1, 0).getDate()) / 7) * 7;
  const calendarDays = Array.from({ length: calendarCellCount }, (_, index) => {
    const date = new Date(calendarYear, calendarMonth, index - monthStartOffset + 1, 12);
    const key = localDateKey(date);
    return {
      key,
      day: date.getDate(),
      inMonth: date.getMonth() === calendarMonth,
      completed: hasCompletedStep(data.days[key]),
      isToday: key === today,
    };
  });

  const history = Object.entries(data.days)
    .filter(([date]) => date <= today)
    .sort(([dateA], [dateB]) => dateB.localeCompare(dateA))
    .slice(0, 14);

  function toggleStep(period: RoutinePeriod, stepId: string) {
    setData((current) => {
      const day = current.days[today] ?? { morning: {}, evening: {} };
      const updatedDay: RoutineDay = {
        ...day,
        [period]: { ...day[period], [stepId]: !day[period][stepId] },
      };
      const days = { ...current.days };
      if (hasCompletedStep(updatedDay)) days[today] = updatedDay;
      else delete days[today];
      return {
        ...current,
        days,
      };
    });
  }

  async function enableReminders() {
    if (typeof Notification === "undefined") {
      setNotice("Les notifications ne sont pas prises en charge par ce navigateur.");
      return;
    }
    try {
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        setData((current) => ({ ...current, reminderEnabled: true }));
        setNotice("Rappels activés pour les heures choisies, tant que ce site reste ouvert.");
      } else {
        setNotice("Les notifications ne sont pas autorisées. Vous pouvez les activer dans les réglages du navigateur.");
      }
    } catch {
      setNotice("Les rappels n’ont pas pu être activés dans ce navigateur.");
    }
  }

  function updateReminderTime(period: RoutinePeriod, value: string) {
    const updatedMinutes = Number(value.slice(0, 2)) * 60 + Number(value.slice(3, 5));
    const otherTime = period === "morning" ? data.eveningTime : data.morningTime;
    const otherMinutes = Number(otherTime.slice(0, 2)) * 60 + Number(otherTime.slice(3, 5));
    if ((period === "morning" && updatedMinutes >= otherMinutes) || (period === "evening" && updatedMinutes <= otherMinutes)) {
      setNotice("Choisissez une heure du matin antérieure à celle du soir.");
      return;
    }
    setData((current) => ({
      ...current,
      [period === "morning" ? "morningTime" : "eveningTime"]: value,
    }));
    setNotice("");
  }

  if (!hydrated || !activeAccount || !loaded) {
    return <p className="routine-loading">Chargement de votre suivi local...</p>;
  }

  return (
    <div className="routine-tracker">
      <div className="routine-tracker-heading">
        <div>
          <span className="section-eyebrow">Mon suivi</span>
          <h2>Ma routine, à mon rythme.</h2>
          <p>Chaque geste compte. Si vous avez manqué un jour, reprenez simplement quand vous le souhaitez.</p>
        </div>
        <div className="routine-progress-card">
          <strong>{progress}%</strong>
          <span>{completeToday} geste{completeToday > 1 ? "s" : ""} coché{completeToday > 1 ? "s" : ""} aujourd’hui</span>
          <div className="routine-progress-track" aria-label={`Progression du jour : ${progress}%`}>
            <span style={{ width: `${progress}%` }} />
          </div>
          <b aria-label={`${activeStreak} jours consécutifs`}>🔥 {activeStreak} jour{activeStreak > 1 ? "s" : ""} de suite</b>
        </div>
      </div>

      <div className="routine-checklist-grid">
        {(["morning", "evening"] as const).map((period) => (
          <section className="routine-checklist-card" key={period}>
            <h3>{period === "morning" ? "Routine du matin" : "Routine du soir"}</h3>
            <p>{period === "morning" ? "Une base simple pour commencer la journée." : "Des gestes doux pour terminer la journée."}</p>
            <div className="routine-steps">
              {routineSteps[period].map((step) => (
                <label className="routine-step" key={step.id}>
                  <input
                    type="checkbox"
                    checked={Boolean(todayData?.[period][step.id])}
                    onChange={() => toggleStep(period, step.id)}
                  />
                  <span>{step.label}</span>
                </label>
              ))}
            </div>
          </section>
        ))}
      </div>

      <section className="routine-history-card">
        <div className="routine-section-heading">
          <div>
            <h3>Mon calendrier</h3>
            <p>Un aperçu mensuel de vos gestes, sans objectif à rattraper.</p>
          </div>
            <div className="routine-calendar">
              <div className="routine-calendar-controls">
                <button
                  type="button"
                  aria-label="Mois précédent"
                  onClick={() => setCalendarDate((current) => new Date(current.getFullYear(), current.getMonth() - 1, 1))}
                >
                  ←
                </button>
                <strong>{calendarDate.toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}</strong>
                <button
                  type="button"
                  aria-label="Mois suivant"
                  onClick={() => setCalendarDate((current) => new Date(current.getFullYear(), current.getMonth() + 1, 1))}
                >
                  →
                </button>
              </div>
              <div className="routine-month-grid" aria-label="Calendrier de suivi">
                {["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"].map((day) => (
                  <span className="routine-calendar-weekday" key={day}>{day}</span>
                ))}
                {calendarDays.map((day) => (
                  <span
                    className={[
                      "routine-calendar-day",
                      day.inMonth ? "" : "outside-month",
                      day.completed ? "complete" : "",
                      day.isToday ? "today" : "",
                    ].filter(Boolean).join(" ")}
                    key={day.key}
                    aria-label={`${new Date(`${day.key}T12:00:00`).toLocaleDateString("fr-FR")}${day.completed ? ", au moins un geste coché" : ""}`}
                  >
                    {day.day}
                  </span>
                ))}
              </div>
          </div>
        </div>

        <h4>Historique récent</h4>
        {history.length ? (
          <ul className="routine-history-list">
            {history.map(([date, day]) => (
              <li key={date}>
                <span>{new Date(`${date}T12:00:00`).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}</span>
                <strong>{completedStepCount(day)} geste{completedStepCount(day) > 1 ? "s" : ""}</strong>
              </li>
            ))}
          </ul>
        ) : (
          <p className="routine-empty-history">Votre suivi commencera dès que vous cocherez un premier geste.</p>
        )}
      </section>

      <section className="routine-reminder-card">
        <div>
          <h3>Mes rappels</h3>
          <p>Les rappels fonctionnent sur cet appareil lorsque le site est ouvert. Ils ne sont pas envoyés quand le navigateur est fermé.</p>
        </div>
        <div className="routine-reminder-controls">
          <label>
            <span>Matin</span>
            <input type="time" value={data.morningTime} onChange={(event) => updateReminderTime("morning", event.target.value)} />
          </label>
          <label>
            <span>Soir</span>
            <input type="time" value={data.eveningTime} onChange={(event) => updateReminderTime("evening", event.target.value)} />
          </label>
          {data.reminderEnabled ? (
            <button type="button" className="btn-outline" onClick={() => setData((current) => ({ ...current, reminderEnabled: false }))}>
              Désactiver les rappels
            </button>
          ) : (
            <button type="button" className="btn-primary" onClick={() => void enableReminders()}>
              Activer les rappels
            </button>
          )}
        </div>
      </section>

      <p className="routine-local-note">
        Votre suivi est enregistré uniquement dans le navigateur de cet appareil. Il n’est pas synchronisé avec d’autres appareils.
      </p>
      {notice && <p className="routine-notice" role="status">{notice}</p>}
    </div>
  );
}
