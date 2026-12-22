import { create } from "zustand";
import { persist } from "zustand/middleware";

export type StudyTab = "poems" | "schemes" | "flights" | "ear";

interface StudyStore {
  open: boolean;
  tab: StudyTab;
  poemId: string | null;
  schemeId: string | null;
  flightId: string | null;
  // The form the writer's desk is guiding, if any
  writingForm: string | null;
  // Poems this visitor has read closely, remembered on this device
  studied: string[];
  bestStreak: number;
  // Poets beaten at the chess board
  beaten: string[];
  recordWin: (poet: string) => void;
  setOpen: (open: boolean) => void;
  show: (tab: StudyTab) => void;
  openPoem: (id: string) => void;
  openScheme: (id: string) => void;
  openFlight: (id: string) => void;
  back: () => void;
  setWritingForm: (id: string | null) => void;
  toggleStudied: (id: string) => void;
  recordStreak: (n: number) => void;
}

export const useStudyStore = create<StudyStore>()(
  persist(
    (set) => ({
      open: false,
      tab: "poems",
      poemId: null,
      schemeId: null,
      flightId: null,
      writingForm: null,
      studied: [],
      bestStreak: 0,
      beaten: [],
      recordWin: (poet) => set((s) => ({ beaten: s.beaten.includes(poet) ? s.beaten : [...s.beaten, poet] })),
      setOpen: (open) => set({ open }),
      show: (tab) => set({ open: true, tab, poemId: null, schemeId: null, flightId: null }),
      // Coming in from the shelf starts fresh; inside the study it remembers the lesson or flight
      openPoem: (poemId) => set((s) => ({ open: true, tab: "poems", poemId, ...(s.open ? {} : { schemeId: null, flightId: null }) })),
      openScheme: (schemeId) => set({ open: true, tab: "schemes", schemeId, poemId: null, flightId: null }),
      openFlight: (flightId) => set({ open: true, tab: "flights", flightId, schemeId: null }),
      back: () => set((s) =>
          s.tab === "poems" && s.flightId
            ? { poemId: null, tab: "flights" }
            : s.tab === "poems" && s.schemeId
              ? { poemId: null, tab: "schemes" }
              : { poemId: null, schemeId: null, flightId: null },
        ),
      setWritingForm: (writingForm) => set({ writingForm }),
      toggleStudied: (id) => set((s) => ({ studied: s.studied.includes(id) ? s.studied.filter((x) => x !== id) : [...s.studied, id] })),
      recordStreak: (n) => set((s) => ({ bestStreak: Math.max(s.bestStreak, n) })),
    }),
    { name: "poetry-shelf-study", partialize: ({ studied, bestStreak, writingForm, beaten }) => ({ studied, bestStreak, writingForm, beaten }) },
  ),
);
