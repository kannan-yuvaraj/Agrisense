"use client";

import { useState } from "react";
import type { Activity } from "./types";

const TYPES = ["Sowing", "Irrigation", "Fertilizer", "Pesticide", "Pest Issue", "Harvest", "Other"];

/** Phone photos are several megabytes; the browser only keeps about five in all. */
async function shrink(file: File): Promise<string> {
  const picture = await createImageBitmap(file);
  const scale = Math.min(1, 640 / Math.max(picture.width, picture.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  canvas.getContext("2d")!.drawImage(picture, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.7);
}

export default function ActivityModule({ activities, onSave }: { activities: Activity[]; onSave: (a: Activity[]) => void }) {
  const [error, setError] = useState("");

  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const file = data.get("photo") as File;
    setError("");
    try {
      const photo = file.size ? await shrink(file) : undefined;
      onSave([{ id: crypto.randomUUID(), type: String(data.get("type")), notes: String(data.get("notes")).trim(), ts: Date.now(), photo }, ...activities]);
      form.reset();
    } catch {
      setError("That photo couldn't be opened. Try a JPG or PNG.");
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold">Work diary</h2>
      <form onSubmit={add} className="grid gap-3 sm:grid-cols-3">
        <label className="grid gap-1 text-sm">
          What did you do?
          <select name="type" className="field text-base">
            {TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
        <label className="grid gap-1 text-sm sm:col-span-2">
          Notes
          <input name="notes" className="field text-base" placeholder="Where, and how much" />
        </label>
        <label className="grid gap-1 text-sm sm:col-span-3">
          Photo (if you like)
          <input name="photo" type="file" accept="image/*" className="field min-w-0" />
        </label>
        <button className="btn sm:col-span-3">Add to diary</button>
      </form>
      {error && <p role="alert" className="text-sm text-red-800">{error}</p>}

      {activities.length === 0 && <p className="text-sm text-stone-600">Nothing here yet.</p>}
      <ul className="grid gap-3">
        {activities.map((a) => (
          <li key={a.id} className="rounded-lg border border-stone-200 p-3">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm text-stone-600">
                <strong className="text-neutral-900">{a.type}</strong>, {new Date(a.ts).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
              </p>
              <button onClick={() => onSave(activities.filter((x) => x.id !== a.id))} aria-label={`Delete ${a.type} entry`} className="text-sm text-stone-600 underline">Delete</button>
            </div>
            {a.notes && <p className="mt-1 break-words">{a.notes}</p>}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {a.photo && <img src={a.photo} alt={`Photo for ${a.type}`} className="mt-2 max-h-56 rounded-md object-cover" />}
          </li>
        ))}
      </ul>
    </div>
  );
}
