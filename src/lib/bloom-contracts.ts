import { z } from "zod";

export const roleSchema = z.enum(["paciente", "medico"]);
export type Role = z.infer<typeof roleSchema>;
export const chatResponseSchema = z.object({
  reply: z.string(),
  subagent: z.enum(["nutricion", "salud", "memorias", "experto"]),
  toast_message: z.string().nullable().optional(),
  red_flag: z.boolean(),
});
export type ChatResponse = z.infer<typeof chatResponseSchema>;

export const dashboardSchema = z.object({
  puntaje_adherencia_general: z.number(),
  fase_ciclo: z.string(),
  actividad_total_min: z.number(),
  planes: z.array(z.object({
    nombre_medico: z.string(), especialidad: z.string(), fecha_plan: z.string(),
    puntaje_adherencia_plan: z.number(),
    objetivos: z.array(z.object({
      objetivo: z.string(), tipo: z.string(), puntaje: z.number(),
      estado: z.enum(["cumplido", "parcial", "pendiente"]),
    })),
  })),
  alimentacion_por_dia: z.array(z.object({
    fecha: z.string(), proteinas: z.number(), carbs: z.number(), grasas: z.number(),
    fibras: z.number(), calorias: z.number(), cafeina: z.number(),
  })),
  actividad_por_dia: z.array(z.object({ fecha: z.string(), tipo: z.string(), tiempo_min: z.number() })),
  animo_estres: z.array(z.object({ fecha: z.string(), estres: z.number(), animo: z.string() })),
  preguntas_pendientes_medico: z.array(z.string()),
});
export type Dashboard = z.infer<typeof dashboardSchema>;
export const memorySchema = z.object({
  id: z.union([z.string(), z.number()]), texto: z.string(), categoria: z.string(),
});
export type BloomMemory = z.infer<typeof memorySchema>;

export const planSchema = z.object({
  id_paciente: z.string().trim().min(1, "Indica el identificador de la paciente."),
  diagnostico: z.string().trim().min(1, "Indica el diagnóstico."),
  medicamentos: z.array(z.object({
    farmaco: z.string().trim().min(1), dosis: z.string().trim().min(1),
    horario: z.string().min(1), frecuencia: z.string().trim().min(1),
  })),
  suplementos: z.array(z.object({
    nombre: z.string().trim().min(1), dosis: z.string().trim().min(1), horario: z.string().min(1),
  })),
  dieta_objetivos: z.object({
    carbohidratos_porcentaje: z.number().min(0).max(100), proteinas_gramos: z.number().min(0),
    agua_litros: z.number().min(0), restricciones: z.string(),
  }),
  estilo_vida_objetivos: z.object({
    pasos_minimos_diarios: z.number().int().min(0),
    ejercicio_minutos_semana: z.number().min(0), sueno_horas: z.number().min(0).max(24),
  }),
  recomendaciones_observaciones: z.string(),
});
export type ClinicalPlan = z.infer<typeof planSchema>;

export function canCreatePlan(role: Role | null) { return role === "medico"; }