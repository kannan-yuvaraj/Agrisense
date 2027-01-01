"use client";

import { useEffect, useRef, useState } from "react";
import { answer, QUESTIONS } from "@/lib/answers";
import type { Weather } from "@/lib/weather";
import type { Farm } from "./types";

type Message = { from: "farmer" | "app"; text: string };

// Built into Chrome, Edge and Safari, under two names and with no TypeScript types.
type Listener = {
  lang: string;
  onresult: (e: { results: { transcript: string }[][] }) => void;
  onerror: () => void;
  onend: () => void;
  start: () => void;
  abort: () => void;
};
type SpeechWindow = { SpeechRecognition?: new () => Listener; webkitSpeechRecognition?: new () => Listener };

export default function ChatModule({ farm, weather }: { farm: Farm; weather: Weather | null }) {
  const [messages, setMessages] = useState<Message[]>([
    { from: "app", text: "ഹലോ! എങ്ങനെ സഹായിക്കാം?\nHello! Tap a question, or type your own." },
  ]);
  const [input, setInput] = useState("");
  const [canListen, setCanListen] = useState(false);
  const [listening, setListening] = useState(false);
  const [note, setNote] = useState("");
  const listener = useRef<Listener | null>(null);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const w = window as unknown as SpeechWindow;
    setCanListen(Boolean(w.SpeechRecognition || w.webkitSpeechRecognition));
    return () => listener.current?.abort();
  }, []);

  useEffect(() => {
    if (messages.length > 1) end.current?.scrollIntoView({ block: "nearest" });
  }, [messages]);

  function ask(text: string) {
    if (!text.trim()) return;
    setMessages((m) => [...m, { from: "farmer", text }, { from: "app", text: answer(text, farm, weather) }]);
    setInput("");
  }

  function listen() {
    if (listening) return listener.current?.abort();
    const w = window as unknown as SpeechWindow;
    const Speech = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Speech) return;
    const l = new Speech();
    l.lang = "ml-IN";
    l.onresult = (e) => setInput(e.results[0][0].transcript);
    l.onerror = () => setNote("I couldn't hear that. Check that the microphone is allowed, or type instead.");
    l.onend = () => setListening(false);
    listener.current = l;
    setNote("");
    setListening(true);
    l.start();
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold">Ask</h2>
      <div aria-live="polite" className="flex max-h-[45vh] min-h-40 flex-col gap-3 overflow-y-auto">
        {messages.map((m, i) => (
          <p key={i} className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2 ${m.from === "farmer" ? "self-end bg-[#2e6b3d] text-white" : "self-start bg-stone-100"}`}>
            {m.text}
          </p>
        ))}
        <div ref={end} />
      </div>

      <div className="flex flex-wrap gap-2">
        {QUESTIONS.map((q) => (
          <button key={q} onClick={() => ask(q)} className="rounded-full border border-[#2e6b3d] bg-white px-3 py-1.5 text-sm text-[#21432a] hover:bg-stone-100">
            {q}
          </button>
        ))}
      </div>

      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
      >
        {canListen && (
          <button type="button" onClick={listen} aria-label={listening ? "Stop listening" : "Speak in Malayalam"} className={`btn-line ${listening ? "!bg-red-700 text-white" : ""}`}>
            {listening ? "■" : "🎤"}
          </button>
        )}
        <input className="field min-w-0 flex-1" aria-label="Your question" placeholder={listening ? "Listening…" : "Type your question"} value={input} onChange={(e) => setInput(e.target.value)} />
        <button className="btn">Ask</button>
      </form>
      {note && <p role="alert" className="text-sm text-red-800">{note}</p>}
      <p className="text-xs text-stone-600">
        Answers come from the forecast and your own notes, not from AI.{canListen && " The microphone uses your browser's own speech service."}
      </p>
    </div>
  );
}
