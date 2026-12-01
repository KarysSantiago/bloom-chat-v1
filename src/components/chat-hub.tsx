import { AlertTriangle, Mic, Send, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import bloomMark from "@/assets/alma-mark.png";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch, demoChat, isDemoMode, type ChatResponse } from "@/lib/api";

type Msg = { id: string; role: "user" | "assistant"; text: string; subagent?: string; red_flag?: boolean };
const CHAT_KEY = "bloom-chat-v2";
const subagentLabel: Record<string, string> = { nutricion: "Nutrición", salud: "Salud", memorias: "Memorias", experto: "Experto" };
const welcome: Msg = { id: "welcome", role: "assistant", text: "Hola, soy Bloom. ¿Cómo te sientes hoy? Puedes escribirme o enviarme una nota de voz." };

function toBase64(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1] ?? "");
    r.onerror = reject;
    r.readAsDataURL(blob);
  });
}

export function ChatHub() {
  const [messages, setMessages] = useState<Msg[]>([welcome]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [recording, setRecording] = useState(false);
  const recorder = useRef<MediaRecorder | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CHAT_KEY);
      if (saved) setMessages(JSON.parse(saved) as Msg[]);
    } catch { /* ignore */ }
  }, []);
  useEffect(() => {
    if (messages.length > 1) localStorage.setItem(CHAT_KEY, JSON.stringify(messages));
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async (payload: { message: string; audio_base64?: string; mime_type?: string }, shown: string) => {
    setMessages((m) => [...m, { id: crypto.randomUUID(), role: "user", text: shown }]);
    setBusy(true);
    try {
      const res = isDemoMode
        ? demoChat(payload.message)
        : await apiFetch<ChatResponse>("/api/v1/chat", { method: "POST", body: JSON.stringify(payload) });
      setMessages((m) => [...m, { id: crypto.randomUUID(), role: "assistant", text: res.reply, subagent: res.subagent, red_flag: res.red_flag }]);
      if (res.toast_message) toast.success(res.toast_message);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "No pude conectar con Bloom.");
    } finally {
      setBusy(false);
    }
  };

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const clean = text.trim();
    if (!clean || busy) return;
    setText("");
    void send({ message: clean }, clean);
  };

  const toggleRecording = async () => {
    if (recording) return recorder.current?.stop();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      rec.ondataavailable = (ev) => chunks.push(ev.data);
      rec.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        setRecording(false);
        const blob = new Blob(chunks, { type: rec.mimeType });
        void send({ message: "", audio_base64: await toBase64(blob), mime_type: rec.mimeType }, "🎙️ Nota de voz");
      };
      recorder.current = rec;
      rec.start();
      setRecording(true);
    } catch {
      toast.error("No se pudo acceder al micrófono.");
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4.5rem)] max-w-3xl flex-col">
      <div className="flex items-center gap-3 border-b px-5 py-5">
        <img src={bloomMark} alt="Bloom" width={1024} height={1024} className="size-12 object-contain" />
        <div>
          <h1 className="font-display text-2xl font-semibold">Tu espacio con Bloom</h1>
          <p className="text-sm text-muted-foreground">Acompañamiento cercano, sin juicios.</p>
        </div>
      </div>
      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-6">
        {messages.map((m) => (
          <div key={m.id} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
            <div className={m.role === "user" ? "max-w-[80%] rounded-lg bg-primary px-4 py-3 text-sm text-primary-foreground" : "max-w-[85%] space-y-2"}>
              {m.role === "assistant" && m.subagent && <Badge variant="secondary" className="text-[10px]">{subagentLabel[m.subagent] ?? m.subagent}</Badge>}
              {m.red_flag && (
                <div role="alert" className="flex gap-2 rounded-md border border-destructive bg-destructive/10 p-3 text-sm text-destructive">
                  <AlertTriangle className="size-5 shrink-0" />
                  <span><strong>Atención médica inmediata.</strong> Acude a urgencias o contacta a tu médico ahora.</span>
                </div>
              )}
              <p className={m.role === "assistant" ? "rounded-lg bg-card px-4 py-3 text-sm shadow-soft" : ""}>{m.text}</p>
            </div>
          </div>
        ))}
        {busy && <p className="text-sm text-muted-foreground">Bloom está pensando…</p>}
        <div ref={endRef} />
      </div>
      <form onSubmit={submit} className="border-t bg-background/95 p-4">
        <div className="flex items-end gap-2 rounded-lg border bg-card p-2 shadow-soft">
          <Textarea
            aria-label="Mensaje para Bloom"
            placeholder="Cuéntame cómo te sientes o qué quieres registrar…"
            className="min-h-14 resize-none border-0 shadow-none focus-visible:ring-0"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); } }}
          />
          <Button type="button" variant={recording ? "destructive" : "ghost"} size="icon" aria-label={recording ? "Detener grabación" : "Grabar nota de voz"} onClick={() => void toggleRecording()} disabled={busy}>
            {recording ? <Square /> : <Mic />}
          </Button>
          <Button type="submit" size="icon" aria-label="Enviar" disabled={busy || !text.trim()}><Send /></Button>
        </div>
        <p className="mt-2 text-center text-[11px] text-muted-foreground">Bloom acompaña tu bienestar, pero no reemplaza la valoración médica.</p>
      </form>
    </div>
  );
}
