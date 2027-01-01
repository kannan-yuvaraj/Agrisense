"use client";

import { useEffect, useState } from "react";
import type { Farm } from "../app/dashboard/components/types";
import { PLACES } from "./weather";

const KEY = "agrisense_farm";

export const emptyFarm: Farm = {
  profile: { farmerName: "", landSize: "", cropType: "", soilType: "", irrigation: "" },
  lands: [], activities: [], reminders: [], place: PLACES[0],
};

const dayFromNow = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d;
};
export const isoDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const sampleFarm = (): Farm => ({
  profile: { farmerName: "Sample farmer", landSize: "2.5", cropType: "Paddy and banana", soilType: "Clay loam", irrigation: "Canal" },
  lands: [
    { id: "river", name: "River field", location: "By the canal", sizeValue: 1.5, sizeUnit: "acre", crop: "Paddy", cells: Array.from({ length: 70 }, (_, i) => `${Math.floor(i / 10)}-${i % 10}`), createdAt: 1 },
    { id: "home", name: "Home plot", location: "Behind the house", sizeValue: 100, sizeUnit: "cent", crop: "Banana", cells: Array.from({ length: 25 }, (_, i) => `${2 + Math.floor(i / 5)}-${2 + (i % 5)}`), createdAt: 2 },
  ],
  activities: [
    { id: "a2", type: "Irrigation", notes: "Opened the canal gate for an hour", ts: dayFromNow(-2).getTime() },
    { id: "a1", type: "Sowing", notes: "Paddy in River field", ts: dayFromNow(-20).getTime() },
  ],
  reminders: [{ id: "r1", text: "Check the banana leaves for spots", day: isoDay(dayFromNow(1)) }],
  place: PLACES[0],
});

export function readFarm(): Farm | null {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null");
    return saved && { ...emptyFarm, ...saved };
  } catch {
    return null;
  }
}

export function writeFarm(farm: Farm) {
  try {
    localStorage.setItem(KEY, JSON.stringify(farm));
  } catch {
    alert("This couldn't be saved: the browser's storage is full or switched off. Photos take the most room.");
  }
}

export const clearFarm = () => localStorage.removeItem(KEY);

/** The farm, kept in this browser. Null until it has been read. */
export function useFarm(): [Farm | null, (change: Partial<Farm>) => void] {
  const [farm, setFarm] = useState<Farm | null>(null);
  useEffect(() => setFarm(readFarm() || emptyFarm), []);
  const update = (change: Partial<Farm>) => {
    if (!farm) return;
    const next = { ...farm, ...change };
    setFarm(next);
    writeFarm(next);
  };
  return [farm, update];
}
