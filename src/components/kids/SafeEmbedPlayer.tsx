'use client';

import { useState } from 'react';
import { Coffee, Sparkles, Star } from 'lucide-react';
import type { EmbedType } from '@/types/database';

interface SafeEmbedPlayerProps {
  embedUrl: string;
  embedType: EmbedType;
  title: string;
  teacherEmoji?: string;
  teacherName?: string;
}

export function SafeEmbedPlayer({
  embedUrl,
  embedType,
  title,
  teacherEmoji = '🐱',
  teacherName = 'ගුරුතුමා',
}: SafeEmbedPlayerProps) {
  const [finished, setFinished] = useState(false);

  return (
    <div className="space-y-4">
      <div className="relative rounded-3xl overflow-hidden border-4 border-amber-300 bg-slate-900 shadow-xl aspect-video">
        {embedType === 'direct_video' ? (
          <video
            src={embedUrl}
            controls
            playsInline
            controlsList="nodownload"
            onEnded={() => setFinished(true)}
            className="w-full h-full object-contain"
          />
        ) : (
          <iframe
            src={embedUrl}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full border-0"
          />
        )}
      </div>

      {/* Kid-friendly completion & healthy break prompt */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-amber-50 border-2 border-amber-200 rounded-2xl p-4">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{teacherEmoji}</span>
          <p className="text-sm sm:text-base font-semibold text-slate-700">
            {finished
              ? `${teacherName}: "ශා! ඔයා පාඩම හොඳට බැලුවා! දැන් වතුර ටිකක් බීලා පොඩි ප්‍රශ්නෙට උත්තර දෙමුද?"`
              : 'පාඩම බලා ඉවර වුණාම තරුවක් ගන්න පහළ බොත්තම ඔබන්න!'}
          </p>
        </div>

        {!finished ? (
          <button
            type="button"
            onClick={() => setFinished(true)}
            className="shrink-0 inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-500 active:scale-95 text-slate-900 font-extrabold px-5 py-2.5 rounded-2xl shadow-sm transition-all cursor-pointer"
          >
            <Star className="w-5 h-5 fill-white text-white" />
            මම බලා ඉවරයි!
          </button>
        ) : (
          <div className="shrink-0 inline-flex items-center gap-2 bg-emerald-100 text-emerald-800 font-bold px-4 py-2 rounded-2xl">
            <Sparkles className="w-5 h-5 text-emerald-600" />
            <span>තරු 1ක් ලැබුණා! ⭐</span>
            <Coffee className="w-4 h-4 ml-1 text-emerald-700" />
          </div>
        )}
      </div>
    </div>
  );
}
