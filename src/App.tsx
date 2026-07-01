import React, { useState, useEffect } from "react";
import { collection, onSnapshot, addDoc, deleteDoc, doc, updateDoc, query, orderBy, limit } from "firebase/firestore";
import { db } from "./firebase";
import { CalendarEvent, EventCategory, ActivityLog } from "./types";
import CalendarHeader from "./components/CalendarHeader";
import CalendarGrid from "./components/CalendarGrid";
import EventList from "./components/EventList";
import RecentLogs from "./components/RecentLogs";
import EventModal from "./components/EventModal";
import { Sparkles, CalendarDays, ArrowRight, BookOpen, MessageSquare, Heart, History, Trash, Plus, Edit } from "lucide-react";
import { handleFirestoreError, OperationType } from "./firestoreErrorHandler";

export default function App() {
  // Theme State (Dark / Light Mode)
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      if (saved === 'dark' || saved === 'light') return saved;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'light';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  // Calendar View State
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState<number>(today.getMonth());
  const [currentYear, setCurrentYear] = useState<number>(today.getFullYear());

  // Firestore Database State
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isConnected, setIsConnected] = useState<boolean>(false);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategories, setSelectedCategories] = useState<EventCategory[]>([]);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);

  // Subscribe to real-time updates from Firestore
  useEffect(() => {
    setLoading(true);
    const eventsCollection = collection(db, "events");
    
    const unsubscribe = onSnapshot(
      eventsCollection,
      (snapshot) => {
        const fetchedEvents: CalendarEvent[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          fetchedEvents.push({
            id: docSnap.id,
            title: data.title || "",
            category: (data.category as EventCategory) || "Lainnya",
            startDate: data.startDate || "",
            endDate: data.endDate || data.startDate || "",
            time: data.time || "",
            description: data.description || "",
            contributor: data.contributor || "Anonim",
            createdAt: data.createdAt || ""
          });
        });
        setEvents(fetchedEvents);
        setIsConnected(true);
        setLoading(false);
      },
      (error) => {
        setIsConnected(false);
        setLoading(false);
        handleFirestoreError(error, OperationType.LIST, "events");
      }
    );

    return () => unsubscribe();
  }, []);

  // Subscribe to real-time logs from Firestore
  const [logs, setLogs] = useState<ActivityLog[]>([]);

  useEffect(() => {
    const logsCollection = collection(db, "logs");
    // Query without orderBy to completely bypass Firestore index dependency
    const q = query(logsCollection, limit(50));
    
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const fetchedLogs: ActivityLog[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          fetchedLogs.push({
            id: docSnap.id,
            contributor: data.contributor || "Anonim",
            action: data.action as any || "create",
            eventTitle: data.eventTitle || "Event",
            timestamp: data.timestamp || new Date().toISOString()
          });
        });
        
        // Sort by timestamp descending in-memory
        fetchedLogs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        setLogs(fetchedLogs.slice(0, 15));
      },
      (error) => {
        console.error("Firestore logs subscription error: ", error);
      }
    );

    return () => unsubscribe();
  }, []);

  // Seeding default events if the online database is completely empty
  useEffect(() => {
    if (!loading && isConnected && events.length === 0) {
      const todayISO = new Date().toISOString().split("T")[0];
      
      const getFutureDate = (daysAhead: number) => {
        const d = new Date();
        d.setDate(d.getDate() + daysAhead);
        return d.toISOString().split("T")[0];
      };

      const defaultEvents: Omit<CalendarEvent, "id">[] = [
        {
          title: "Double Gold & XP Campaign",
          category: "Campaign",
          startDate: todayISO,
          endDate: getFutureDate(5),
          time: "Seharian",
          description: "Dapatkan bonus Double Gold dan Double EXP untuk semua misi harian dan petualangan utama!",
          contributor: "Project Manager",
          createdAt: new Date().toISOString()
        },
        {
          title: "Special Gacha Banner: Princess Pride",
          category: "Gacha",
          startDate: todayISO,
          endDate: getFutureDate(10),
          time: "12:00 WIB",
          description: "Karakter Bintang 3 Eksklusif baru kini hadir dengan peningkatan peluang! Sediakan kristalmu sekarang.",
          contributor: "Project Manager",
          createdAt: new Date().toISOString()
        },
        {
          title: "Main Story Event: Summer Oasis Voyage",
          category: "Story/Event",
          startDate: getFutureDate(2),
          endDate: getFutureDate(14),
          time: "15:00 WIB",
          description: "Jelajahi gurun pasir musim panas dan selesaikan tantangan untuk mendapatkan kostum spesial terbatas!",
          contributor: "Project Manager",
          createdAt: new Date().toISOString()
        },
        {
          title: "Server Maintenance & Patch v2.0",
          category: "Update",
          startDate: getFutureDate(1),
          endDate: getFutureDate(1),
          time: "08:00 - 13:00 WIB",
          description: "Pembaruan sistem besar-besaran untuk mengoptimalkan performa server dan rilis fitur guild terbaru. Harap logout sebelum jadwal maintenance.",
          contributor: "System Admin",
          createdAt: new Date().toISOString()
        },
        {
          title: "Official Livestream: Half Anniversary Celebration",
          category: "Live/Stream",
          startDate: getFutureDate(3),
          endDate: getFutureDate(3),
          time: "19:00 WIB",
          description: "Saksikan siaran langsung perayaan setengah tahun rilis! Ada kode redeem gratis senilai 1000 kristal.",
          contributor: "Project Manager",
          createdAt: new Date().toISOString()
        }
      ];

      defaultEvents.forEach(async (evt) => {
        try {
          await addDoc(collection(db, "events"), evt);
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, "events");
        }
      });
    }
  }, [events, loading, isConnected]);

  // Month Navigation
  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((prev) => prev - 1);
    } else {
      setCurrentMonth((prev) => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((prev) => prev + 1);
    } else {
      setCurrentMonth((prev) => prev + 1);
    }
  };

  const handleToday = () => {
    const d = new Date();
    setCurrentMonth(d.getMonth());
    setCurrentYear(d.getFullYear());
  };

  // Toggle Category Filters
  const handleToggleCategory = (category: EventCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  // Click handler on Calendar Day
  const handleDayClick = (dateString: string) => {
    setSelectedDate(dateString);
    setSelectedEvent(null);
    setIsModalOpen(true);
  };

  // Click handler on Event
  const handleEventClick = (event: CalendarEvent) => {
    setSelectedEvent(event);
    setSelectedDate(null);
    setIsModalOpen(true);
  };

  // Add Event operation
  const handleAddEvent = async (eventData: Omit<CalendarEvent, "id">) => {
    const path = "events";
    try {
      const eventsCollection = collection(db, path);
      await addDoc(eventsCollection, eventData);

      // Log activity
      await addDoc(collection(db, "logs"), {
        contributor: eventData.contributor || "Anonim",
        action: "create",
        eventTitle: eventData.title,
        timestamp: new Date().toISOString()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  };

  // Edit Event operation
  const handleEditEvent = async (id: string, eventData: Omit<CalendarEvent, "id">) => {
    const path = `events/${id}`;
    try {
      const eventDocRef = doc(db, "events", id);
      await updateDoc(eventDocRef, eventData);

      // Log activity
      await addDoc(collection(db, "logs"), {
        contributor: eventData.contributor || "Anonim",
        action: "edit",
        eventTitle: eventData.title,
        timestamp: new Date().toISOString()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  };

  // Delete Event operation
  const handleDeleteEvent = async (id: string) => {
    const path = `events/${id}`;
    try {
      const originalEvent = events.find((e) => e.id === id);
      const title = originalEvent?.title || "Event Tanpa Nama";
      const contributor = originalEvent?.contributor || "Anonim";

      const eventDocRef = doc(db, "events", id);
      await deleteDoc(eventDocRef);

      // Log activity
      await addDoc(collection(db, "logs"), {
        contributor: contributor,
        action: "delete",
        eventTitle: title,
        timestamp: new Date().toISOString()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  // Filter events locally based on search query & category toggle
  const filteredEvents = events.filter((evt) => {
    const matchesSearch = searchQuery
      ? evt.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (evt.contributor || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (evt.description || "").toLowerCase().includes(searchQuery.toLowerCase())
      : true;

    const matchesCategory = selectedCategories.length > 0
      ? selectedCategories.includes(evt.category)
      : true;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-[#0b0f19] flex flex-col font-sans transition-colors duration-250">
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 space-y-6">
        {/* Header Dashboard */}
        <CalendarHeader
          currentMonth={currentMonth}
          currentYear={currentYear}
          onPrevMonth={handlePrevMonth}
          onNextMonth={handleNextMonth}
          onToday={handleToday}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCategories={selectedCategories}
          onToggleCategory={handleToggleCategory}
          isConnected={isConnected}
          totalEvents={events.length}
          theme={theme}
          onToggleTheme={toggleTheme}
        />

        {loading ? (
          /* Loading State */
          <div className="bg-white dark:bg-slate-900 p-16 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col items-center justify-center space-y-4">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-slate-500 dark:text-slate-400 font-semibold">Mengambil jadwal event real-time...</p>
          </div>
        ) : (
          /* Main Interactive Layout */
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-stretch">
            {/* Left: Monthly Calendar Grid & Recent Logs (3/4 width on desktop) */}
            <div className="lg:col-span-3 flex flex-col gap-6">
              <CalendarGrid
                currentMonth={currentMonth}
                currentYear={currentYear}
                events={filteredEvents}
                onDayClick={handleDayClick}
                onEventClick={handleEventClick}
              />
              
              <RecentLogs logs={logs} />
            </div>

            {/* Right: Category Legend & Upcoming Timeline list (1/4 width on desktop) */}
            <div className="lg:col-span-1 flex flex-col">
              <EventList
                events={filteredEvents}
                onEventClick={handleEventClick}
                selectedCategories={selectedCategories}
                onToggleCategory={handleToggleCategory}
                searchQuery={searchQuery}
                onAddEventClick={() => {
                  setSelectedDate(today.toISOString().split("T")[0]);
                  setSelectedEvent(null);
                  setIsModalOpen(true);
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="py-6 mt-6 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 text-center text-xs text-slate-400 dark:text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-center">
          <p className="font-medium">© 2026</p>
        </div>
      </footer>

      {/* Event Modal (Detail & Create & Edit) */}
      <EventModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        selectedDate={selectedDate}
        selectedEvent={selectedEvent}
        onAddEvent={handleAddEvent}
        onDeleteEvent={handleDeleteEvent}
        onEditEvent={handleEditEvent}
      />
    </div>
  );
}
