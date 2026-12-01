// Cliente REST para el backend n8n de Bloom. Si no hay VITE_N8N_BASE_URL se usa modo demo.
export const N8N_BASE_URL = (import.meta.env["VITE_N8N_BASE_URL"] as string | undefined)?.replace(/\/$/, "") ?? "";
export const isDemoMode = !N8N_BASE_URL;

export const TOKEN_KEY = "bloom_token";
export const ROLE_KEY = "bloom_role";
export type Role = "paciente" | "medico";

export function getToken() {
  return typeof window === "undefined" ? null : localStorage.getItem(TOKEN_KEY);
}
export function getRole(): Role | null {
  if (typeof window === "undefined") return null;
  const r = localStorage.getItem(ROLE_KEY);
  return r === "medico" || r === "doctor" ? "medico" : r === "paciente" ? "paciente" : null;
}
export function normalizeRole(r: unknown): Role {
  return r === "medico" || r === "doctor" ? "medico" : "paciente";
}
export function saveSession(token: string, role: Role) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(ROLE_KEY, role);
}
export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(ROLE_KEY);
}

export class UnauthorizedError extends Error {}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${N8N_BASE_URL}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${localStorage.getItem(TOKEN_KEY)}`,
      "Content-Type": "application/json",
      ...init.headers,
    },
  });
  if (res.status === 401) {
    clearSession();
    window.location.hash = "#/login";
    throw new UnauthorizedError("Tu sesión expiró. Inicia sesión de nuevo.");
  }
  if (!res.ok) throw new Error(`Error ${res.status}: ${await res.text()}`);
  const type = res.headers.get("content-type") ?? "";
  return (type.includes("application/json") ? res.json() : res.blob()) as Promise<T>;
}

// ---------- Contratos ----------
export type LoginResponse = { token: string; rol?: string; role?: string; nombre?: string };
export type ChatResponse = {
  reply: string;
  subagent: "nutricion" | "salud" | "memorias" | "experto";
  toast_message?: string;
  red_flag: boolean;
};
export type Objetivo = { objetivo: string; tipo: string; puntaje: number; estado: "cumplido" | "parcial" | "pendiente" };
export type PlanDashboard = {
  nombre_medico: string;
  especialidad: string;
  fecha_plan: string;
  puntaje_adherencia_plan: number;
  objetivos: Objetivo[];
};
export type Dashboard = {
  puntaje_adherencia_general: number;
  fase_ciclo: string;
  actividad_total_min: number;
  planes: PlanDashboard[];
  alimentacion_por_dia: { fecha: string; proteinas: number; carbs: number; grasas: number; fibras: number; calorias: number; cafeina: number }[];
  actividad_por_dia: { fecha: string; tipo: string; tiempo_min: number }[];
  animo_estres: { fecha: string; estres: number; animo: number }[];
  preguntas_pendientes_medico: string[];
};
export type Memoria = { id: string | number; content: string; memory_type: string; source?: string; tags?: string };
export type DoctorPlan = {
  id_paciente: string;
  diagnostico: string;
  medicamentos: { farmaco: string; dosis: string; horario: string; frecuencia: string }[];
  suplementos: { nombre: string; dosis: string; horario: string }[];
  dieta_objetivos: { carbohidratos_pct: number; proteinas_g: number; agua_l: number; restricciones: string };
  estilo_vida_objetivos: { pasos_minimos: number; ejercicio_min_semana: number; horas_sueno: number };
  recomendaciones_observaciones: string;
};

// ---------- Datos demo (misma estructura) ----------
const fechas = (n: number) =>
  Array.from({ length: n }, (_, i) => `2026-11-${String(26 + i - (n - 5)).padStart(2, "0")}`);

export function demoDashboard(days: number): Dashboard {
  const f = fechas(Math.min(days, 5));
  return {
    puntaje_adherencia_general: 85.5,
    fase_ciclo: "Lútea",
    actividad_total_min: 210,
    planes: [
      {
        nombre_medico: "Dra. Laura Méndez",
        especialidad: "Endocrinología",
        fecha_plan: "2026-11-10",
        puntaje_adherencia_plan: 88,
        objetivos: [
          { objetivo: "Metformina 500 mg con desayuno", tipo: "medicamento", puntaje: 100, estado: "cumplido" },
          { objetivo: "Myo-inositol 2 g por la noche", tipo: "suplemento", puntaje: 70, estado: "parcial" },
          { objetivo: "7 h de sueño", tipo: "estilo_vida", puntaje: 40, estado: "pendiente" },
        ],
      },
      {
        nombre_medico: "Lic. Sofía Ruiz",
        especialidad: "Nutrición",
        fecha_plan: "2026-11-18",
        puntaje_adherencia_plan: 82,
        objetivos: [
          { objetivo: "Proteína 90 g al día", tipo: "dieta", puntaje: 85, estado: "cumplido" },
          { objetivo: "Carbohidratos ≤ 40%", tipo: "dieta", puntaje: 65, estado: "parcial" },
        ],
      },
    ],
    alimentacion_por_dia: f.map((fecha, i) => ({
      fecha, proteinas: 80 + i * 4, carbs: 140 - i * 6, grasas: 55 + (i % 2) * 6, fibras: 22 + i, calorias: 1750 + i * 40, cafeina: [120, 180, 90, 210, 140][i] ?? 120,
    })),
    actividad_por_dia: f.map((fecha, i) => ({ fecha, tipo: ["Caminata", "Fuerza", "Yoga", "Caminata", "Fuerza"][i] ?? "Caminata", tiempo_min: [35, 50, 30, 45, 50][i] ?? 30 })),
    animo_estres: f.map((fecha, i) => ({ fecha, estres: [3, 4, 2, 3, 2][i] ?? 3, animo: [4, 3, 4, 4, 5][i] ?? 4 })),
    preguntas_pendientes_medico: [
      "¿Puedo tomar café en fase lútea?",
      "¿Debo ajustar la metformina si tengo náuseas?",
    ],
  };
}

export const demoMemories: Memoria[] = [
  { id: 1, content: "Intolerancia a la lactosa entera", memory_type: "intolerancia" },
  { id: 2, content: "Prefiere desayunos salados", memory_type: "preferencia" },
  { id: 3, content: "Resistencia a la insulina diagnosticada", memory_type: "condicion_clinica" },
];

export function demoChat(message: string): ChatResponse {
  const m = message.toLowerCase();
  if (/(dolor (fuerte|intenso)|desmay|sangrado abundante)/.test(m))
    return { reply: "Lo que describes requiere atención médica inmediata.", subagent: "experto", red_flag: true };
  if (/(com|desayun|cen|agua|café)/.test(m))
    return { reply: "¡Anotado! Gracias por compartir tu alimentación.", subagent: "nutricion", toast_message: "Registro guardado: alimentación", red_flag: false };
  return { reply: "Gracias por contarme. Estoy aquí para acompañarte (modo demo).", subagent: "salud", red_flag: false };
}
