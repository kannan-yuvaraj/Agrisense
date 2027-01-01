"use client";

import { useState } from "react";
import { PLACES, tipsFor, type Weather } from "@/lib/weather";
import { isoDay } from "@/lib/farm";
import type { Farm } from "./types";

type Props = { farm: Farm; update: (change: Partial<Farm>) => void; weather: Weather | null; weatherFailed: boolean };

export default function RightPanels({ farm, update, weather, weatherFailed }: Props) {
  const [placeNote, setPlaceNote] = useState("");
  const listed = PLACES.some((p) => p.name === farm.place.name);

  function useMyPlace() {
    setPlaceNote("Finding you…");
    navigator.geolocation?.getCurrentPosition(
      ({ coords }) => {
        // Two decimals is about a kilometre: enough for weather, without pinpointing a house.
        update({ place: { name: "My place", lat: Number(coords.latitude.toFixed(2)), lon: Number(coords.longitude.toFixed(2)) } });
        setPlaceNote("");
      },
      () => setPlaceNote("Your location isn't available. Choose a place from the list.")
    );
  }

  function addReminder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const text = String(data.get("text")).trim();
    if (!text) return;
    const reminders = [...farm.reminders, { id: crypto.randomUUID(), text, day: String(data.get("day")) }];
    update({ reminders: reminders.sort((a, b) => a.day.localeCompare(b.day)) });
    e.currentTarget.reset();
  }

  const today = isoDay(new Date());

  return (
    <div className="grid gap-4">
      <section className="card">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="mr-auto text-lg font-semibold">Today</h2>
          <select aria-label="Place" className="field !w-auto !py-1.5 text-sm" value={farm.place.name} onChange={(e) => update({ place: PLACES.find((p) => p.name === e.target.value) ?? farm.place })}>
            {!listed && <option>{farm.place.name}</option>}
            {PLACES.map((p) => <option key={p.name}>{p.name}</option>)}
          </select>
          <button onClick={useMyPlace} className="btn-line !py-1.5 text-sm">Use my place</button>
        </div>
        {placeNote && <p role="status" className="mt-2 text-sm text-stone-600">{placeNote}</p>}

        {weather ? (
          <>
            <p className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <span className="text-4xl font-bold">{Math.round(weather.temperature)}°C</span>
              <span className="text-sm text-stone-600">Wind {Math.round(weather.wind)} km/h</span>
              <span className="text-sm text-stone-600">Rain today {weather.rainChance[0]}%, tomorrow {weather.rainChance[1]}%</span>
            </p>
            <ul className="mt-3 grid gap-2">
              {tipsFor(weather).map((t) => (
                <li key={t.kind} className={`rounded-lg border-l-4 p-3 ${t.go ? "border-[#3fa34d] bg-green-50" : "border-[#c07a46] bg-orange-50"}`}>
                  <p className="font-medium">{t.text}</p>
                  <p lang="ml" className="mt-1 text-sm text-stone-700">{t.malayalam}</p>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p role="status" className="mt-3 text-sm text-stone-600">{weatherFailed ? "The weather isn't available just now. Your notebook still works." : "Getting the weather…"}</p>
        )}
        <p className="mt-3 text-xs text-stone-600">
          Simple rules of thumb. You know your field best. Weather by <a className="underline" href="https://open-meteo.com/">Open-Meteo.com</a>.
        </p>
      </section>

      <section className="card">
        <h2 className="text-lg font-semibold">Reminders</h2>
        <ul className="mt-2 grid gap-2">
          {farm.reminders.map((r) => (
            <li key={r.id} className="flex items-start gap-3 rounded-lg border border-stone-200 p-3">
              <span className="min-w-0 flex-1 break-words">
                {r.text}
                <span className={`block text-sm ${r.day < today ? "font-semibold text-red-800" : "text-stone-600"}`}>
                  {r.day === today ? "Today" : new Date(`${r.day}T00:00`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}
                  {r.day < today && " (late)"}
                </span>
              </span>
              <button onClick={() => update({ reminders: farm.reminders.filter((x) => x.id !== r.id) })} aria-label={`Done: ${r.text}`} className="btn-line !px-3 !py-1 text-sm">Done</button>
            </li>
          ))}
        </ul>
        <form onSubmit={addReminder} className="mt-3 flex flex-wrap gap-2">
          <input name="text" required aria-label="Remind me to" placeholder="Remind me to…" className="field min-w-40 !w-auto flex-1" />
          <input name="day" required type="date" defaultValue={today} aria-label="On" className="field !w-auto" />
          <button className="btn">Add</button>
        </form>
        <p className="mt-2 text-xs text-stone-600">You&apos;ll see these when you open AgriSense. It can&apos;t send messages to your phone.</p>
      </section>
    </div>
  );
}
