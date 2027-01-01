"use client";

import { useState } from "react";
import type { FarmerProfile } from "./types";

const fields: { key: keyof FarmerProfile; label: string; hint: string }[] = [
  { key: "farmerName", label: "Your name", hint: "" },
  { key: "landSize", label: "Land in all (acres)", hint: "2.5" },
  { key: "cropType", label: "Main crops", hint: "Paddy, banana" },
  { key: "soilType", label: "Soil", hint: "Clay, sandy, laterite" },
  { key: "irrigation", label: "How you water", hint: "Canal, well, drip" },
];

type Props = { profile: FarmerProfile; onSave: (p: FarmerProfile) => void; onDeleteAll: () => void };

export default function ProfilingForm({ profile, onSave, onDeleteAll }: Props) {
  const [form, setForm] = useState(profile);
  const [saved, setSaved] = useState(false);

  return (
    <form
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        onSave(form);
        setSaved(true);
      }}
    >
      <h2 className="text-lg font-semibold sm:col-span-2">My farm</h2>
      {fields.map(({ key, label, hint }) => (
        <label key={key} className="grid gap-1 text-sm">
          {label}
          <input
            className="field text-base"
            placeholder={hint}
            value={form[key]}
            onChange={(e) => {
              setForm({ ...form, [key]: e.target.value });
              setSaved(false);
            }}
          />
        </label>
      ))}
      <div className="flex items-center gap-3 sm:col-span-2">
        <button className="btn">Save</button>
        <span role="status" className="text-sm text-[#21432a]">{saved && "Saved in this browser."}</span>
        <button type="button" onClick={onDeleteAll} className="ml-auto text-sm text-stone-600 underline">Delete everything</button>
      </div>
    </form>
  );
}
