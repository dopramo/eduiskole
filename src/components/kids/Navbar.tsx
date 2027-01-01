import Link from 'next/link';
import { ShieldCheck, Settings } from 'lucide-react';

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b-2 border-amber-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="w-10 h-10 rounded-2xl bg-amber-400 flex items-center justify-center text-2xl shadow-sm group-hover:scale-105 transition-transform">
            🏫
          </span>
          <div className="leading-tight">
            <span className="block text-lg sm:text-xl font-extrabold text-rose-900 tracking-tight">
              Edu ඉස්කෝලෙ <span className="text-emerald-700">LK</span>
            </span>
            <span className="block text-[11px] text-amber-700 font-semibold">
              ආදරයෙන් දැනුම ලබාදෙන අලුත් ඉස්කෝලයක්
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1.5 rounded-full">
            <ShieldCheck className="w-4 h-4" />
            ළමා හිතකාමී · Ads නැත
          </span>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-rose-900 bg-slate-100 hover:bg-amber-100 px-3 py-2 rounded-xl transition-colors"
            title="Admin Panel"
          >
            <Settings className="w-4 h-4" />
            <span>Admin</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
