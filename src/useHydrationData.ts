import { onValue, ref } from "firebase/database";
import { useEffect, useMemo, useState } from "react";
import { db, firebaseDisabledReason } from "./firebase";

export type Reading = {
  hydrationIndex: number;
  timestamp: number;
  contact: boolean;
  label: string;
};

const fallbackData: Reading[] = [
  { hydrationIndex: 34, timestamp: Date.now() - 1000 * 60 * 60 * 5, contact: true, label: "08:00" },
  { hydrationIndex: 39, timestamp: Date.now() - 1000 * 60 * 60 * 4, contact: true, label: "09:00" },
  { hydrationIndex: 46, timestamp: Date.now() - 1000 * 60 * 60 * 3, contact: true, label: "10:00" },
  { hydrationIndex: 52, timestamp: Date.now() - 1000 * 60 * 60 * 2, contact: true, label: "11:00" },
  { hydrationIndex: 58, timestamp: Date.now() - 1000 * 60 * 60, contact: true, label: "12:00" },
];

export function useHydrationData() {
  const [readings, setReadings] = useState<Reading[]>(fallbackData);
  const [isLive, setIsLive] = useState(false);
  const [lastSyncAt, setLastSyncAt] = useState<number | null>(null);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    const database = db;
    if (!database) {
      setError(firebaseDisabledReason || "Firebase is not configured.");
      return;
    }
    let unsub: (() => void) | null = null;
    let cancelled = false;

    const start = async () => {
      if (cancelled) return;

      const hydrationRef = ref(database, "hydrationReadings");
      unsub = onValue(
        hydrationRef,
        (snapshot) => {
          const raw = snapshot.val();
          setIsLive(true);
          setLastSyncAt(Date.now());
          setError("");
          if (!raw) return;

          const rows = Object.values(raw as Record<string, Omit<Reading, "label">>)
            .map((item) => ({
              ...item,
              label: new Date(item.timestamp).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              }),
            }))
            .sort((a, b) => a.timestamp - b.timestamp)
            .slice(-20);

          if (rows.length > 0) setReadings(rows);
        },
        (err) => {
          setIsLive(false);
          setError(err.message);
        },
      );
    };

    void start();

    return () => {
      cancelled = true;
      if (unsub) unsub();
    };
  }, []);

  const latest = readings[readings.length - 1];
  const previous = readings[Math.max(readings.length - 2, 0)];

  return useMemo(() => {
    const morning = readings.filter((r) => new Date(r.timestamp).getHours() < 12);
    const evening = readings.filter((r) => new Date(r.timestamp).getHours() >= 12);
    const avg = (arr: Reading[]) =>
      arr.length ? Math.round(arr.reduce((sum, r) => sum + r.hydrationIndex, 0) / arr.length) : 0;

    return {
      source: isLive ? "firebase" : "fallback",
      isLive,
      error,
      lastSyncAt,
      latest,
      previous,
      chartData: readings,
      trendDelta: latest.hydrationIndex - previous.hydrationIndex,
      weeklyAverage: avg(readings),
      morningEvening: {
        morning: avg(morning),
        evening: avg(evening),
      },
    };
  }, [error, isLive, lastSyncAt, latest, previous, readings]);
}
