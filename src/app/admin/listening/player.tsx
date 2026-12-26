"use client";

import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslate } from "@/i18n/language";
import { timeLabel } from "./progress";

async function waveform(source: Blob) {
  const context = new OfflineAudioContext(1, 1, 8000);
  const buffer = await context.decodeAudioData(await source.arrayBuffer());
  const samples = buffer.getChannelData(0);
  const width = Math.max(1, Math.floor(samples.length / 160));
  return Array.from({ length: 160 }, (_,i) => {
    let peak = 0;
    for (let j=i*width; j<Math.min(samples.length,(i+1)*width); j++) peak = Math.max(peak,Math.abs(samples[j]));
    return Math.max(3, Math.sqrt(peak)*96);
  });
}

export function Player({ source, name, duration, asset, onTime }: {
  source: Blob; name: string; duration: number; asset: string; onTime: (ms: number) => void;
}) {
  const t = useTranslate();
  const audio = useRef<HTMLAudioElement>(null);
  const [time, setTime] = useState(0);
  const { data } = useQuery({ queryKey: ["waveform",asset], queryFn: () => waveform(source), retry: false, staleTime: Infinity });
  useEffect(() => {
    const player = audio.current;
    if (!player) return;
    const url = URL.createObjectURL(source);
    player.src = url;
    return () => URL.revokeObjectURL(url);
  }, [source]);
  return <div dir="ltr" className="space-y-3 rounded-2xl bg-primary-soft p-3 sm:p-5">
    <audio ref={audio} controls aria-label={name} className="w-full" onTimeUpdate={e => {
      const ms = Math.round(e.currentTarget.currentTime*1000);
      setTime(ms);
      onTime(ms);
    }} />
    {data && <div className="relative flex h-20 items-center gap-px">
      {data.map((v,i) => <span key={i} style={{height: v+"%"}} className={`min-w-0 flex-1 rounded-full ${i*duration < time*data.length ? "bg-primary" : "bg-accent-foreground/30"}`} />)}
      <input type="range" min="0" max={duration} value={time} aria-label={t("Seek audio")} onChange={e => {
        if (audio.current) audio.current.currentTime = e.target.valueAsNumber/1000;
      }} className="absolute inset-0 size-full cursor-pointer opacity-0 focus-visible:opacity-70" />
    </div>}
    <div className="flex justify-between text-xs tabular-nums text-accent-foreground"><span>{timeLabel(time)}</span><span>{timeLabel(duration)}</span></div>
  </div>;
}
