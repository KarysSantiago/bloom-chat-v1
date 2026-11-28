import type { BloomMemory, ChatResponse, Dashboard } from "./bloom-contracts";

// Examples are generated on demand, never stored as real patient records.
export function demoDashboard(days: number): Dashboard {
  const count = Math.max(1, Math.min(days, 365));
  const fechas = Array.from({ length: count }, (_, i) => {
    const date = new Date();
    date.setUTCDate(date.getUTCDate() - count + i + 1);
    return date.toISOString().slice(0, 10);
  });
  return {
    puntaje_adherencia_general: 85.5,
    fase_ciclo: "Lútea",
    actividad_total_min: count * 35,
    planes: [{
      nombre_medico: "Dra. Lucía Méndez", especialidad: "Endocrinología", fecha_plan: fechas[0] ?? "",
      puntaje_adherencia_plan: 87,
      objetivos: [
        { objetivo: "Seguimiento de tratamiento indicado", tipo: "medicamento", puntaje: 100, estado: "cumplido" },
        { objetivo: "Actividad física semanal", tipo: "estilo_vida", puntaje: 70, estado: "parcial" },
        { objetivo: "Revisar dudas en consulta", tipo: "consulta", puntaje: 0, estado: "pendiente" },
      ],
    }, {
      nombre_medico: "Dra. Isabel Torres", especialidad: "Nutrición clínica", fecha_plan: fechas[0] ?? "",
      puntaje_adherencia_plan: 84,
      objetivos: [{ objetivo: "Registro diario de alimentación", tipo: "nutricion", puntaje: 84, estado: "parcial" }],
    }],
    alimentacion_por_dia: fechas.map((fecha, i) => ({
      fecha, proteinas: 85 + (i % 4) * 5, carbs: 130 + (i % 3) * 12, grasas: 55 + (i % 3) * 3,
      fibras: 24 + (i % 4), calorias: 1650 + (i % 4) * 60, cafeina: 70 + (i % 3) * 25,
    })),
    actividad_por_dia: fechas.map((fecha, i) => ({ fecha, tipo: ["Caminata", "Fuerza", "Yoga"][i % 3] ?? "Caminata", tiempo_min: 25 + (i % 3) * 10 })),
    animo_estres: fechas.map((fecha, i) => ({ fecha, estres: [3, 5, 4, 2, 3][i % 5] ?? 3, animo: ["Tranquila", "Sensible", "Motivada"][i % 3] ?? "Tranquila" })),
    preguntas_pendientes_medico: ["¿Cómo revisar mis cambios de energía durante el ciclo?", "¿Conviene ajustar mis objetivos de actividad en la próxima consulta?"],
  };
}
export function demoMemories(): BloomMemory[] {
  return [
    { id: "demo-1", texto: "Prefiere desayunos salados", categoria: "Preferencia" },
    { id: "demo-2", texto: "Intolerancia a la lactosa referida", categoria: "Intolerancia" },
    { id: "demo-3", texto: "SOP en seguimiento médico", categoria: "Condición clínica" },
  ];
}
export function demoChat(): ChatResponse {
  return { reply: "Gracias por compartirlo. Esta es una respuesta de ejemplo de Bloom; tu mensaje no se ha enviado ni registrado en n8n.", subagent: "salud", toast_message: "Ejemplo de confirmación · sin registro en n8n", red_flag: false };
}