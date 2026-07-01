import React from "react";
import { ChevronLeft, ChevronRight, Search, CalendarDays, RefreshCw, Instagram, Tag, Sun, Moon } from "lucide-react";
import { MONTH_NAMES_ID } from "../utils";
import { EventCategory, CATEGORY_STYLES } from "../types";

interface CalendarHeaderProps {
  currentMonth: number; // 0-11
  currentYear: number;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onToday: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCategories: EventCategory[];
  onToggleCategory: (category: EventCategory) => void;
  isConnected: boolean;
  totalEvents: number;
  theme: "light" | "dark";
  onToggleTheme: () => void;
}

export default function CalendarHeader({
  currentMonth,
  currentYear,
  onPrevMonth,
  onNextMonth,
  onToday,
  searchQuery,
  onSearchChange,
  selectedCategories,
  onToggleCategory,
  isConnected,
  totalEvents,
  theme,
  onToggleTheme
}: CalendarHeaderProps) {
  return (
    <header className="space-y-4">
      {/* Top bar: Logo & Status & Instagram link */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm transition-colors">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-2xl text-white shadow-md shadow-blue-500/15">
            <CalendarDays className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-slate-800 dark:text-slate-100 tracking-tight transition-colors">
              Kalender Event
            </h1>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="flex h-2 w-2 relative">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${isConnected ? 'bg-emerald-400' : 'bg-red-400'} opacity-75`}></span>
                <span className={`relative inline-flex rounded-full h-2 w-2 ${isConnected ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
              </span>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium transition-colors">
                {isConnected ? "Database Online (Real-time)" : "Menghubungkan database..."} •{" "}
                <span className="text-blue-600 dark:text-blue-400 font-semibold">{totalEvents} Event Terdaftar</span>
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={onToggleTheme}
            className="p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-100 transition-colors cursor-pointer bg-white dark:bg-slate-900 shadow-xs"
            aria-label="Toggle dark/light mode"
            title={theme === "dark" ? "Mode Terang" : "Mode Gelap"}
          >
            {theme === "dark" ? <Sun className="w-5 h-5 text-amber-500" /> : <Moon className="w-5 h-5 text-slate-600" />}
          </button>

          <a
            href="https://www.instagram.com/cos.sports.id"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 text-xs font-bold text-white bg-[#E1306C] hover:bg-[#C12055] rounded-xl shadow-sm shadow-[#E1306C]/10 hover:shadow-[#E1306C]/20 transition-all flex items-center gap-2 cursor-pointer"
          >
            <Instagram className="w-4 h-4" />
            <span>Instagram</span>
          </a>
        </div>
      </div>

      {/* Navigation & Search bar */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
        {/* Month Navigation with Today Button next to it */}
        <div className="flex items-center gap-2 h-full">
          <div className="flex items-center justify-between bg-white dark:bg-slate-900 px-4 py-2.5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm h-full flex-1 transition-colors">
            <button
              id="prev-month-btn"
              onClick={onPrevMonth}
              className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-100 dark:border-slate-800 transition-colors cursor-pointer"
              aria-label="Bulan sebelumnya"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <h2 className="text-sm md:text-base font-bold text-slate-800 dark:text-slate-100 text-center min-w-[120px] select-none transition-colors">
              {MONTH_NAMES_ID[currentMonth]} {currentYear}
            </h2>

            <button
              id="next-month-btn"
              onClick={onNextMonth}
              className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-100 dark:border-slate-800 transition-colors cursor-pointer"
              aria-label="Bulan berikutnya"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <button
            id="today-button"
            onClick={onToday}
            className="px-4 py-3 text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/40 border border-blue-100 dark:border-blue-900 rounded-2xl transition-all cursor-pointer shadow-2xs h-full flex items-center justify-center shrink-0"
          >
            Hari Ini
          </button>
        </div>

        {/* Search input */}
        <div className="relative h-full">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-5 h-5" />
          </div>
          <input
            id="search-input"
            type="text"
            placeholder="Cari nama event atau kontributor..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full h-full pl-10 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-sm text-sm text-slate-700 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/10 dark:focus:ring-blue-500/20 focus:border-blue-500 transition-all"
          />
        </div>
      </div>
    </header>
  );
}
