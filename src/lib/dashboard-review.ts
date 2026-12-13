import type { Dashboard } from "@/lib/api";

export type RecordGroup = "alimentacion_por_dia" | "actividad_por_dia" | "animo_estres";
export type EditableRecord = Dashboard[RecordGroup][number];

export const recordFields: Record<RecordGroup, { key: string; label: string; max?: number; text?: boolean }[]> = {
  alimentacion_por_dia: [
    { key: "proteinas", label: "Proteínas (g)" },
    { key: "carbs", label: "Carbohidratos (g)" },
    { key: "grasas", label: "Grasas (g)" },
    { key: "fibras", label: "Fibra (g)" },
    { key: "calorias", label: "Calorías (kcal)" },
    { key: "cafeina", label: "Cafeína (mg)" },
  ],
  actividad_por_dia: [
    { key: "tipo", label: "Tipo de actividad", text: true },
    { key: "tiempo_min", label: "Tiempo (min)" },
  ],
  animo_estres: [
    { key: "animo", label: "Ánimo (0–5)", max: 5 },
    { key: "estres", label: "Estrés (0–5)", max: 5 },
  ],
};

export function reviewRecord(group: RecordGroup, original: EditableRecord, values: Record<string, string>): EditableRecord {
  const changes: Record<string, string | number> = {};
  for (const field of recordFields[group]) {
    const raw = values[field.key]?.trim() ?? "";
    if (!raw) throw new Error(`Completa ${field.label.toLowerCase()}.`);
    if (field.text) {
      changes[field.key] = raw;
    } else {
      const number = Number(raw);
      if (!Number.isFinite(number) || number < 0 || (field.max !== undefined && number > field.max)) {
        throw new Error(`${field.label}: introduce un valor entre 0 y ${field.max ?? "un número positivo"}.`);
      }
      changes[field.key] = number;
    }
  }
  return { ...original, ...changes };
}

export function replaceReviewedRecord(data: Dashboard, group: RecordGroup, index: number, record: EditableRecord): Dashboard {
  if (!data[group][index]) throw new Error("El registro ya no está disponible.");
  const updated = { ...data, [group]: data[group].map((item, i) => i === index ? record : item) };
  if (group === "actividad_por_dia") {
    updated.actividad_total_min = updated.actividad_por_dia.reduce((total, item) => total + item.tiempo_min, 0);
  }
  return updated;
}

// ---------- Persistencia mock (solo este navegador) ----------
export const REVIEW_KEY = "bloom_dashboard_reviews";
type Reviews = { [G in RecordGroup]: Record<string, EditableRecord> };

const emptyReviews = (): Reviews => ({ alimentacion_por_dia: {}, actividad_por_dia: {}, animo_estres: {} });

export function loadReviews(): Reviews {
  if (typeof window === "undefined") return emptyReviews();
  try {
    const raw = window.localStorage.getItem(REVIEW_KEY);
    if (!raw) return emptyReviews();
    return { ...emptyReviews(), ...(JSON.parse(raw) as Partial<Reviews>) };
  } catch {
    return emptyReviews();
  }
}

export function saveReview(group: RecordGroup, record: EditableRecord): void {
  if (typeof window === "undefined") return;
  const reviews = loadReviews();
  (reviews[group] as Record<string, EditableRecord>)[record.fecha] = record;
  window.localStorage.setItem(REVIEW_KEY, JSON.stringify(reviews));
}

export function applyReviews(data: Dashboard): Dashboard {
  const reviews = loadReviews();
  const updated: Dashboard = { ...data };
  for (const group of Object.keys(reviews) as RecordGroup[]) {
    const byFecha = reviews[group] as Record<string, EditableRecord>;
    (updated as unknown as Record<string, EditableRecord[]>)[group] = data[group].map((item) => byFecha[item.fecha] ?? item);
  }
  updated.actividad_total_min = updated.actividad_por_dia.reduce((total, item) => total + item.tiempo_min, 0);
  return updated;
}
