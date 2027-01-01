"use client";

import type { Land, ModuleKey } from "./types";

type Props = {
  active: ModuleKey;
  onSelect: (k: ModuleKey) => void;
  lands: Land[];
  onPickLand: (id: string) => void;
};

const items: { key: ModuleKey; label: string; icon: string }[] = [
  { key: "chat", label: "Ask", icon: "💬" },
  { key: "land", label: "My land", icon: "🌾" },
  { key: "activities", label: "Work diary", icon: "📓" },
  { key: "profiling", label: "My farm", icon: "🏡" },
];

/** Down the side on a computer, along the bottom on a phone. */
export default function Sidebar({ active, onSelect, lands, onPickLand }: Props) {
  return (
    <nav aria-label="Notebook" className="fixed inset-x-0 bottom-0 z-10 border-t border-stone-200 bg-white p-2 md:sticky md:top-0 md:flex md:h-screen md:w-60 md:shrink-0 md:flex-col md:gap-2 md:overflow-y-auto md:border-r md:border-t-0 md:p-4">
      <p className="hidden px-3 pb-3 text-xl font-extrabold text-[#21432a] md:block">AgriSense</p>

      <div className="grid grid-cols-4 gap-1 md:grid-cols-1 md:gap-2">
        {items.map(({ key, label, icon }) => (
          <button
            key={key}
            aria-current={active === key ? "page" : undefined}
            onClick={() => onSelect(key)}
            className={`flex flex-col items-center gap-1 rounded-lg px-1 py-2 text-xs font-medium md:flex-row md:gap-3 md:px-3 md:text-base ${
              active === key ? "bg-[#2e6b3d] text-white" : "hover:bg-stone-100"
            }`}
          >
            <span aria-hidden="true">{icon}</span>
            {label}
          </button>
        ))}
      </div>

      <div className="mt-2 hidden gap-2 md:grid">
        {lands.slice(0, 6).map((l) => (
          <button key={l.id} onClick={() => onPickLand(l.id)} className="rounded-md border border-stone-200 px-3 py-2 text-left hover:bg-stone-100">
            <span className="block truncate text-sm font-medium">{l.name}</span>
            <span className="block truncate text-xs text-stone-600">{l.crop === "Empty" ? "Nothing planted" : l.crop}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
