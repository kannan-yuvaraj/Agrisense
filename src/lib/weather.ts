export type Place = { name: string; lat: number; lon: number };

export const PLACES: Place[] = [
  { name: "Thrissur", lat: 10.53, lon: 76.21 },
  { name: "Palakkad", lat: 10.78, lon: 76.65 },
  { name: "Alappuzha", lat: 9.5, lon: 76.34 },
  { name: "Wayanad", lat: 11.61, lon: 76.08 },
  { name: "Kochi", lat: 9.93, lon: 76.27 },
  { name: "Kozhikode", lat: 11.25, lon: 75.78 },
  { name: "Thiruvananthapuram", lat: 8.52, lon: 76.94 },
  { name: "Chennai", lat: 13.08, lon: 80.27 },
];

export type Weather = {
  temperature: number;
  humidity: number;
  wind: number; // km/h
  hottest: number;
  rain: [today: number, tomorrow: number]; // mm
  rainChance: [today: number, tomorrow: number]; // %
};

export type Tip = { kind: "water" | "spray" | "heat"; go: boolean; text: string; malayalam: string };

/** Free forecast, no key: https://open-meteo.com */
export async function fetchWeather({ lat, lon }: Place, signal?: AbortSignal): Promise<Weather> {
  const res = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&daily=precipitation_sum,precipitation_probability_max,temperature_2m_max&forecast_days=2&timezone=auto`,
    { signal }
  );
  if (!res.ok) throw new Error(`weather ${res.status}`);
  const { current, daily } = await res.json();
  return {
    temperature: current.temperature_2m,
    humidity: current.relative_humidity_2m,
    wind: current.wind_speed_10m,
    hottest: daily.temperature_2m_max[0],
    rain: daily.precipitation_sum,
    rainChance: daily.precipitation_probability_max,
  };
}

// Plain rules of thumb, not a model. Change the numbers here.
const WET_MM = 5;
const LIKELY = 60;
const WINDY = 15;
const HOT = 35;

export function tipsFor(w: Weather): Tip[] {
  const wet = (day: 0 | 1) => w.rain[day] >= WET_MM && w.rainChance[day] >= LIKELY;
  const rainComing = wet(0) || wet(1);
  const windy = w.wind >= WINDY;
  const maySplash = w.rainChance[0] >= LIKELY;

  const tips: Tip[] = [
    rainComing
      ? { kind: "water", go: false, text: `Hold off watering. Rain is likely ${wet(0) ? "today" : "tomorrow"}.`, malayalam: wet(0) ? "ഇന്ന് മഴയ്ക്ക് സാധ്യതയുണ്ട്. നനയ്ക്കേണ്ട." : "നാളെ മഴയ്ക്ക് സാധ്യതയുണ്ട്. ഇന്ന് നനയ്ക്കേണ്ട." }
      : { kind: "water", go: true, text: "No heavy rain expected. Feel the soil, and if it's dry, water early in the morning.", malayalam: "കനത്ത മഴ പ്രതീക്ഷിക്കുന്നില്ല. മണ്ണ് ഉണങ്ങിയെങ്കിൽ രാവിലെ നനയ്ക്കാം." },
    windy || maySplash
      ? { kind: "spray", go: false, text: windy ? `Don't spray now. At ${Math.round(w.wind)} km/h, the wind will carry it away.` : "Don't spray today. Rain is likely to wash it off.", malayalam: windy ? "കാറ്റ് കൂടുതലാണ്. ഇപ്പോൾ മരുന്ന് തളിക്കരുത്." : "മഴയ്ക്ക് സാധ്യതയുണ്ട്. ഇന്ന് മരുന്ന് തളിക്കരുത്." }
      : { kind: "spray", go: true, text: "Calm enough to spray, if your crop needs it. Follow the label, and cover your face and hands.", malayalam: "കാറ്റ് കുറവാണ്. ആവശ്യമെങ്കിൽ മരുന്ന് തളിക്കാം." },
  ];
  if (w.hottest >= HOT)
    tips.push({ kind: "heat", go: false, text: `Very hot today, up to ${Math.round(w.hottest)}°C. Work early, rest at noon and drink water.`, malayalam: "ഇന്ന് നല്ല ചൂടാണ്. ഉച്ചയ്ക്ക് വിശ്രമിക്കുക, വെള്ളം കുടിക്കുക." });
  return tips;
}
