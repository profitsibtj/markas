import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CalendarEvent, CATEGORY_STYLES } from "../types";
import { DAYS_SHORT_ID, generateCalendarDays, isEventOnDate, formatIndonesianDate } from "../utils";
import { Plus, X, Calendar, Sparkles } from "lucide-react";

interface CalendarGridProps {
  currentMonth: number;
  currentYear: number;
  events: CalendarEvent[];
  onDayClick: (dateString: string) => void;
  onEventClick: (event: CalendarEvent) => void;
}

export default function CalendarGrid({
  currentMonth,
  currentYear,
  events,
  onDayClick,
  onEventClick
}: CalendarGridProps) {
  const days = generateCalendarDays(currentYear, currentMonth);
  const todayStr = new Date().toISOString().split("T")[0];

  // State for Day Events Modal
  const [selectedDayEvents, setSelectedDayEvents] = useState<CalendarEvent[] | null>(null);
  const [selectedDayDate, setSelectedDayDate] = useState<string | null>(null);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden transition-colors">
      {/* Weekdays row */}
      <div className="grid grid-cols-7 bg-slate-50 dark:bg-slate-950/40 border-b border-slate-100 dark:border-slate-800 py-3 text-center transition-colors">
        {DAYS_SHORT_ID.map((day, idx) => (
          <div
            key={day}
            className={`text-xs font-bold ${
              idx === 0 ? "text-red-500" : idx === 6 ? "text-blue-500" : "text-slate-500 dark:text-slate-400"
            }`}
          >
            {day}
          </div>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 divide-x divide-y divide-slate-100 dark:divide-slate-800 bg-slate-100/10 dark:bg-slate-950/10 transition-colors">
        {days.map(({ day, month, year, isCurrentMonth, dateString }, index) => {
          // Find all events active on this date
          const dateEvents = events.filter((evt) =>
            isEventOnDate(dateString, evt.startDate, evt.endDate)
          );

          const isToday = dateString === todayStr;
          
          // Limits showing to max 3 on grid, plus "+X more" to prevent excessive vertical stretching
          const maxVisible = 3;
          const visibleEvents = dateEvents.slice(0, maxVisible);
          const hiddenCount = dateEvents.length - maxVisible;

          return (
            <div
              key={`${dateString}-${index}`}
              onClick={() => onDayClick(dateString)}
              className={`calendar-grid-cell relative p-1.5 md:p-2 bg-white dark:bg-slate-900 flex flex-col justify-between group cursor-pointer transition-all hover:bg-slate-50/50 dark:hover:bg-slate-800/40 ${
                !isCurrentMonth ? "bg-slate-50/30 text-slate-400 dark:bg-slate-950/20 dark:text-slate-600" : "text-slate-800 dark:text-slate-200"
              }`}
            >
              {/* Day header: Number & Add indicator on hover */}
              <div className="flex items-center justify-between">
                <span
                  className={`text-xs md:text-sm font-semibold flex items-center justify-center rounded-full w-6 h-6 md:w-7 md:h-7 transition-all ${
                    isToday
                      ? "bg-blue-600 text-white font-bold shadow-sm shadow-blue-500/25"
                      : !isCurrentMonth
                      ? "text-slate-400 dark:text-slate-600"
                      : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  {day}
                </span>

                {/* Micro Hover Trigger: Plus sign to add event on this date */}
                <span className="opacity-0 group-hover:opacity-100 p-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-all text-[10px] hidden md:flex items-center gap-0.5">
                  <Plus className="w-3 h-3" />
                  <span className="text-[9px] font-medium pr-0.5">Event</span>
                </span>
              </div>

              {/* Day events content container */}
              <div className="mt-1 md:mt-2 space-y-1 flex-1 flex flex-col justify-end">
                {visibleEvents.map((evt) => {
                  const style = CATEGORY_STYLES[evt.category];
                  return (
                    <div
                      key={evt.id}
                      onClick={(e) => {
                        e.stopPropagation(); // Stop opening Day Add modal
                        onEventClick(evt);
                      }}
                      className={`px-1.5 py-0.5 md:py-1 rounded-md text-[10px] md:text-xs font-medium border truncate transition-all shadow-2xs cursor-pointer flex items-center gap-1 ${style.bg} ${style.text} ${style.border}`}
                      title={`${evt.title}${evt.time ? ` (${evt.time})` : ""}`}
                    >
                      {/* Category mini dot */}
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${style.dot}`} />
                      
                      {/* Optional Event Time prefix */}
                      {evt.time && (
                        <span className="opacity-75 text-[9px] font-mono shrink-0 hidden md:inline border-r border-current pr-1">
                          {evt.time.split(" ")[0]}
                        </span>
                      )}
                      
                      <span className="truncate flex-1">{evt.title}</span>
                    </div>
                  );
                })}

                {/* More events indicator */}
                {hiddenCount > 0 && (
                  <button
                    id={`more-events-${dateString}`}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation(); // Cegah trigger day cell click (onDayClick)
                      setSelectedDayEvents(dateEvents);
                      setSelectedDayDate(dateString);
                    }}
                    className="w-full text-[9px] md:text-[10px] font-semibold text-blue-600 dark:text-blue-400 bg-blue-50/70 dark:bg-blue-950/30 hover:bg-blue-100/95 dark:hover:bg-blue-900/40 border border-blue-100 dark:border-blue-900 hover:border-blue-200 dark:hover:border-blue-800 px-1.5 py-1 rounded-md text-center transition-all cursor-pointer shadow-2xs mt-1 shrink-0 flex items-center justify-center gap-0.5"
                  >
                    + {hiddenCount} event lainnya
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Daftar Event pada Hari Tertentu */}
      <AnimatePresence>
        {selectedDayDate && selectedDayEvents && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setSelectedDayEvents(null);
                setSelectedDayDate(null);
              }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: "spring", duration: 0.3 }}
              className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-xl overflow-hidden border border-slate-100 dark:border-slate-800 z-10 flex flex-col max-h-[85vh] transition-colors"
            >
              {/* Header */}
              <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50/50 dark:from-slate-950/40 dark:to-slate-900/30 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between transition-colors">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-500/20">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm md:text-base transition-colors">
                      Event pada Tanggal Ini
                    </h3>
                    <p className="text-[11px] md:text-xs text-slate-500 dark:text-slate-400 font-medium transition-colors">
                      {formatIndonesianDate(selectedDayDate)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDayEvents(null);
                    setSelectedDayDate(null);
                  }}
                  className="p-1.5 rounded-lg text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Event list */}
              <div className="p-4 overflow-y-auto space-y-2.5 flex-1 max-h-[50vh] scrollbar-thin">
                {selectedDayEvents.map((evt) => {
                  const style = CATEGORY_STYLES[evt.category] || CATEGORY_STYLES["Lainnya"];
                  return (
                    <div
                      key={evt.id}
                      onClick={() => {
                        onEventClick(evt);
                        setSelectedDayEvents(null);
                        setSelectedDayDate(null);
                      }}
                      className={`p-3 rounded-xl border transition-all hover:translate-x-0.5 hover:shadow-sm cursor-pointer flex flex-col gap-1.5 ${style.bg} ${style.border}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold uppercase tracking-wider border shrink-0 ${style.text} ${style.border} bg-white/60 dark:bg-slate-900/60`}>
                          {style.label.split(" / ")[0]}
                        </span>
                        {evt.time && (
                          <span className="text-[10px] font-mono font-semibold text-slate-500 dark:text-slate-400 bg-white/50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 px-1.5 py-0.5 rounded">
                            {evt.time}
                          </span>
                        )}
                      </div>
                      <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm leading-snug transition-colors">
                        {evt.title}
                      </h4>
                      {evt.description && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed transition-colors">
                          {evt.description}
                        </p>
                      )}
                      <div className="flex items-center justify-between text-[10px] text-slate-400 dark:text-slate-500 font-medium pt-1.5 border-t border-slate-100/30 dark:border-slate-800/30 mt-1">
                        <span>Oleh: <strong className="text-slate-600 dark:text-slate-300">{evt.contributor || "Anonim"}</strong></span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Action Footer */}
              <div className="p-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2 transition-colors">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDayEvents(null);
                    setSelectedDayDate(null);
                  }}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl font-semibold text-xs transition-all cursor-pointer"
                >
                  Tutup
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDayClick(selectedDayDate);
                    setSelectedDayEvents(null);
                    setSelectedDayDate(null);
                  }}
                  className="px-4 py-2 text-white bg-blue-600 hover:bg-blue-700 rounded-xl font-bold text-xs shadow-md shadow-blue-500/10 hover:shadow-blue-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Tambah Event
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
