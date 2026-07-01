import React, { useState, useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Calendar, Clock, User, Tag, FileText, Trash2, X, Plus, Sparkles, Edit } from "lucide-react";
import { CalendarEvent, EventCategory, CATEGORY_STYLES } from "../types";
import { formatIndonesianRange, formatDateString } from "../utils";

interface EventModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDate: string | null; // YYYY-MM-DD
  selectedEvent: CalendarEvent | null;
  onAddEvent: (event: Omit<CalendarEvent, "id">) => Promise<void>;
  onDeleteEvent: (id: string) => Promise<void>;
  onEditEvent: (id: string, event: Omit<CalendarEvent, "id">) => Promise<void>;
}

export default function EventModal({
  isOpen,
  onClose,
  selectedDate,
  selectedEvent,
  onAddEvent,
  onDeleteEvent,
  onEditEvent
}: EventModalProps) {
  // Mode: 'add', 'view' or 'edit'
  const [mode, setMode] = useState<'add' | 'view' | 'edit'>('view');
  
  // Form States
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<EventCategory | "">("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [description, setDescription] = useState("");
  const [contributor, setContributor] = useState("");
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Initialize form when modal opens or state changes
  useEffect(() => {
    if (isOpen) {
      if (selectedEvent) {
        setMode('view');
        setShowDeleteConfirm(false);
      } else {
        setMode('add');
        // Reset form to default values
        setTitle("");
        setCategory("");
        setStartDate(selectedDate || "");
        setEndDate(selectedDate || "");
        setStartTime("");
        setEndTime("");
        setDescription("");
        setContributor("");
        setShowDeleteConfirm(false);
        setValidationError(null);
      }
    }
  }, [isOpen, selectedEvent, selectedDate]);

  // If Start Date changes, make sure End Date is at least the Start Date
  useEffect(() => {
    if (startDate && (!endDate || endDate < startDate)) {
      setEndDate(startDate);
    }
  }, [startDate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!title.trim()) {
      setValidationError("Nama event tidak boleh kosong!");
      return;
    }
    if (!startDate) {
      setValidationError("Tanggal mulai tidak boleh kosong!");
      return;
    }
    if (category === "") {
      setValidationError("Harap pilih Kategori Event terlebih dahulu!");
      return;
    }
    
    setIsSubmitting(true);
    try {
      let combinedTime = undefined;
      const sT = startTime.trim();
      const eT = endTime.trim();
      if (sT && eT) {
        combinedTime = `${sT} - ${eT}`;
      } else if (sT) {
        combinedTime = sT;
      } else if (eT) {
        combinedTime = eT;
      }

      const eventData = {
        title: title.trim(),
        category: category as EventCategory,
        startDate,
        endDate: endDate || startDate,
        time: combinedTime,
        description: description.trim() || undefined,
        contributor: contributor.trim() || "Anonim",
        createdAt: selectedEvent?.createdAt || new Date().toISOString()
      };

      if (mode === 'edit' && selectedEvent) {
        await onEditEvent(selectedEvent.id, eventData);
      } else {
        await onAddEvent(eventData);
      }
      onClose();
    } catch (err) {
      console.error("Error saving event:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedEvent) return;
    setIsSubmitting(true);
    try {
      await onDeleteEvent(selectedEvent.id);
      onClose();
    } catch (err) {
      console.error("Error deleting event:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div id="event-modal-container" className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Overlay Backdrop */}
          <motion.div
            id="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
          />

          {/* Modal Card */}
          <motion.div
            id="modal-card"
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: "spring", duration: 0.4 }}
            className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-100 dark:border-slate-800 z-10 flex flex-col max-h-[90vh] transition-colors"
          >
            {/* Header */}
            <div className={`p-5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800 ${
              mode === 'add' 
                ? 'bg-slate-50 dark:bg-slate-950' 
                : mode === 'edit'
                ? 'bg-amber-50/70 dark:bg-amber-950/20 border-amber-100 dark:border-amber-900/40'
                : selectedEvent ? CATEGORY_STYLES[selectedEvent.category].bg : 'bg-slate-50 dark:bg-slate-950'
            }`}>
              <div className="flex items-center gap-2">
                {mode === 'add' ? (
                  <>
                    <div className="p-2 rounded-lg bg-blue-500 text-white shadow-sm">
                      <Plus className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-lg">Tambah Event Baru</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Bantu publik memperbarui kalender</p>
                    </div>
                  </>
                ) : mode === 'edit' ? (
                  <>
                    <div className="p-2 rounded-lg bg-amber-500 text-white shadow-sm animate-pulse">
                      <Edit className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-lg">Edit Detail Event</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Sesuaikan informasi detail event ini</p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className={`p-2 rounded-lg ${selectedEvent ? CATEGORY_STYLES[selectedEvent.category].bg : 'bg-slate-100'}`}>
                      <Tag className={`w-5 h-5 ${selectedEvent ? CATEGORY_STYLES[selectedEvent.category].text : 'text-slate-600'}`} />
                    </div>
                    <div>
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${
                        selectedEvent 
                          ? `${CATEGORY_STYLES[selectedEvent.category].bg} ${CATEGORY_STYLES[selectedEvent.category].text} ${CATEGORY_STYLES[selectedEvent.category].border}`
                          : 'bg-slate-100 border-slate-200 text-slate-700'
                      }`}>
                        {selectedEvent ? CATEGORY_STYLES[selectedEvent.category].label : ""}
                      </span>
                      <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-lg mt-0.5">Detail Event</h3>
                    </div>
                  </>
                )}
              </div>
              <button
                id="modal-close-btn"
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                aria-label="Tutup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content area with Scroll */}
            <div className="p-6 overflow-y-auto flex-1">
              {mode === 'view' && selectedEvent ? (
                /* VIEW MODE */
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 leading-tight transition-colors">
                      {selectedEvent.title}
                    </h2>
                  </div>

                  <div className="space-y-4">
                    {/* Date details */}
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 mt-0.5">
                        <Calendar className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">Tanggal Event</p>
                        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                          {formatIndonesianRange(selectedEvent.startDate, selectedEvent.endDate)}
                        </p>
                      </div>
                    </div>

                    {/* Time details */}
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 mt-0.5">
                        <Clock className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">Waktu / Jam</p>
                        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                          {selectedEvent.time || "All Day (Seharian)"}
                        </p>
                      </div>
                    </div>

                    {/* Contributor details */}
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 mt-0.5">
                        <User className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">Pengirim (Kontributor)</p>
                        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                          <span>{selectedEvent.contributor || "Anonim"}</span>
                          <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-1.5 py-0.5 rounded font-normal">
                            Publik
                          </span>
                        </p>
                      </div>
                    </div>

                    {/* Description */}
                    {selectedEvent.description && (
                      <div className="flex items-start gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                        <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 mt-0.5">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div className="flex-1">
                          <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">Deskripsi / Catatan</p>
                          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 whitespace-pre-wrap leading-relaxed bg-slate-50 dark:bg-slate-950/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                            {selectedEvent.description}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Delete Confirmation Overlay */}
                  {showDeleteConfirm ? (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 space-y-3"
                    >
                      <p className="text-sm text-red-800 dark:text-red-300 font-medium">
                        Apakah Anda yakin ingin menghapus event ini? Tindakan ini tidak dapat dibatalkan karena database aktif online.
                      </p>
                      <div className="flex gap-2 justify-end">
                        <button
                          type="button"
                          onClick={() => setShowDeleteConfirm(false)}
                          className="px-3 py-1.5 text-xs font-semibold rounded-lg text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 transition-colors"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          onClick={handleDelete}
                          disabled={isSubmitting}
                          className="px-3 py-1.5 text-xs font-semibold rounded-lg text-white bg-red-600 hover:bg-red-700 transition-colors flex items-center gap-1"
                        >
                          {isSubmitting ? "Menghapus..." : "Ya, Hapus Sekarang"}
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                      <button
                        type="button"
                        onClick={() => {
                          if (selectedEvent) {
                            setTitle(selectedEvent.title);
                            setCategory(selectedEvent.category);
                            setStartDate(selectedEvent.startDate);
                            setEndDate(selectedEvent.endDate || selectedEvent.startDate);
                            setDescription(selectedEvent.description || "");
                            setContributor(selectedEvent.contributor || "");
                            if (selectedEvent.time) {
                              if (selectedEvent.time.includes(" - ")) {
                                const parts = selectedEvent.time.split(" - ");
                                setStartTime(parts[0]);
                                setEndTime(parts[1]);
                              } else {
                                setStartTime(selectedEvent.time);
                                setEndTime("");
                              }
                            } else {
                              setStartTime("");
                              setEndTime("");
                            }
                            setMode('edit');
                          }
                        }}
                        className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md shadow-blue-500/10 hover:shadow-blue-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        <Edit className="w-4 h-4" />
                        Edit Event
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowDeleteConfirm(true)}
                        className="px-3 py-2 text-xs font-semibold text-red-600 dark:text-red-400 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                        Hapus Event ini
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                /* ADD EVENT FORM MODE */
                <form id="add-event-form" onSubmit={handleSubmit} className="space-y-4">
                  {/* Title */}
                  <div>
                    <label htmlFor="event-title" className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                      Nama Event <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="event-title"
                      type="text"
                      required
                      placeholder="Contoh: Double EXP Campaign / Maintenance Update"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all bg-slate-50/50 dark:bg-slate-950/40 text-slate-700 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600"
                    />
                  </div>

                  {/* Category Selection */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                      Kategori Event <span className="text-red-500">*</span>
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {(['Gacha', 'Campaign', 'Story/Event', 'Update', 'Live/Stream', 'Lainnya'] as EventCategory[]).map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => {
                            setCategory(cat);
                            setValidationError(null);
                          }}
                          className={`flex items-center gap-2 p-2 rounded-xl text-xs font-medium border text-left transition-all ${
                            category === cat
                              ? `${CATEGORY_STYLES[cat].bg} ${CATEGORY_STYLES[cat].text} ${CATEGORY_STYLES[cat].border} ring-2 ring-blue-500/10`
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          <span className={`w-2 h-2 rounded-full ${CATEGORY_STYLES[cat].dot}`} />
                          <span>{CATEGORY_STYLES[cat].label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Dates Row */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="event-start-date" className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                        Tanggal Mulai <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="event-start-date"
                        type="date"
                        required
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all bg-slate-50/50 dark:bg-slate-950/40 text-slate-700 dark:text-slate-200"
                      />
                    </div>
                    <div>
                      <label htmlFor="event-end-date" className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                        Tanggal Selesai
                      </label>
                      <input
                        id="event-end-date"
                        type="date"
                        min={startDate}
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all bg-slate-50/50 dark:bg-slate-950/40 text-slate-700 dark:text-slate-200"
                      />
                    </div>
                  </div>

                  {/* Time / Hour Row */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="event-start-time" className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                        Jam Mulai <span className="text-slate-400 dark:text-slate-500 font-normal">(Opsional)</span>
                      </label>
                      <input
                        id="event-start-time"
                        type="text"
                        placeholder="Contoh: 12:00 WIB"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all bg-slate-50/50 dark:bg-slate-950/40 text-slate-700 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600"
                      />
                    </div>
                    <div>
                      <label htmlFor="event-end-time" className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                        Jam Selesai <span className="text-slate-400 dark:text-slate-500 font-normal">(Opsional)</span>
                      </label>
                      <input
                        id="event-end-time"
                        type="text"
                        placeholder="Contoh: 15:00 WIB"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all bg-slate-50/50 dark:bg-slate-950/40 text-slate-700 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600"
                      />
                    </div>
                  </div>

                  {/* Contributor Name */}
                  <div>
                    <label htmlFor="event-contributor" className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                      Nama Pengirim <span className="text-slate-400 dark:text-slate-500 font-normal">(Untuk apresiasi kontributor)</span>
                    </label>
                    <input
                      id="event-contributor"
                      type="text"
                      placeholder="Masukkan nama Anda (Contoh: William)"
                      value={contributor}
                      onChange={(e) => setContributor(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all bg-slate-50/50 dark:bg-slate-950/40 text-slate-700 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600"
                    />
                  </div>

                  {/* Description */}
                  <div>
                    <label htmlFor="event-description" className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                      Keterangan / Deskripsi (Opsional)
                    </label>
                    <textarea
                      id="event-description"
                      rows={3}
                      placeholder="Masukkan deskripsi event, link detail, atau info tambahan..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all bg-slate-50/50 dark:bg-slate-950/40 text-slate-700 dark:text-slate-200 resize-none placeholder-slate-400 dark:placeholder-slate-600"
                    />
                  </div>

                  {/* Validation Error Alert */}
                  {validationError && (
                    <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/40 text-red-600 dark:text-red-400 text-xs font-semibold rounded-xl flex items-center gap-2 animate-pulse">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                      {validationError}
                    </div>
                  )}

                  {/* Footer Buttons */}
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (mode === 'edit') {
                          setMode('view');
                        } else {
                          onClose();
                        }
                      }}
                      className="px-4 py-2 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl font-medium text-sm transition-all cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-5 py-2 text-white bg-blue-600 hover:bg-blue-700 rounded-xl font-medium text-sm shadow-md shadow-blue-500/10 hover:shadow-blue-500/20 transition-all flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                    >
                      {isSubmitting ? (
                        <>Menyimpan...</>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          {mode === 'edit' ? "Simpan Perubahan" : "Simpan & Publish"}
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
