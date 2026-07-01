import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { History, Plus, Edit, Trash2 } from "lucide-react";
import { ActivityLog } from "../types";

interface RecentLogsProps {
  logs: ActivityLog[];
}

export default function RecentLogs({ logs }: RecentLogsProps) {
  // Format log time to clean readable Indonesian time
  const formatLogTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      const now = new Date();
      const isToday = date.toDateString() === now.toDateString();
      const timeStr = date.toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      }) + " WIB";

      if (isToday) {
        return `Hari ini, ${timeStr}`;
      } else {
        const dayStr = date.toLocaleDateString("id-ID", {
          day: "numeric",
          month: "short",
        });
        return `${dayStr}, ${timeStr}`;
      }
    } catch (e) {
      return "Baru saja";
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-4 flex flex-col flex-1 min-h-[220px] transition-colors">
      {/* Header Log */}
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 shrink-0 transition-colors">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400">
            <History className="w-5 h-5 animate-spin-slow" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">Log Update Terbaru</h4>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">Aktivitas kontribusi publik</p>
          </div>
        </div>
        {/* Pulsing Green Live Badge */}
        <div className="flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold px-2.5 py-1 rounded-full border border-emerald-100 dark:border-emerald-900/40 uppercase tracking-wider shrink-0 transition-colors">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          Live
        </div>
      </div>

      {/* Logs Feed Container */}
      <div className={`flex-1 overflow-y-auto pr-1 space-y-3 scrollbar-thin max-h-[360px] lg:max-h-none min-h-[150px] ${logs.length === 0 ? "flex flex-col items-center justify-center" : ""}`}>
        {logs.length === 0 ? (
          <div className="text-center text-slate-400 dark:text-slate-500 text-xs flex flex-col items-center justify-center space-y-2">
            <History className="w-8 h-8 opacity-20 animate-pulse" />
            <p>Belum ada log aktivitas.</p>
          </div>
        ) : (
          <div className="relative border-l border-slate-100 dark:border-slate-800 pl-4 ml-3.5 space-y-4 py-1 transition-colors">
            <AnimatePresence initial={false}>
              {logs.map((log) => {
                // Determine icon & color based on action type
                let ActionIcon = Plus;
                let bgClass = "bg-emerald-500 text-white";
                let actionText = "menambahkan";
                let textClass = "text-emerald-700 dark:text-emerald-400";
 
                if (log.action === "edit") {
                  ActionIcon = Edit;
                  bgClass = "bg-amber-500 text-white";
                  actionText = "memperbarui";
                  textClass = "text-amber-700 dark:text-amber-400";
                } else if (log.action === "delete") {
                  ActionIcon = Trash2;
                  bgClass = "bg-red-500 text-white";
                  actionText = "menghapus";
                  textClass = "text-red-700 dark:text-red-400";
                }

                return (
                  <motion.div
                    key={log.id}
                    initial={{ opacity: 0, x: -10, y: -5 }}
                    animate={{ opacity: 1, x: 0, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.25 }}
                    className="relative group"
                  >
                    {/* Floating Left Bullet Icon */}
                    <div className={`absolute -left-[27.5px] top-0.5 p-1 rounded-full ${bgClass} shadow-sm border-2 border-white dark:border-slate-900 flex items-center justify-center z-10 transition-transform group-hover:scale-110`}>
                      <ActionIcon className="w-2.5 h-2.5" />
                    </div>

                    <div className="text-xs space-y-1">
                      {/* Contributor and Action */}
                      <div className="text-slate-600 dark:text-slate-400 leading-relaxed">
                        <span className="font-bold text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 px-1.5 py-0.5 rounded-md text-[11px] transition-colors">
                          {log.contributor}
                        </span>{" "}
                        <span className={`font-semibold ${textClass}`}>
                          {actionText}
                        </span>{" "}
                        <span className="font-medium text-slate-700 dark:text-slate-300 transition-colors">
                          &ldquo;{log.eventTitle}&rdquo;
                        </span>
                      </div>

                      {/* Timestamp */}
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium transition-colors">
                        {formatLogTime(log.timestamp)}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
