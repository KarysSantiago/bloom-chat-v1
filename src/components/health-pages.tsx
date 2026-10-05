import {
  Activity,
  CalendarDays,
  Check,
  ChevronRight,
  Download,
  Edit3,
  HeartPulse,
  Moon,
  Plus,
  Scale,
  Smartphone,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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

export function DashboardPage() {
  const [editing, setEditing] = useState(false);
  const [metrics, setMetrics] = useState(() =>
    readLocal("alma-metrics", { weight: "68.4", sleep: "7.3", cycle: "23", energy: "7" }),
  );
  const update = (key: keyof typeof metrics, value: string) => {
    const next = { ...metrics, [key]: value };
    setMetrics(next);
    writeLocal("alma-metrics", next);
  };
  const exportReport = () => {
    const report = `RESUMEN DE SALUD — ALMA\n\nPeso: ${metrics.weight} kg\nSueño: ${metrics.sleep} h\nDía del ciclo: ${metrics.cycle}\nEnergía: ${metrics.energy}/10\n\nResumen generado por la usuaria para revisión médica.`;
    const url = URL.createObjectURL(new Blob([report], { type: "text/plain" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "resumen-salud-alma.txt";
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Resumen listo para compartir");
  };
  const cards = [
    { key: "weight" as const, label: "Peso", unit: "kg", icon: Scale, hint: "−0.6 kg este mes" },
    {
      key: "sleep" as const,
      label: "Sueño promedio",
      unit: "h",
      icon: Moon,
      hint: "+24 min esta semana",
    },
    {
      key: "cycle" as const,
      label: "Día del ciclo",
      unit: "",
      icon: CalendarDays,
      hint: "Periodo en 6 días",
    },
    { key: "energy" as const, label: "Energía", unit: "/10", icon: Activity, hint: "Estable" },
  ];
  return (
    <PageFrame>
      <PageHeading
        eyebrow="Resumen personal"
        title="Tu salud, en perspectiva"
        description="Una lectura clara de tus señales recientes. Tú decides qué ajustar y qué compartir."
        action={
          <Button variant="outline" onClick={() => setEditing((v) => !v)}>
            <Edit3 />
            {editing ? "Terminar" : "Editar métricas"}
          </Button>
        }
      />
      <Section title="Hoy">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map(({ key, label, unit, icon: Icon, hint }) => (
            <div key={key} className="rounded-md border bg-card p-5 shadow-soft">
              <div className="flex items-center justify-between">
                <span className="rounded-md bg-mint p-2 text-mint-foreground">
                  <Icon className="size-5" />
                </span>
                <TrendingUp className="size-4 text-success" />
              </div>
              <p className="mt-5 text-sm text-muted-foreground">{label}</p>
              <div className="mt-1 flex items-end gap-1">
                {editing ? (
                  <Input
                    value={metrics[key]}
                    onChange={(e) => update(key, e.target.value)}
                    className="h-10 text-xl font-semibold"
                  />
                ) : (
                  <strong className="font-display text-3xl font-semibold">{metrics[key]}</strong>
                )}
                <span className="mb-1 text-sm text-muted-foreground">{unit}</span>
              </div>
              <p className="mt-3 text-xs text-success">{hint}</p>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Tendencias de las últimas 4 semanas">
        <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
          <div className="rounded-md border bg-card p-6">
            <div className="flex h-52 items-end gap-3" aria-label="Gráfica de bienestar">
              {[52, 68, 58, 76, 70, 84, 79, 88, 81, 90, 86, 92].map((height, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-t-sm bg-primary/25 transition-all hover:bg-primary"
                  style={{ height: `${height}%` }}
                />
              ))}
            </div>
            <div className="mt-3 flex justify-between text-xs text-muted-foreground">
              <span>Semana 1</span>
              <span>Semana 4</span>
            </div>
          </div>
          <div className="rounded-md border bg-card p-6">
            <p className="text-sm font-semibold">Patrón observado</p>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Tus niveles de energía tienden a mejorar cuando duermes más de 7 horas y registras
              movimiento ligero.
            </p>
            <Button variant="secondary" className="mt-5">
              Conversar con Alma <ChevronRight />
            </Button>
          </div>
        </div>
      </Section>
      <Button
        className="fixed bottom-5 right-5 z-30 h-12 shadow-float sm:bottom-7 sm:right-7"
        onClick={exportReport}
      >
        <Download /> Compartir / Exportar con mi Médico
      </Button>
    </PageFrame>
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
        description="Tú controlas tus recordatorios, conexiones y lo que Alma recuerda."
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
      <Section title="Memorias de Alma">
        <div className="rounded-md border bg-card">
          <div className="flex gap-2 border-b p-4">
            <Input
              value={memory}
              onChange={(e) => setMemory(e.target.value)}
              placeholder="Algo importante que Alma deba recordar"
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
              <Input
                value={item.text}
                onChange={(e) =>
                  saveMemories(
                    memories.map((m) => (m.id === item.id ? { ...m, text: e.target.value } : m)),
                  )
                }
                className="border-0 shadow-none"
              />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => saveMemories(memories.filter((m) => m.id !== item.id))}
                aria-label="Eliminar memoria"
              >
                <Trash2 />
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
