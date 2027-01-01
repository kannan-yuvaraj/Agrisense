import assert from "node:assert/strict";
import { test } from "node:test";
import { answer } from "./answers.ts";
import { tipsFor, type Weather } from "./weather.ts";

const calm: Weather = { temperature: 28, humidity: 70, wind: 6, hottest: 31, rain: [0, 0], rainChance: [10, 10] };
const go = (w: Partial<Weather>) => Object.fromEntries(tipsFor({ ...calm, ...w }).map((t) => [t.kind, t.go]));

test("rain, wind and heat change the advice", () => {
  assert.deepEqual(go({}), { water: true, spray: true });
  assert.deepEqual(go({ rain: [0, 12], rainChance: [10, 80] }), { water: false, spray: true });
  assert.deepEqual(go({ rain: [12, 0], rainChance: [80, 10] }), { water: false, spray: false });
  assert.deepEqual(go({ rain: [12, 12], rainChance: [20, 20] }), { water: true, spray: true }); // heavy but unlikely
  assert.deepEqual(go({ wind: 15 }), { water: true, spray: false });
  assert.deepEqual(go({ hottest: 36 }), { water: true, spray: true, heat: false });
});

test("answers come from the farm's own notes, and it says when it can't help", () => {
  const land = { id: "1", name: "North", location: "", sizeValue: 50, sizeUnit: "cent" as const, crop: "Paddy" as const, cells: [], createdAt: 0 };
  const farm = {
    profile: { farmerName: "", landSize: "", cropType: "", soilType: "", irrigation: "" }, place: { name: "Kochi", lat: 0, lon: 0 },
    lands: [land, { ...land, id: "2", name: "South", sizeValue: 1, sizeUnit: "acre" as const }],
    activities: [{ id: "1", type: "Sowing", notes: "Paddy", ts: 0 }],
    reminders: [{ id: "1", text: "Later", day: "2030-02-01" }, { id: "2", text: "Sooner", day: "2030-01-01" }],
  };
  assert.match(answer("How much land do I have?", farm, calm), /^1\.50 acres/);
  assert.match(answer("Should I water my land?", farm, calm), /Feel the soil/);
  assert.match(answer("ഇന്ന് നനയ്ക്കണോ?", farm, calm), /Feel the soil/);
  assert.match(answer("What did I do last?", farm, calm), /^Sowing on .*Paddy/);
  assert.match(answer("What's due next?", farm, calm), /^Sooner/);
  assert.match(answer("Can I spray today?", farm, null), /can't see the weather/);
  assert.match(answer("My leaves are yellow, which medicine?", farm, calm), /Krishi Bhavan/);
});
