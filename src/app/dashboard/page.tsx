"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { clearFarm, useFarm } from "@/lib/farm";
import { fetchWeather, type Weather } from "@/lib/weather";
import Sidebar from "./components/Sidebar";
import ProfilingForm from "./components/ProfilingForm";
import ChatModule from "./components/ChatModule";
import ActivityModule from "./components/ActivityModule";
import LandManagement from "./components/LandManagement";
import RightPanels from "./components/RightPanels";
import type { ModuleKey } from "./components/types";

export default function DashboardPage() {
  const router = useRouter();
  const [farm, update] = useFarm();
  const [active, setActive] = useState<ModuleKey>("chat");
  const [landToEditId, setLandToEditId] = useState<string | null>(null);
  const [weather, setWeather] = useState<Weather | null>(null);
  const [weatherFailed, setWeatherFailed] = useState(false);

  const lat = farm?.place.lat;
  const lon = farm?.place.lon;
  useEffect(() => {
    if (lat === undefined || lon === undefined) return;
    const stop = new AbortController();
    setWeather(null);
    setWeatherFailed(false);
    fetchWeather({ name: "", lat, lon }, stop.signal)
      .then(setWeather)
      .catch(() => !stop.signal.aborted && setWeatherFailed(true));
    return () => stop.abort();
  }, [lat, lon]);

  if (!farm) return null;

  function deleteAll() {
    if (!confirm("Delete everything you've written here? This can't be undone.")) return;
    clearFarm();
    router.push("/");
  }

  return (
    <div className="min-h-screen w-full bg-stone-50 text-neutral-900 md:flex">
      <Sidebar
        active={active}
        onSelect={(k) => {
          setActive(k);
          setLandToEditId(null);
        }}
        lands={farm.lands}
        onPickLand={(id) => {
          setActive("land");
          setLandToEditId(id);
        }}
      />

      <main className="min-w-0 flex-1 grid items-start gap-4 p-4 pb-24 md:p-6 lg:grid-cols-[3fr_2fr]">
        <section className="card min-w-0 md:p-6">
          {active === "chat" && <ChatModule farm={farm} weather={weather} />}
          {active === "land" && <LandManagement key={landToEditId ?? "new"} lands={farm.lands} landToEditId={landToEditId} onEdit={setLandToEditId} onSave={(lands) => update({ lands })} />}
          {active === "activities" && <ActivityModule activities={farm.activities} onSave={(activities) => update({ activities })} />}
          {active === "profiling" && <ProfilingForm profile={farm.profile} onSave={(profile) => update({ profile })} onDeleteAll={deleteAll} />}
        </section>

        {/* On a phone these sit above the chat only, so the other pages start at the top. */}
        <aside className={`min-w-0 order-first lg:order-none lg:block ${active === "chat" ? "" : "hidden"}`}>
          <RightPanels farm={farm} update={update} weather={weather} weatherFailed={weatherFailed} />
        </aside>
      </main>
    </div>
  );
}
