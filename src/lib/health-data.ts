export type Medicine = { id: number; name: string; dose: string; time: string; taken: boolean };
export type Memory = { id: number; text: string; category: string };
export type PeriodEntry = { id: number; date: string; symptom: string; intensity: string };
export type MoodEntry = { id: number; mood: string; stress: number; note: string; date: string };

export const initialMedicines: Medicine[] = [
  { id: 1, name: "Metformina", dose: "500 mg", time: "08:00", taken: false },
  { id: 2, name: "Myo-inositol", dose: "2 g", time: "21:00", taken: true },
];

export const initialMemories: Memory[] = [
  { id: 1, text: "Prefiero desayunos salados", category: "Preferencia" },
  { id: 2, text: "La leche entera me causa inflamación", category: "Sensibilidad" },
  { id: 3, text: "Siento más antojos antes de mi periodo", category: "Patrón" },
];

export const initialPeriods: PeriodEntry[] = [
  { id: 1, date: "2026-09-12", symptom: "Cólics leves", intensity: "Leve" },
  { id: 2, date: "2026-08-14", symptom: "Fatiga", intensity: "Moderada" },
];

export const initialMoods: MoodEntry[] = [
  { id: 1, mood: "Tranquila", stress: 2, note: "Dormí bien", date: "Hoy" },
  { id: 2, mood: "Sensible", stress: 4, note: "Día con muchas juntas", date: "Ayer" },
];

export function readLocal<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const saved = window.localStorage.getItem(key);
    return saved ? (JSON.parse(saved) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeLocal<T>(key: string, value: T) {
  if (typeof window !== "undefined") window.localStorage.setItem(key, JSON.stringify(value));
}
