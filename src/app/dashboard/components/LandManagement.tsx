"use client";

import { useRef, useState } from "react";
import { unitToSqMeters, type AreaUnit, type CropType, type Land } from "./types";

const cropOptions: CropType[] = ["Empty", "Paddy", "Banana", "Pepper", "Coconut", "Other"];
const SIDE = 10;
const squares = Array.from({ length: SIDE * SIDE }, (_, i) => `${Math.floor(i / SIDE)}-${i % SIDE}`);

const markedArea = (l: Pick<Land, "cells" | "sizeValue">) => ((l.cells.length / squares.length) * l.sizeValue).toLocaleString("en-IN", { maximumFractionDigits: 2 });

type Props = { lands: Land[]; landToEditId: string | null; onEdit: (id: string | null) => void; onSave: (lands: Land[]) => void };

/** The page gives this a new key for each land, so it starts fresh from that land's details. */
export default function LandManagement({ lands, landToEditId, onEdit, onSave }: Props) {
  const editing = lands.find((l) => l.id === landToEditId);
  const [name, setName] = useState(editing?.name ?? "");
  const [location, setLocation] = useState(editing?.location ?? "");
  const [size, setSize] = useState(editing ? String(editing.sizeValue) : "");
  const [unit, setUnit] = useState<AreaUnit>(editing?.sizeUnit ?? "acre");
  const [crop, setCrop] = useState<CropType>(editing?.crop ?? "Empty");
  const [cells, setCells] = useState(() => new Set(editing?.cells));
  const painting = useRef<boolean | null>(null); // true: marking, false: rubbing out

  const sizeValue = Number(size);
  const ready = name.trim() !== "" && sizeValue > 0;

  function paint(cell: string, on: boolean) {
    setCells((before) => {
      const next = new Set(before);
      if (on) next.add(cell);
      else next.delete(cell);
      return next;
    });
  }

  // Found by position, because a finger keeps "touching" the square it started on.
  const squareAt = (e: React.PointerEvent) => (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.dataset.cell;

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!ready) return;
    const land: Land = {
      id: editing?.id ?? crypto.randomUUID(),
      name: name.trim(), location: location.trim(), sizeValue, sizeUnit: unit, crop, cells: [...cells],
      createdAt: editing?.createdAt ?? Date.now(),
    };
    onSave(editing ? lands.map((l) => (l.id === land.id ? land : l)) : [land, ...lands]);
    onEdit(null);
    if (!editing) {
      setName(""); setLocation(""); setSize(""); setCrop("Empty"); setCells(new Set());
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">{editing ? `Change ${editing.name}` : "Add land"}</h2>
        {editing && <button onClick={() => onEdit(null)} className="btn-line text-sm">Add another instead</button>}
      </div>

      <form onSubmit={save} className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1 text-sm">
          Name
          <input className="field text-base" placeholder="North field" value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="grid gap-1 text-sm">
          Where it is
          <input className="field text-base" placeholder="Near the temple pond" value={location} onChange={(e) => setLocation(e.target.value)} />
        </label>
        <div className="flex gap-2">
          <label className="grid min-w-0 flex-1 gap-1 text-sm">
            Size
            <input className="field text-base" type="number" min={0} step="any" value={size} onChange={(e) => setSize(e.target.value)} />
          </label>
          <label className="grid gap-1 text-sm">
            Unit
            <select className="field text-base" value={unit} onChange={(e) => setUnit(e.target.value as AreaUnit)}>
              {Object.keys(unitToSqMeters).map((u) => <option key={u}>{u}</option>)}
            </select>
          </label>
        </div>
        <label className="grid gap-1 text-sm">
          Crop
          <select className="field text-base" value={crop} onChange={(e) => setCrop(e.target.value as CropType)}>
            {cropOptions.map((c) => <option key={c} value={c}>{c === "Empty" ? "Nothing planted" : c}</option>)}
          </select>
        </label>

        <div className="sm:col-span-2">
          <p className="text-sm">How much is planted? Drag across the squares to mark it. Drag again to rub out.</p>
          <div
            role="group"
            aria-label="Planted part of this land"
            className="mt-2 grid w-full max-w-xs touch-none select-none grid-cols-10 overflow-hidden rounded-lg border border-stone-400"
            onPointerDown={(e) => {
              const cell = squareAt(e);
              if (!cell) return;
              painting.current = !cells.has(cell);
              paint(cell, painting.current);
            }}
            onPointerMove={(e) => {
              const cell = painting.current !== null && squareAt(e);
              if (cell) paint(cell, painting.current!);
            }}
            onPointerUp={() => (painting.current = null)}
            onPointerCancel={() => (painting.current = null)}
            onPointerLeave={() => (painting.current = null)}
          >
            {squares.map((cell) => (
              <button
                key={cell}
                type="button"
                data-cell={cell}
                aria-pressed={cells.has(cell)}
                aria-label={`Square ${cell}`}
                onClick={(e) => e.detail === 0 && paint(cell, !cells.has(cell))} // keyboard; a pointer has already painted
                className={`aspect-square border border-stone-200 ${cells.has(cell) ? "bg-[#3fa34d]" : "bg-white"}`}
              />
            ))}
          </div>
          <p className="mt-2 flex flex-wrap items-center gap-3 text-sm">
            <span>{cells.size}% planted{sizeValue > 0 && `: ${markedArea({ cells: [...cells], sizeValue })} ${unit}`}</span>
            {cells.size > 0 && <button type="button" onClick={() => setCells(new Set())} className="underline">Clear</button>}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <button className="btn" disabled={!ready}>{editing ? "Save changes" : "Save land"}</button>
          {!ready && <span className="text-sm text-stone-600">Give it a name and a size first.</span>}
        </div>
      </form>

      <div>
        <h3 className="mb-2 font-semibold">My land</h3>
        {lands.length === 0 && <p className="text-sm text-stone-600">Nothing here yet.</p>}
        <ul className="grid gap-3 sm:grid-cols-2">
          {lands.map((l) => (
            <li key={l.id} className="rounded-lg border border-stone-200 p-3">
              <p className="font-medium">{l.name}</p>
              {l.location && <p className="text-sm text-stone-600">{l.location}</p>}
              <p className="text-sm text-stone-600">
                {l.sizeValue} {l.sizeUnit}, {l.crop === "Empty" ? "nothing planted" : `${l.crop} on ${markedArea(l)} ${l.sizeUnit}`}
              </p>
              <p className="mt-2 flex gap-4 text-sm">
                <button onClick={() => onEdit(l.id)} className="underline">Change</button>
                <button onClick={() => confirm(`Delete ${l.name}?`) && onSave(lands.filter((x) => x.id !== l.id))} className="underline">Delete</button>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
