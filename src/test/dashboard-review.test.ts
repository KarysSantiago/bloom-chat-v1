import { describe, expect, it } from "vitest";
import { demoDashboard } from "@/lib/api";
import { applyReviews, replaceReviewedRecord, reviewRecord, saveReview } from "@/lib/dashboard-review";

describe("Revisión humana de registros", () => {
  it("corrige solo el registro seleccionado sin cambiar la fecha ni el original", () => {
    const data = demoDashboard(5);
    const original = data.alimentacion_por_dia[0]!;
    const record = reviewRecord("alimentacion_por_dia", original, { proteinas: "91", carbs: "140", grasas: "55", fibras: "22", calorias: "1900", cafeina: "80" });
    const updated = replaceReviewedRecord(data, "alimentacion_por_dia", 0, record);
    expect(updated.alimentacion_por_dia[0]).toMatchObject({ fecha: original.fecha, calorias: 1900, cafeina: 80 });
    expect(updated.alimentacion_por_dia[1]).toEqual(data.alimentacion_por_dia[1]);
    expect(data.alimentacion_por_dia[0]?.calorias).toBe(1750);
  });
  it("refleja las correcciones de actividad en el total de minutos", () => {
    const data = demoDashboard(5);
    const record = reviewRecord("actividad_por_dia", data.actividad_por_dia[0]!, { tipo: "Yoga", tiempo_min: "60" });
    expect(replaceReviewedRecord(data, "actividad_por_dia", 0, record).actividad_total_min).toBe(235);
  });
  it("rechaza cantidades negativas y campos vacíos", () => {
    const record = demoDashboard(5).actividad_por_dia[0]!;
    expect(() => reviewRecord("actividad_por_dia", record, { tipo: "Yoga", tiempo_min: "-1" })).toThrow();
    expect(() => reviewRecord("actividad_por_dia", record, { tipo: "", tiempo_min: "30" })).toThrow();
  });
  it("mantiene ánimo y estrés dentro de la escala visible de 0 a 5", () => {
    const record = demoDashboard(5).animo_estres[0]!;
    expect(() => reviewRecord("animo_estres", record, { animo: "6", estres: "2" })).toThrow();
    expect(reviewRecord("animo_estres", record, { animo: "0", estres: "5" })).toMatchObject({ animo: 0, estres: 5 });
  });
  it("guarda la corrección mock en este navegador y la reaplica al recargar", () => {
    localStorage.clear();
    const data = demoDashboard(5);
    const original = data.alimentacion_por_dia[0]!;
    saveReview("alimentacion_por_dia", reviewRecord("alimentacion_por_dia", original, { proteinas: "91", carbs: "140", grasas: "55", fibras: "22", calorias: "1900", cafeina: "80" }));
    const reloaded = applyReviews(demoDashboard(5));
    expect(reloaded.alimentacion_por_dia[0]).toMatchObject({ fecha: original.fecha, calorias: 1900, cafeina: 80 });
    expect(reloaded.alimentacion_por_dia[1]).toEqual(data.alimentacion_por_dia[1]);
    localStorage.clear();
  });
  it("recalcula los minutos activos al reaplicar las correcciones guardadas", () => {
    localStorage.clear();
    const data = demoDashboard(5);
    saveReview("actividad_por_dia", reviewRecord("actividad_por_dia", data.actividad_por_dia[0]!, { tipo: "Yoga", tiempo_min: "60" }));
    expect(applyReviews(demoDashboard(5)).actividad_total_min).toBe(235);
    localStorage.clear();
  });
});