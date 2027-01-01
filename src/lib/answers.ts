import { unitToSqMeters, type Farm } from "../app/dashboard/components/types.ts";
import { tipsFor, type Weather } from "./weather.ts";

export const QUESTIONS = ["Should I water today?", "Can I spray today?", "What's the weather?", "What did I do last?", "How much land do I have?", "What's due next?"];

const day = (d: string | number) => new Date(typeof d === "string" ? `${d}T00:00` : d).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

/** Answers from the forecast and the farmer's own notes. It matches words; there is no AI behind it. */
export function answer(question: string, farm: Farm, weather: Weather | null): string {
  const q = question.toLowerCase();
  const has = (...words: string[]) => words.some((w) => q.includes(w));
  const tip = (kind: "water" | "spray") => {
    const t = weather && tipsFor(weather).find((x) => x.kind === kind);
    return t ? `${t.text}\n${t.malayalam}` : "I can't see the weather just now. Check your connection and ask me again.";
  };

  if (has("last", "history", "yesterday", "അവസാന")) {
    const a = farm.activities[0];
    return a ? `${a.type} on ${day(a.ts)}${a.notes ? `: ${a.notes}` : "."}` : "You haven't written anything in your work diary yet.";
  }
  if (has("due", "remind", "next", "ഓർമ")) {
    const r = [...farm.reminders].sort((a, b) => a.day.localeCompare(b.day))[0];
    return r ? `${r.text}, on ${day(r.day)}.` : "Nothing is due. Add a reminder and I'll keep it for you.";
  }
  if (has("spray", "pesticide", "fungicide", "തളി", "മരുന്ന്")) return tip("spray");
  if (has("water", "irrigat", "നന", "വെള്ളം")) return tip("water");
  if (has("land", "acre", "field", "plot", "how big", "സ്ഥലം", "ഭൂമി")) {
    if (!farm.lands.length) return "You haven't added any land yet. Open My land to add some.";
    const acres = farm.lands.reduce((sum, l) => sum + (l.sizeValue * unitToSqMeters[l.sizeUnit]) / unitToSqMeters.acre, 0);
    return `${acres.toFixed(2)} acres in all.\n${farm.lands.map((l) => `${l.name}: ${l.sizeValue} ${l.sizeUnit}, ${l.crop === "Empty" ? "nothing planted" : l.crop}`).join("\n")}`;
  }
  if (has("weather", "rain", "hot", "wind", "temperature", "മഴ", "കാലാവസ്ഥ", "ചൂട്")) {
    return weather
      ? `${Math.round(weather.temperature)}°C in ${farm.place.name}, wind ${Math.round(weather.wind)} km/h. Chance of rain: ${weather.rainChance[0]}% today, ${weather.rainChance[1]}% tomorrow.`
      : tip("water");
  }
  return "I can only answer about the weather, watering, spraying, and what you've written down here. For pests, diseases or doses, please ask your Krishi Bhavan or a local farm officer.";
}
