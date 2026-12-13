import { Activity, CircleCheck, CircleDashed, CircleDot, HeartPulse, MessageCircleQuestion, Pencil, Target } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from "recharts";
import { toast } from "sonner";
import { PageHeading } from "@/components/page-heading";
import { DashboardRecordEditor } from "@/components/dashboard-record-editor";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiFetch, demoDashboard, isDemoMode, type Dashboard, type Objetivo } from "@/lib/api";
import { applyReviews, replaceReviewedRecord, saveReview, type RecordGroup } from "@/lib/dashboard-review";

const estadoIcon: Record<Objetivo["estado"], React.ReactNode> = {
  cumplido: <CircleCheck className="size-4 text-success" />,
  parcial: <CircleDot className="size-4 text-primary" />,
  pendiente: <CircleDashed className="size-4 text-muted-foreground" />,
};

export function DashboardPage() {
  const [days, setDays] = useState("5");
  const [data, setData] = useState<Dashboard | null>(null);
  const [editing, setEditing] = useState<RecordGroup | null>(null);
  const demoData = useRef<Dashboard | null>(null);

  useEffect(() => {
    setEditing(null);
    setData(null);
    if (isDemoMode) {
      demoData.current ??= applyReviews(demoDashboard(Number(days)));
      setData(demoData.current);
      return;
    }
    const controller = new AbortController();
    apiFetch<Dashboard>(`/api/v1/dashboard?days=${days}`, { signal: controller.signal }).then(setData).catch((e: Error) => { if (!controller.signal.aborted) toast.error(e.message); });
    return () => controller.abort();
  }, [days]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <PageHeading
        eyebrow="Seguimiento"
        title="Tablero de adherencia"
        description="Resumen claro para ti y tu equipo médico."
        action={
          <Select value={days} onValueChange={setDays}>
            <SelectTrigger className="w-44" aria-label="Rango de días"><SelectValue /></SelectTrigger>
            <SelectContent>
              {["5", "7", "15", "30", "90"].map((d) => <SelectItem key={d} value={d}>Últimos {d} días</SelectItem>)}
            </SelectContent>
          </Select>
        }
      />
      {!data ? (
        <p className="text-sm text-muted-foreground">Cargando tablero…</p>
      ) : (
        <>
          <div className="rounded-lg border bg-lavender/30 p-4">
            <p className="text-sm font-medium">Revisión humana de tus registros</p>
            <p className="mt-1 text-sm text-muted-foreground">Usa «Editar registros» en nutrición, actividad o ánimo para revisar y corregir los datos de cada fecha. Tus correcciones se guardan en este navegador.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Kpi icon={<Target />} label="Adherencia general" value={`${data.puntaje_adherencia_general}%`}>
              <Progress value={data.puntaje_adherencia_general} className="mt-3" />
            </Kpi>
            <Kpi icon={<HeartPulse />} label="Fase del ciclo" value={data.fase_ciclo} />
            <Kpi icon={<Activity />} label="Minutos activos" value={`${data.actividad_total_min} min`} />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {data.planes.map((p) => (
              <section key={p.nombre_medico + p.fecha_plan} className="rounded-lg border bg-card p-5 shadow-soft">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="font-semibold">{p.nombre_medico}</h2>
                    <p className="text-xs text-muted-foreground">{p.especialidad} · plan del {p.fecha_plan}</p>
                  </div>
                  <span className="font-display text-2xl text-primary">{p.puntaje_adherencia_plan}%</span>
                </div>
                <ul className="mt-4 space-y-3">
                  {p.objetivos.map((o) => (
                    <li key={o.objetivo}>
                      <div className="flex items-center gap-2 text-sm">
                        {estadoIcon[o.estado]}
                        <span className="flex-1">{o.objetivo}</span>
                        <span className="text-xs text-muted-foreground">{o.tipo}</span>
                      </div>
                      <Progress value={o.puntaje} className="mt-1 h-1.5" />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <ChartCard title="Macronutrientes por día (g)" onEdit={() => setEditing("alimentacion_por_dia")}>
              <BarChart data={data.alimentacion_por_dia}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="fecha" fontSize={11} /><YAxis fontSize={11} /><Tooltip /><Legend />
                <Bar dataKey="proteinas" name="Proteínas" stackId="m" fill="var(--chart-1)" />
                <Bar dataKey="carbs" name="Carbs" stackId="m" fill="var(--chart-2)" />
                <Bar dataKey="grasas" name="Grasas" stackId="m" fill="var(--chart-3)" />
                <Bar dataKey="fibras" name="Fibra" stackId="m" fill="var(--chart-4)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartCard>
            <ChartCard title="Cafeína (mg) y calorías" onEdit={() => setEditing("alimentacion_por_dia")}>
              <LineChart data={data.alimentacion_por_dia}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="fecha" fontSize={11} /><YAxis yAxisId="c" fontSize={11} /><YAxis yAxisId="k" orientation="right" fontSize={11} /><Tooltip /><Legend />
                <Line yAxisId="c" dataKey="cafeina" name="Cafeína" stroke="var(--chart-5)" strokeWidth={2} />
                <Line yAxisId="k" dataKey="calorias" name="Calorías" stroke="var(--chart-1)" strokeWidth={2} />
              </LineChart>
            </ChartCard>
            <ChartCard title="Actividad física diaria (min)" onEdit={() => setEditing("actividad_por_dia")}>
              <BarChart data={data.actividad_por_dia}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="fecha" fontSize={11} /><YAxis fontSize={11} />
                <Tooltip formatter={(v, _n, item) => [`${v} min`, (item.payload as { tipo: string }).tipo]} />
                <Bar dataKey="tiempo_min" fill="var(--chart-2)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartCard>
            <ChartCard title="Ánimo y estrés" onEdit={() => setEditing("animo_estres")}>
              <LineChart data={data.animo_estres}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="fecha" fontSize={11} /><YAxis fontSize={11} domain={[0, 5]} /><Tooltip /><Legend />
                <Line dataKey="animo" name="Ánimo" stroke="var(--chart-1)" strokeWidth={2} />
                <Line dataKey="estres" name="Estrés" stroke="var(--chart-5)" strokeWidth={2} />
              </LineChart>
            </ChartCard>
          </div>
          <section className="rounded-lg border bg-warm/60 p-5">
            <h2 className="flex items-center gap-2 font-semibold"><MessageCircleQuestion className="size-5 text-primary" /> Preguntas para tu próxima cita</h2>
            <ul className="mt-3 list-disc space-y-1 pl-6 text-sm">
              {data.preguntas_pendientes_medico.map((q) => <li key={q}>{q}</li>)}
            </ul>
          </section>
          {editing && <DashboardRecordEditor key={editing} group={editing} data={data} demo={isDemoMode} onClose={() => setEditing(null)} onSave={(index, record) => {
            if (!isDemoMode) return;
            const updated = replaceReviewedRecord(data, editing, index, record);
            demoData.current = updated;
            saveReview(editing, record);
            setData(updated);
            setEditing(null);
            toast.success("Corrección guardada en este navegador");
          }} />}
        </>
      )}
    </div>
  );
}

function Kpi({ icon, label, value, children }: { icon: React.ReactNode; label: string; value: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-lg border bg-card p-5 shadow-soft">
      <span className="text-primary [&>svg]:size-5">{icon}</span>
      <p className="mt-2 text-xs uppercase text-muted-foreground">{label}</p>
      <p className="font-display text-3xl">{value}</p>
      {children}
    </div>
  );
}

function ChartCard({ title, children, onEdit }: { title: string; children: React.ReactElement; onEdit: () => void }) {
  return (
    <section className="rounded-lg border bg-card p-5 shadow-soft">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">{title}</h2>
        <Button variant="outline" size="sm" onClick={onEdit} aria-label={`Editar registros: ${title}`}><Pencil className="size-3.5" /> Editar registros</Button>
      </div>
      <div className="h-64"><ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer></div>
    </section>
  );
}
