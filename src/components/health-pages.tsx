import {
  Activity,
  Apple,
  Bike,
  Brain,
  CalendarRange,
  CalendarDays,
  Check,
  CircleGauge,
  Coffee,
  Download,
  Dumbbell,
  Edit3,
  Footprints,
  HeartPulse,
  Moon,
  Plus,
  Salad,
  Smartphone,
  Trash2,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  initialMedicines,
  initialMemories,
  initialMoods,
  initialPeriods,
  readLocal,
  writeLocal,
  type Medicine,
  type Memory,
  type MoodEntry,
  type PeriodEntry,
} from "@/lib/health-data";

function Section({
  title,
  children,
  action,
}: {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <section className="py-7">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="font-display text-xl font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

type DashboardMetrics = {
  adherence: number;
  calories: number;
  protein: number;
  carbs: number;
  fiber: number;
  fats: number;
  caffeine: number;
  activity: number;
  strength: number;
  walking: number;
  yoga: number;
};

export function DashboardPage() {
  const [range, setRange] = useState("7d");
  const [editing, setEditing] = useState<string | null>(null);
  const [customRange, setCustomRange] = useState(false);
  const defaultMetrics: DashboardMetrics = {
    adherence: 86,
    calories: 1680,
    protein: 92,
    carbs: 148,
    fiber: 27,
    fats: 58,
    caffeine: 110,
    activity: 184,
    strength: 70,
    walking: 82,
    yoga: 32,
  };
  const [metrics, setMetrics] = useState<DashboardMetrics>(defaultMetrics);
  useEffect(() => {
    setMetrics(readLocal("alma-metabolic-dashboard", defaultMetrics));
  }, []);
  const update = (key: keyof typeof metrics, value: number) => {
    const next = { ...metrics, [key]: value };
    setMetrics(next);
    writeLocal("alma-metabolic-dashboard", next);
  };
  const exportReport = () => {
    const report = `RESUMEN METABÓLICO — BLOOM\n\nPeriodo analizado: ${range}\nCiclo: día 23, fase lútea\nAdherencia: ${metrics.adherence}%\nNutrición: ${metrics.calories} kcal, ${metrics.protein} g proteína, ${metrics.carbs} g carbohidratos, ${metrics.fiber} g fibra, ${metrics.fats} g grasas saludables, ${metrics.caffeine} mg cafeína\nActividad: ${metrics.activity} minutos\n\nResumen generado por la usuaria para revisión médica.`;
    const url = URL.createObjectURL(new Blob([report], { type: "text/plain" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "resumen-salud-bloom.txt";
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Resumen listo para compartir");
  };
  const periodLabel =
    range === "7d"
      ? "Últimos 7 días"
      : range === "1m"
        ? "Último mes"
        : range === "3m"
          ? "Últimos 3 meses"
          : "Rango personalizado";
  return (
    <PageFrame>
      <div className="flex flex-col gap-5 border-b pb-7 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase text-primary">Panel metabólico</p>
          <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
            Lectura clínica de tu semana
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            Señales esenciales, organizadas para revisarlas contigo y con tu profesional de salud.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Select
            value={range}
            onValueChange={(value) => {
              setRange(value);
              setCustomRange(value === "custom");
            }}
          >
            <SelectTrigger className="h-10 min-w-48 bg-card">
              <CalendarRange className="size-4" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Últimos 7 días</SelectItem>
              <SelectItem value="1m">Último mes</SelectItem>
              <SelectItem value="3m">Últimos 3 meses</SelectItem>
              <SelectItem value="custom">Rango personalizado</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={() => setEditing("resumen")}>
            <Edit3 /> Corregir datos
          </Button>
        </div>
      </div>
      {customRange && (
        <div className="mt-4 flex flex-wrap items-end gap-3 rounded-md border bg-card p-4">
          <label className="text-xs text-muted-foreground">
            Desde
            <Input type="date" className="mt-1" defaultValue="2026-09-29" />
          </label>
          <label className="text-xs text-muted-foreground">
            Hasta
            <Input type="date" className="mt-1" defaultValue="2026-10-05" />
          </label>
          <Button size="sm" onClick={() => toast.success("Rango aplicado")}>
            Aplicar
          </Button>
        </div>
      )}

      <Section title="Estado hormonal actual">
        <Button
          variant="outline"
          onClick={() => setEditing("ciclo")}
          className="h-auto w-full justify-start whitespace-normal border-l-4 border-l-blush bg-card p-0 text-left shadow-soft hover:bg-card"
        >
          <div className="grid w-full gap-5 p-5 sm:grid-cols-3 sm:p-6">
            <ClinicalStat label="Último periodo" value="12 sep 2026" icon={<CalendarDays />} />
            <ClinicalStat label="Día del ciclo" value="Día 23" icon={<CircleGauge />} />
            <ClinicalStat
              label="Fase estimada"
              value="Lútea"
              detail="Progesterona en ascenso"
              icon={<Moon />}
            />
          </div>
        </Button>
      </Section>

      <div className="grid gap-5 xl:grid-cols-12">
        <Button
          variant="outline"
          onClick={() => setEditing("adherencia")}
          className="h-auto items-stretch justify-start whitespace-normal bg-card p-0 text-left shadow-soft hover:bg-card xl:col-span-4"
        >
          <article className="w-full p-6">
            <CardTitle icon={<Check />} title="Adherencia al tratamiento" period={periodLabel} />
            <div className="mt-6 flex items-center gap-6">
              <div className="relative flex size-32 shrink-0 items-center justify-center rounded-full bg-[conic-gradient(var(--color-primary)_0_86%,var(--color-muted)_86%_100%)]">
                <div className="flex size-24 flex-col items-center justify-center rounded-full bg-card">
                  <strong className="font-display text-3xl">{metrics.adherence}%</strong>
                  <span className="text-[10px] text-muted-foreground">cumplimiento</span>
                </div>
              </div>
              <div>
                <p className="text-2xl font-semibold">12 de 14</p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">tomas completadas</p>
                <p className="mt-4 flex items-center gap-1 text-xs text-success">
                  <TrendingUp className="size-3" /> 8% sobre la semana anterior
                </p>
              </div>
            </div>
          </article>
        </Button>

        <Button
          variant="outline"
          onClick={() => setEditing("nutricion")}
          className="h-auto items-stretch justify-start whitespace-normal bg-card p-0 text-left shadow-soft hover:bg-card xl:col-span-8"
        >
          <article className="w-full p-6">
            <CardTitle icon={<Apple />} title="Nutrición diaria" period="Promedio diario" />
            <div className="mt-5 flex items-baseline gap-2">
              <strong className="font-display text-4xl">
                {metrics.calories.toLocaleString("es-MX")}
              </strong>
              <span className="text-sm text-muted-foreground">kcal</span>
              <span className="ml-auto flex items-center gap-1 text-xs text-success">
                <TrendingDown className="size-3" /> dentro del objetivo
              </span>
            </div>
            <div className="mt-6 grid gap-x-6 gap-y-4 sm:grid-cols-2">
              <MetricBar
                label="Proteínas"
                value={metrics.protein}
                target={110}
                unit="g"
                tone="primary"
              />
              <MetricBar
                label="Carbohidratos"
                value={metrics.carbs}
                target={190}
                unit="g"
                tone="blush"
              />
              <MetricBar label="Fibra" value={metrics.fiber} target={30} unit="g" tone="success" />
              <MetricBar
                label="Grasas saludables"
                value={metrics.fats}
                target={65}
                unit="g"
                tone="lavender"
              />
            </div>
            <div className="mt-6 border-t pt-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm font-medium">
                  <Coffee className="size-4 text-blush-foreground" /> Cafeína
                </span>
                <span className="text-sm">
                  <strong>{metrics.caffeine} mg</strong>{" "}
                  <span className="text-muted-foreground">/ 200 mg</span>
                </span>
              </div>
              <Progress
                value={(metrics.caffeine / 200) * 100}
                className="mt-3 bg-blush [&>div]:bg-blush-foreground"
              />
            </div>
          </article>
        </Button>

        <Button
          variant="outline"
          onClick={() => setEditing("actividad")}
          className="h-auto items-stretch justify-start whitespace-normal bg-card p-0 text-left shadow-soft hover:bg-card xl:col-span-5"
        >
          <article className="w-full p-6">
            <CardTitle icon={<Activity />} title="Actividad física" period={periodLabel} />
            <div className="mt-5 flex items-end justify-between">
              <div>
                <strong className="font-display text-4xl">{metrics.activity}</strong>
                <span className="ml-2 text-sm text-muted-foreground">minutos</span>
              </div>
              <p className="flex items-center gap-1 text-xs text-success">
                <TrendingUp className="size-3" /> +22 min
              </p>
            </div>
            <div className="mt-6 grid grid-cols-3 gap-3">
              <Discipline icon={<Dumbbell />} label="Fuerza" value={metrics.strength} />
              <Discipline icon={<Footprints />} label="Caminata" value={metrics.walking} />
              <Discipline icon={<Bike />} label="Yoga" value={metrics.yoga} />
            </div>
          </article>
        </Button>

        <Button
          variant="outline"
          onClick={() => setEditing("animo")}
          className="h-auto items-stretch justify-start whitespace-normal bg-card p-0 text-left shadow-soft hover:bg-card xl:col-span-7"
        >
          <article className="w-full p-6">
            <CardTitle icon={<Brain />} title="Ánimo y estrés" period="Últimos 7 días" />
            <div className="mt-6 grid grid-cols-7 gap-2" aria-label="Evolución semanal del estrés">
              {[
                { d: "L", v: 2, m: "Calma" },
                { d: "M", v: 3, m: "Bien" },
                { d: "M", v: 4, m: "Tensión" },
                { d: "J", v: 3, m: "Bien" },
                { d: "V", v: 2, m: "Calma" },
                { d: "S", v: 1, m: "Muy bien" },
                { d: "D", v: 2, m: "Calma" },
              ].map((day, index) => (
                <div key={index} className="text-center">
                  <div
                    className={`mx-auto flex aspect-square max-w-14 items-center justify-center rounded-md ${day.v >= 4 ? "bg-blush text-blush-foreground" : day.v === 3 ? "bg-lavender" : "bg-mint text-mint-foreground"}`}
                  >
                    <span className="text-lg font-semibold">{day.v}</span>
                  </div>
                  <p className="mt-2 text-xs font-semibold">{day.d}</p>
                  <p className="hidden text-[10px] text-muted-foreground sm:block">{day.m}</p>
                </div>
              ))}
            </div>
            <p className="mt-5 text-xs leading-5 text-muted-foreground">
              <strong className="text-foreground">Estrés promedio: 2.4/5.</strong> Se observa mejor
              recuperación hacia el fin de semana.
            </p>
          </article>
        </Button>
      </div>
      <Button
        className="fixed bottom-5 right-5 z-30 h-12 shadow-float sm:bottom-7 sm:right-7"
        onClick={exportReport}
      >
        <Download /> Compartir / Exportar con mi Médico
      </Button>
      <EditMetricDialog
        section={editing}
        onClose={() => setEditing(null)}
        metrics={metrics}
        update={update}
      />
    </PageFrame>
  );
}

function CardTitle({
  icon,
  title,
  period,
}: {
  icon: React.ReactNode;
  title: string;
  period: string;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex items-center gap-3">
        <span className="rounded-md bg-mint p-2 text-mint-foreground [&>svg]:size-5">{icon}</span>
        <h2 className="font-display text-xl font-semibold">{title}</h2>
      </div>
      <span className="text-[10px] text-muted-foreground">{period}</span>
    </div>
  );
}
function ClinicalStat({
  label,
  value,
  detail,
  icon,
}: {
  label: string;
  value: string;
  detail?: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 sm:border-r sm:last:border-0">
      <span className="mt-1 text-blush-foreground [&>svg]:size-5">{icon}</span>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="mt-1 font-display text-2xl font-semibold">{value}</p>
        {detail && <p className="mt-1 text-xs text-muted-foreground">{detail}</p>}
      </div>
    </div>
  );
}
function MetricBar({
  label,
  value,
  target,
  unit,
  tone,
}: {
  label: string;
  value: number;
  target: number;
  unit: string;
  tone: string;
}) {
  const toneClass =
    tone === "blush"
      ? "[&>div]:bg-blush-foreground"
      : tone === "lavender"
        ? "[&>div]:bg-chart-4"
        : tone === "success"
          ? "[&>div]:bg-success"
          : "";
  return (
    <div>
      <div className="mb-2 flex justify-between text-xs">
        <span>{label}</span>
        <span>
          <strong>
            {value}
            {unit}
          </strong>{" "}
          / {target}
          {unit}
        </span>
      </div>
      <Progress value={(value / target) * 100} className={toneClass} />
    </div>
  );
}
function Discipline({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-md bg-muted p-3 text-center">
      <span className="mx-auto flex size-8 items-center justify-center text-primary [&>svg]:size-5">
        {icon}
      </span>
      <p className="mt-2 text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-semibold">{value} min</p>
    </div>
  );
}
function EditMetricDialog({
  section,
  onClose,
  metrics,
  update,
}: {
  section: string | null;
  onClose: () => void;
  metrics: DashboardMetrics;
  update: (key: keyof DashboardMetrics, value: number) => void;
}) {
  const fields: Array<[keyof DashboardMetrics, string, string]> =
    section === "adherencia"
      ? [["adherence", "Adherencia", "%"]]
      : section === "nutricion"
        ? [
            ["calories", "Calorías", "kcal"],
            ["protein", "Proteínas", "g"],
            ["carbs", "Carbohidratos", "g"],
            ["fiber", "Fibra", "g"],
            ["fats", "Grasas saludables", "g"],
            ["caffeine", "Cafeína", "mg"],
          ]
        : section === "actividad"
          ? [
              ["activity", "Total", "min"],
              ["strength", "Fuerza", "min"],
              ["walking", "Caminata", "min"],
              ["yoga", "Yoga", "min"],
            ]
          : [];
  return (
    <Dialog open={section !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">
            Corregir{" "}
            {section === "nutricion"
              ? "nutrición"
              : section === "actividad"
                ? "actividad"
                : section === "adherencia"
                  ? "adherencia"
                  : "datos metabólicos"}
          </DialogTitle>
          <DialogDescription>
            Ajusta solo los datos que necesites. Los cambios se guardan en este dispositivo.
          </DialogDescription>
        </DialogHeader>
        {fields.length ? (
          <div className="grid gap-4 py-2 sm:grid-cols-2">
            {fields.map(([key, label, unit]) => (
              <label key={key} className="text-xs font-medium text-muted-foreground">
                {label}
                <div className="mt-2 flex items-center gap-2">
                  <Input
                    type="number"
                    value={metrics[key]}
                    onChange={(e) => update(key, Number(e.target.value))}
                  />
                  <span>{unit}</span>
                </div>
              </label>
            ))}
          </div>
        ) : (
          <div className="rounded-md bg-warm p-4 text-sm text-muted-foreground">
            Este bloque se ajusta desde{" "}
            {section === "ciclo"
              ? "Periodo"
              : section === "animo"
                ? "Ánimo"
                : "los módulos correspondientes"}{" "}
            para conservar su historial.
          </div>
        )}
        <DialogFooter>
          <Button
            onClick={() => {
              onClose();
              toast.success("Cambios guardados");
            }}
          >
            <Check /> Guardar cambios
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function PeriodPage() {
  const [entries, setEntries] = useState<PeriodEntry[]>(() =>
    readLocal("alma-periods", initialPeriods),
  );
  const [date, setDate] = useState("2026-10-05");
  const [symptom, setSymptom] = useState("");
  const save = () => {
    if (!date || !symptom.trim()) return;
    const next = [
      { id: Date.now(), date, symptom: symptom.trim(), intensity: "Moderada" },
      ...entries,
    ];
    setEntries(next);
    writeLocal("alma-periods", next);
    setSymptom("");
    toast.success("Periodo registrado");
  };
  const remove = (id: number) => {
    const next = entries.filter((item) => item.id !== id);
    setEntries(next);
    writeLocal("alma-periods", next);
  };
  return (
    <PageFrame>
      <PageHeading
        eyebrow="Ciclo menstrual"
        title="Tu periodo, sin perder detalle"
        description="Registra fechas y síntomas para reconocer patrones con más claridad."
      />
      <div className="grid gap-8 py-8 lg:grid-cols-[360px_1fr]">
        <section className="rounded-md border bg-card p-6 shadow-soft">
          <p className="text-xs font-semibold uppercase text-primary">Próxima estimación</p>
          <p className="mt-3 font-display text-4xl font-semibold">11 oct</p>
          <p className="mt-2 text-sm text-muted-foreground">En aproximadamente 6 días</p>
          <div className="mt-6 h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full w-4/5 rounded-full bg-blush" />
          </div>
          <p className="mt-6 text-sm font-semibold">Nuevo registro</p>
          <div className="mt-3 grid gap-3">
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              aria-label="Fecha"
            />
            <Input
              value={symptom}
              onChange={(e) => setSymptom(e.target.value)}
              placeholder="Síntoma o nota"
            />
            <Button onClick={save}>
              <Plus /> Agregar
            </Button>
          </div>
        </section>
        <Section title="Historial">
          {" "}
          <div className="grid gap-3">
            {entries.map((entry) => (
              <div key={entry.id} className="flex items-center gap-4 rounded-md border bg-card p-4">
                <span className="rounded-md bg-blush p-2 text-blush-foreground">
                  <HeartPulse className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{entry.symptom}</p>
                  <p className="text-xs text-muted-foreground">
                    {entry.date} · {entry.intensity}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => remove(entry.id)}
                  aria-label="Eliminar registro"
                >
                  <Trash2 />
                </Button>
              </div>
            ))}
          </div>
        </Section>
      </div>
    </PageFrame>
  );
}

export function MoodPage() {
  const [entries, setEntries] = useState<MoodEntry[]>(() => readLocal("alma-moods", initialMoods));
  const [mood, setMood] = useState("Tranquila");
  const [stress, setStress] = useState(3);
  const [note, setNote] = useState("");
  const save = () => {
    const next = [{ id: Date.now(), mood, stress, note, date: "Hoy" }, ...entries];
    setEntries(next);
    writeLocal("alma-moods", next);
    setNote("");
    toast.success("Estado de ánimo guardado");
  };
  const remove = (id: number) => {
    const next = entries.filter((e) => e.id !== id);
    setEntries(next);
    writeLocal("alma-moods", next);
  };
  return (
    <PageFrame>
      <PageHeading
        eyebrow="Bienestar emocional"
        title="¿Cómo estás hoy?"
        description="Una pausa breve para escuchar tu ánimo y el estrés que percibes."
      />
      <div className="grid gap-8 py-8 lg:grid-cols-[1fr_1.2fr]">
        <section>
          <h2 className="font-display text-xl font-semibold">Registrar ahora</h2>
          <div className="mt-5 rounded-md border bg-card p-6 shadow-soft">
            <p className="text-sm font-medium">Elige la emoción más cercana</p>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {["En calma", "Tranquila", "Sensible", "Cansada", "Ansiosa", "Con energía"].map(
                (item) => (
                  <Button
                    key={item}
                    variant={mood === item ? "default" : "outline"}
                    onClick={() => setMood(item)}
                  >
                    {item}
                  </Button>
                ),
              )}
            </div>
            <label className="mt-6 block text-sm font-medium">Estrés percibido: {stress}/5</label>
            <input
              type="range"
              min="1"
              max="5"
              value={stress}
              onChange={(e) => setStress(Number(e.target.value))}
              className="mt-3 w-full accent-primary"
            />
            <Input
              className="mt-5"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Añade una nota opcional"
            />
            <Button className="mt-4 w-full" onClick={save}>
              <Check /> Guardar registro
            </Button>
          </div>
        </section>
        <Section title="Historial reciente">
          <div className="grid gap-3">
            {entries.map((entry) => (
              <div key={entry.id} className="flex items-center gap-4 rounded-md border bg-card p-4">
                <div className="flex size-11 items-center justify-center rounded-full bg-lavender font-display text-lg">
                  {entry.stress}
                </div>
                <div className="flex-1">
                  <p className="font-medium">{entry.mood}</p>
                  <p className="text-xs text-muted-foreground">
                    {entry.date} · Estrés {entry.stress}/5{entry.note ? ` · ${entry.note}` : ""}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => remove(entry.id)}
                  aria-label="Eliminar estado"
                >
                  <Trash2 />
                </Button>
              </div>
            ))}
          </div>
        </Section>
      </div>
    </PageFrame>
  );
}

export function SettingsPage() {
  const [meds, setMeds] = useState<Medicine[]>(() => readLocal("alma-meds", initialMedicines));
  const [memories, setMemories] = useState<Memory[]>(() =>
    readLocal("alma-memories", initialMemories),
  );
  const [insights, setInsights] = useState(true);
  const [watch, setWatch] = useState(false);
  const [medName, setMedName] = useState("");
  const [memory, setMemory] = useState("");
  const [editingMemory, setEditingMemory] = useState<number | null>(null);
  const saveMeds = (next: Medicine[]) => {
    setMeds(next);
    writeLocal("alma-meds", next);
  };
  const saveMemories = (next: Memory[]) => {
    setMemories(next);
    writeLocal("alma-memories", next);
  };
  return (
    <PageFrame>
      <PageHeading
        eyebrow="Preferencias"
        title="Configuración del sistema"
        description="Tú controlas tus recordatorios, conexiones y lo que Bloom recuerda."
      />
      <Section title="Tratamiento activo">
        <div className="grid gap-4 md:grid-cols-2">
          <button className="rounded-md border-2 border-primary bg-card p-5 text-left shadow-soft">
            <p className="text-xs font-semibold uppercase text-primary">Activo</p>
            <p className="mt-2 font-semibold">Plan metabólico integral</p>
            <p className="mt-1 text-sm text-muted-foreground">Nutrición, movimiento y descanso</p>
          </button>
          <button className="rounded-md border bg-card p-5 text-left">
            <p className="text-xs font-semibold uppercase text-muted-foreground">Guardado</p>
            <p className="mt-2 font-semibold">Balance hormonal</p>
            <p className="mt-1 text-sm text-muted-foreground">Ciclo, síntomas y bienestar</p>
          </button>
        </div>
      </Section>
      <Section title="Medicamentos y suplementos">
        <div className="rounded-md border bg-card">
          <div className="grid gap-3 border-b p-4 sm:grid-cols-[1fr_120px_110px_auto]">
            <Input
              placeholder="Nombre"
              value={medName}
              onChange={(e) => setMedName(e.target.value)}
            />
            <Input placeholder="Dosis" id="dose" />
            <Input type="time" id="time" defaultValue="08:00" />
            <Button
              onClick={() => {
                const dose =
                  (document.getElementById("dose") as HTMLInputElement)?.value || "Sin dosis";
                const time =
                  (document.getElementById("time") as HTMLInputElement)?.value || "08:00";
                if (medName.trim()) {
                  saveMeds([...meds, { id: Date.now(), name: medName, dose, time, taken: false }]);
                  setMedName("");
                }
              }}
            >
              <Plus /> Agregar
            </Button>
          </div>
          {meds.map((med) => (
            <div key={med.id} className="flex items-center gap-3 border-b p-4 last:border-0">
              <div className="min-w-0 flex-1">
                <p className="font-medium">{med.name}</p>
                <p className="text-xs text-muted-foreground">
                  {med.dose} · {med.time}
                </p>
              </div>
              <Button
                variant={med.taken ? "secondary" : "outline"}
                size="sm"
                onClick={() => {
                  saveMeds(meds.map((m) => (m.id === med.id ? { ...m, taken: !m.taken } : m)));
                  toast.success(med.taken ? "Marcado como pendiente" : "Listo 🟢");
                }}
              >
                {med.taken ? "Listo 🟢" : "Confirmar"}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => saveMeds(meds.filter((m) => m.id !== med.id))}
                aria-label="Eliminar medicamento"
              >
                <Trash2 />
              </Button>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Conexiones e inteligencia">
        <div className="divide-y rounded-md border bg-card">
          <Setting
            icon={<Smartphone />}
            title="Sincronizar smartwatch"
            detail="Actividad, sueño y frecuencia cardiaca"
          >
            <Switch
              checked={watch}
              onCheckedChange={(v) => {
                setWatch(v);
                toast.success(v ? "Smartwatch conectado" : "Smartwatch desconectado");
              }}
            />
          </Setting>
          <Setting
            icon={<Activity />}
            title="Insights proactivos de IA"
            detail="Sugerencias basadas en tus patrones"
          >
            <Switch checked={insights} onCheckedChange={setInsights} />
          </Setting>
        </div>
      </Section>
      <Section title="Memorias de Bloom">
        <div className="rounded-md border bg-card">
          <div className="flex gap-2 border-b p-4">
            <Input
              value={memory}
              onChange={(e) => setMemory(e.target.value)}
              placeholder="Algo importante que Bloom deba recordar"
            />
            <Button
              onClick={() => {
                if (memory.trim()) {
                  saveMemories([
                    ...memories,
                    { id: Date.now(), text: memory, category: "Personal" },
                  ]);
                  setMemory("");
                }
              }}
            >
              <Plus />
              <span className="hidden sm:inline">Agregar</span>
            </Button>
          </div>
          {memories.map((item) => (
            <div key={item.id} className="flex items-center gap-3 border-b p-4 last:border-0">
              <span className="rounded-full bg-lavender px-2 py-1 text-[10px] font-semibold">
                {item.category}
              </span>
              {editingMemory === item.id ? (
                <Input
                  autoFocus
                  value={item.text}
                  onChange={(e) =>
                    saveMemories(
                      memories.map((m) => (m.id === item.id ? { ...m, text: e.target.value } : m)),
                    )
                  }
                  className="min-w-0 flex-1"
                />
              ) : (
                <p className="min-w-0 flex-1 text-sm">{item.text}</p>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEditingMemory(editingMemory === item.id ? null : item.id)}
              >
                <Edit3 /> {editingMemory === item.id ? "Listo" : "Editar"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => saveMemories(memories.filter((m) => m.id !== item.id))}
                aria-label="Eliminar memoria"
              >
                <Trash2 /> <span className="hidden sm:inline">Eliminar</span>
              </Button>
            </div>
          ))}
        </div>
      </Section>
    </PageFrame>
  );
}

export function ProfilePage() {
  const [editing, setEditing] = useState(false);
  const [profile, setProfile] = useState(() =>
    readLocal("alma-profile", {
      name: "Andrea Santiago",
      birth: "1994-03-18",
      diagnosis: "SOP con resistencia a la insulina",
      doctor: "Dra. Valeria Cruz",
    }),
  );
  const update = (key: keyof typeof profile, value: string) => {
    const next = { ...profile, [key]: value };
    setProfile(next);
    writeLocal("alma-profile", next);
  };
  return (
    <PageFrame>
      <PageHeading
        eyebrow="Tu cuenta"
        title="Mi perfil"
        description="Información general y contexto de salud que puedes corregir en cualquier momento."
        action={
          <Button variant="outline" onClick={() => setEditing((v) => !v)}>
            <Edit3 />
            {editing ? "Guardar" : "Editar"}
          </Button>
        }
      />
      <div className="grid gap-8 py-8 lg:grid-cols-[280px_1fr]">
        <aside className="rounded-md bg-primary p-6 text-primary-foreground">
          <div className="flex size-20 items-center justify-center rounded-full bg-primary-foreground/15 font-display text-3xl">
            AS
          </div>
          <h2 className="mt-5 font-display text-2xl font-semibold">{profile.name}</h2>
          <p className="mt-2 text-sm opacity-80">Perfil privado · Datos locales</p>
          <div className="mt-8 flex items-center gap-2 text-xs">
            <Check className="size-4" /> Sesión verificada localmente
          </div>
        </aside>
        <section className="rounded-md border bg-card p-6 shadow-soft">
          <h2 className="font-display text-xl font-semibold">Datos generales</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <Field
              label="Nombre"
              value={profile.name}
              editing={editing}
              onChange={(v) => update("name", v)}
            />
            <Field
              label="Fecha de nacimiento"
              value={profile.birth}
              editing={editing}
              onChange={(v) => update("birth", v)}
              type="date"
            />
            <Field
              label="Diagnóstico base"
              value={profile.diagnosis}
              editing={editing}
              onChange={(v) => update("diagnosis", v)}
            />
            <Field
              label="Profesional de referencia"
              value={profile.doctor}
              editing={editing}
              onChange={(v) => update("doctor", v)}
            />
          </div>
          <div className="mt-8 rounded-md bg-warm p-4 text-sm text-muted-foreground">
            <strong className="text-foreground">Privacidad:</strong> estos datos se guardan
            únicamente en este navegador y no son visibles públicamente.
          </div>
        </section>
      </div>
    </PageFrame>
  );
}

function Field({
  label,
  value,
  editing,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  editing: boolean;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      {editing ? (
        <Input
          className="mt-2"
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <p className="mt-2 border-b pb-3 text-sm font-medium">{value}</p>
      )}
    </label>
  );
}
function Setting({
  icon,
  title,
  detail,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  detail: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-4 p-4">
      <span className="text-primary [&>svg]:size-5">{icon}</span>
      <div className="flex-1">
        <p className="text-sm font-medium">{title}</p>
        <p className="text-xs text-muted-foreground">{detail}</p>
      </div>
      {children}
    </div>
  );
}
function PageFrame({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">{children}</div>;
}
