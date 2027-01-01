"use client";

import { useRouter } from "next/navigation";
import { readFarm, sampleFarm, writeFarm } from "@/lib/farm";

export default function Home() {
  const router = useRouter();

  function open(withSample: boolean) {
    // Never write the sample over notes somebody has already made.
    if (withSample && !readFarm()) writeFarm(sampleFarm());
    router.push("/dashboard");
  }

  return (
    <main className="container-responsive py-10 md:py-20 grid lg:grid-cols-2 gap-10 items-center min-h-screen">
      <section>
        <p className="text-4xl md:text-6xl font-extrabold mb-4 text-[#21432a]">AgriSense</p>
        <h1 className="text-2xl md:text-4xl font-bold mb-4 text-[#21432a]">Should I water today?</h1>
        <p className="text-lg md:text-xl mb-8 max-w-xl text-[#2a5a3a]">
          Live weather turned into plain advice, and a notebook for your land, your work and what&apos;s due next. In English, with Malayalam tips.
        </p>
        <div className="flex flex-wrap gap-3">
          <button className="btn-primary" onClick={() => open(false)}>Start my notebook</button>
          <button className="btn-quiet" onClick={() => open(true)}>See a sample farm</button>
        </div>
        <p className="mt-6 text-sm max-w-xl text-[#2a5a3a]">
          No account needed. What you write stays in this browser. A student project for Smart India Hackathon 2025.
        </p>
      </section>

      <div className="overflow-hidden rounded-3xl shadow-xl border border-emerald-900/10 max-w-md mx-auto w-full">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/farmer.jpg" alt="A smiling farmer in an orange turban, standing beside a tall crop" className="w-full h-auto block" />
      </div>
    </main>
  );
}
