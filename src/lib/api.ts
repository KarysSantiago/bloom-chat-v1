import { z } from "zod";
import { chatResponseSchema, dashboardSchema, memorySchema, planSchema, roleSchema, type ClinicalPlan } from "./bloom-contracts";
import { demoChat, demoDashboard, demoMemories } from "./bloom-demo";

export const N8N_BASE_URL = (import.meta.env.VITE_N8N_BASE_URL as string | undefined)?.trim().replace(/\/+$/, "") ?? "";
export const isDemo = !N8N_BASE_URL;
export const SESSION_EXPIRED_EVENT = "bloom:session-expired";

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); this.name = "ApiError"; }
}

export function clearSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("bloom_token");
  localStorage.removeItem("bloom_role");
  window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
}

export function createApiClient(baseUrl: string, getToken: () => string | null, onUnauthorized: () => void) {
  return async function request(path: string, options: RequestInit = {}, publicRequest = false): Promise<Response> {
    const token = getToken();
    if (!publicRequest && !token) {
      onUnauthorized();
      throw new ApiError(401, "Inicia sesión para continuar.");
    }
    const headers = new Headers(options.headers);
    headers.set("Content-Type", "application/json");
    if (token) headers.set("Authorization", `Bearer ${token}`);
    const response = await fetch(`${baseUrl.replace(/\/+$/, "")}${path}`, {
      ...options, headers, signal: options.signal ?? AbortSignal.timeout(30000),
    });
    if (!response.ok) {
      const text = await response.text();
      if (response.status === 401) onUnauthorized();
      throw new ApiError(response.status, response.status === 401
        ? "Tu sesión terminó o las credenciales no son válidas. Inicia sesión de nuevo."
        : `n8n (${response.status}): ${text || response.statusText}`);
    }
    return response;
  };
}
const request = createApiClient(N8N_BASE_URL, () => typeof window === "undefined" ? null : localStorage.getItem("bloom_token"), clearSession);

const loginResponseSchema = z.object({
  token: z.string().min(1).optional(), access_token: z.string().min(1).optional(),
  rol: roleSchema.optional(), role: roleSchema.optional(),
}).transform((value, ctx) => {
  const token = value.token ?? value.access_token;
  const role = value.rol ?? value.role;
  if (!token || !role) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: "El login debe devolver token y rol (paciente o medico)." });
    return z.NEVER;
  }
  return { token, role };
});

export const api = {
  async login(identifier: string, password: string) {
    if (isDemo) throw new Error("No hay un servidor n8n configurado para iniciar sesión.");
    const credentials = identifier.includes("@") ? { email: identifier, password } : { username: identifier, password };
    const response = await request("/api/v1/auth/login", { method: "POST", body: JSON.stringify(credentials) }, true);
    return loginResponseSchema.parse(await response.json());
  },
  async chat(message: string, audio?: { data: string; mime_type: string; filename: string }) {
    if (isDemo) return demoChat();
    const response = await request("/api/v1/chat", { method: "POST", body: JSON.stringify({ message, ...(audio ? { audio } : {}) }) });
    return chatResponseSchema.parse(await response.json());
  },
  async dashboard(days: number) {
    const validDays = z.number().int().min(1).max(365).parse(days);
    if (isDemo) return demoDashboard(validDays);
    return dashboardSchema.parse(await (await request(`/api/v1/dashboard?days=${validDays}`)).json());
  },
  async memories() {
    if (isDemo) return demoMemories();
    return z.array(memorySchema).parse(await (await request("/api/v1/memories")).json());
  },
  async deleteMemory(id: string | number) {
    if (isDemo) return;
    await request(`/api/v1/memories/${encodeURIComponent(String(id))}`, { method: "DELETE" });
  },
  async doctorNotes() {
    if (isDemo) return new Blob([JSON.stringify({ modo: "ejemplo", dashboard: demoDashboard(5), memorias: demoMemories() }, null, 2)], { type: "application/json" });
    const response = await request("/api/v1/doctor-notes");
    const mime = response.headers.get("Content-Type")?.split(";")[0]?.trim();
    if (mime !== "application/pdf" && mime !== "application/json") throw new Error("n8n debe devolver un PDF o un archivo JSON para la consulta.");
    return response.blob();
  },
  async createPlan(input: ClinicalPlan) {
    const plan = planSchema.parse(input);
    if (isDemo) return { demo: true };
    await request("/api/v1/doctor/plan", { method: "POST", body: JSON.stringify(plan) });
    return { demo: false };
  },
};

export function errorMessage(error: unknown) {
  if (error instanceof z.ZodError) return "La respuesta de n8n no coincide con el contrato esperado. Revisa la configuración del flujo.";
  return error instanceof Error ? error.message : "No se pudo completar la solicitud.";
}

export async function downloadNotes() {
  const blob = await api.doctorNotes();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `bloom-resumen${isDemo ? "-ejemplo" : ""}.${blob.type.includes("pdf") ? "pdf" : "json"}`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}