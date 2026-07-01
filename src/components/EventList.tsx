import React from "react";
import { CalendarEvent, CATEGORY_STYLES, EventCategory } from "../types";
import { formatIndonesianRange } from "../utils";
import { Calendar, Clock, User, Filter, AlertCircle, Plus } from "lucide-react";

interface EventListProps {
  events: CalendarEvent[];
  onEventClick: (event: CalendarEvent) => void;
  selectedCategories: EventCategory[];
  onToggleCategory: (category: EventCategory) => void;
  searchQuery: string;
  onAddEventClick?: () => void;
}

export default function EventList({
  events,
  onEventClick,
  selectedCategories,
  onToggleCategory,
  searchQuery,
  onAddEventClick
}: EventListProps) {
  // Sort events by start date (ascending)
  const sortedEvents = [...events].sort((a, b) => {
    if (a.startDate !== b.startDate) {
      return a.startDate.localeCompare(b.startDate);
    }
    return (a.time || "").localeCompare(b.time || "");
  });

  // Filter events that occur starting today or are ongoing
  const todayStr = new Date().toISOString().split("T")[0];
  const upcomingEvents = sortedEvents.filter((evt) => {
    // Show if end date is today or later
    const end = evt.endDate || evt.startDate;
    return end >= todayStr;
  });

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Category Legend Card */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-3 shrink-0 transition-colors">
        {onAddEventClick && (
          <button
            onClick={onAddEventClick}
            className="w-full py-2.5 px-4 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-md shadow-blue-500/10 hover:shadow-blue-500/20 transition-all flex items-center justify-center gap-1.5 cursor-pointer border border-transparent mb-4"
          >
            <Plus className="w-4 h-4" />
            Tambah Event Baru
          </button>
        )}

        <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-1.5 transition-colors">
          <Filter className="w-3.5 h-3.5" />
          Kategori & Legenda
        </h3>

        <div className="flex flex-col gap-1.5">
          {(['Story/Event', 'Campaign', 'Gacha', 'Update', 'Live/Stream', 'Lainnya'] as EventCategory[]).map((cat) => {
            const style = CATEGORY_STYLES[cat];
            const isSelected = selectedCategories.includes(cat);
            return (
              <button
                key={cat}
                onClick={() => onToggleCategory(cat)}
                className={`flex items-center justify-between text-left p-1.5 px-2 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                  isSelected 
                    ? `${style.bg} ${style.text} ${style.border}`
                    : "bg-white dark:bg-slate-900 border-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${style.dot}`} />
                  <span>{style.label}</span>
                </div>
                {isSelected && (
                  <span className="text-[10px] opacity-75 font-semibold bg-white/60 dark:bg-slate-900/60 px-1 rounded">Aktif</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Upcoming Events List Card */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-3 flex flex-col flex-1 min-h-[300px] lg:min-h-0 transition-colors">
        <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-1.5 transition-colors">
          <Calendar className="w-3.5 h-3.5" />
          Hari Ini & Mendatang
        </h3>

        <div className="space-y-2.5 overflow-y-auto flex-1 pr-1 scrollbar-thin max-h-[500px] lg:max-h-none">
          {upcomingEvents.length > 0 ? (
            upcomingEvents.map((evt) => {
              const style = CATEGORY_STYLES[evt.category];
              return (
                <div
                  key={evt.id}
                  onClick={() => onEventClick(evt)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer hover:shadow-xs group ${style.bg} ${style.border}`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${style.bg} ${style.text} ${style.border}`}>
                      {style.label.split(" / ")[0]}
                    </span>
                    {evt.time && (
                      <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 flex items-center gap-1 transition-colors">
                        <Clock className="w-3 h-3" />
                        {evt.time}
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 leading-snug group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
                    {evt.title}
                  </h4>
                  <div className="flex items-center justify-between gap-2 mt-2 pt-2 border-t border-slate-100/40 dark:border-slate-800/40 text-[10px] text-slate-500 dark:text-slate-400 transition-colors">
                    <span className="font-medium truncate max-w-[120px]">
                      {formatIndonesianRange(evt.startDate, evt.endDate)}
                    </span>
                    <span className="flex items-center gap-1 bg-white/40 dark:bg-slate-900/40 px-1.5 py-0.5 rounded shrink-0">
                      <User className="w-2.5 h-2.5" />
                      {evt.contributor || "Anonim"}
                    </span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="py-8 text-center space-y-2">
              <AlertCircle className="w-8 h-8 text-slate-300 dark:text-slate-700 mx-auto" />
              <p className="text-xs text-slate-400 dark:text-slate-500 font-medium leading-relaxed transition-colors">
                {searchQuery || selectedCategories.length > 0
                  ? "Tidak ada event yang cocok dengan pencarian / filter Anda."
                  : "Belum ada event hari ini atau mendatang. Yuk, tambahkan event pertamamu!"}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
