import { useEffect, useRef, useState } from "react";
import { AlertTriangle, AudioLines, Mic, Paperclip, Send, Square, X } from "lucide-react";
import { toast } from "sonner";
import bloomMark from "@/assets/alma-mark.png";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { api, errorMessage, isDemo } from "@/lib/api";
import type { ChatResponse } from "@/lib/bloom-contracts";

type ChatMessage = { role: "user" | "assistant"; text: string; response?: ChatResponse; audioName?: string };
const subagentNames = { nutricion: "Nutrición", salud: "Salud", memorias: "Memorias", experto: "Experto" };

async function audioPayload(file: File) {
  const data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("No se pudo leer el audio."));
    reader.onload = () => {
      const encoded = typeof reader.result === "string" ? reader.result.split(",")[1] : undefined;
      if (!encoded) reject(new Error("El archivo de audio está vacío.")); else resolve(encoded);
    };
    reader.readAsDataURL(file);
  });
  return { data, mime_type: file.type || "audio/webm", filename: file.name };
}

export function BloomChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([{ role: "assistant", text: "Hola, soy Bloom. ¿Cómo te sientes hoy?" }]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [audio, setAudio] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState("");
  const [recording, setRecording] = useState(false);
  const [startingMic, setStartingMic] = useState(false);
  const recorder = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mounted = useRef(true);
  const fileInput = useRef<HTMLInputElement>(null);
  const bottom = useRef<HTMLDivElement>(null);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; recorder.current?.stop(); streamRef.current?.getTracks().forEach((track) => track.stop()); };
  }, []);
  useEffect(() => {
    if (!audio) { setAudioUrl(""); return; }
    const url = URL.createObjectURL(audio); setAudioUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [audio]);
  useEffect(() => { bottom.current?.scrollIntoView({ behavior: "auto", block: "nearest" }); }, [messages, busy]);
  const selectAudio = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("audio/")) { toast.error("Selecciona un archivo de audio."); return; }
    setAudio(file);
  };
  const record = async () => {
    if (recording) { recorder.current?.stop(); return; }
    setStartingMic(true);
    try {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") throw new Error("Este navegador no permite grabar. Puedes adjuntar un archivo de audio.");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mounted.current) { stream.getTracks().forEach((track) => track.stop()); return; }
      streamRef.current = stream;
      const current = new MediaRecorder(stream); recorder.current = current;
      const chunks: BlobPart[] = [];
      current.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
      current.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        recorder.current = null;
        if (!mounted.current) return;
        setRecording(false);
        const blob = new Blob(chunks, { type: current.mimeType || "audio/webm" });
        if (blob.size) setAudio(new File([blob], `nota-bloom.${blob.type.includes("mp4") ? "m4a" : "webm"}`, { type: blob.type }));
      };
      current.onerror = () => { stream.getTracks().forEach((track) => track.stop()); setRecording(false); toast.error("No se pudo grabar el audio."); };
      current.start(); setRecording(true);
    } catch (err) { toast.error(errorMessage(err)); } finally { if (mounted.current) setStartingMic(false); }
  };
  const send = async () => {
    if (busy || recording || (!text.trim() && !audio)) return;
    const clean = text.trim(); const attachment = audio;
    setBusy(true); setError("");
    try {
      const payload = attachment ? await audioPayload(attachment) : undefined;
      const response = await api.chat(clean, payload);
      setMessages((previous) => [...previous, { role: "user", text: clean, ...(attachment ? { audioName: attachment.name } : {}) }, { role: "assistant", text: response.reply, response }]);
      setText(""); setAudio(null);
      if (response.toast_message) toast(response.toast_message);
    } catch (err) { const message = errorMessage(err); setError(message); toast.error(message); } finally { setBusy(false); }
  };
  return <div className="mx-auto flex min-h-[calc(100dvh-4.5rem)] max-w-4xl flex-col">
    <div className="flex items-center gap-3 border-b px-4 py-5 sm:px-6">
      <img src={bloomMark} alt="" width={1024} height={1024} className="size-12 shrink-0 object-contain" />
      <div><h1 className="font-display text-2xl sm:text-3xl">Tu espacio con Bloom</h1><p className="mt-1 text-sm text-muted-foreground">Salud metabólica · SOMP / SOP</p></div>
    </div>
    <div role="log" aria-label="Conversación con Bloom" aria-live="polite" className="flex-1 space-y-6 px-4 py-8 sm:px-6">
      {messages.map((message, i) => <div key={i} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
        <div className={`max-w-[90%] rounded-lg p-4 sm:max-w-[80%] ${message.role === "user" ? "bg-primary text-primary-foreground" : "border bg-card"}`}>
          {message.response && <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-primary"><span className="size-1.5 rounded-full bg-primary" /> Bloom · {subagentNames[message.response.subagent]}</p>}
          {message.audioName && <p className="mb-1 flex items-center gap-2 break-all text-sm"><AudioLines className="size-4 shrink-0" />{message.audioName}</p>}
          <p className="whitespace-pre-wrap break-words text-sm leading-7">{message.text}</p>
          {message.response?.red_flag && <div role="alert" className="mt-4 border-l-4 border-destructive bg-destructive/10 p-4 text-foreground"><p className="flex items-center gap-2 font-semibold text-destructive"><AlertTriangle className="size-5 shrink-0" /> Atención médica inmediata</p><p className="mt-2 text-sm leading-6">Busca atención médica inmediata. Si estás en peligro o tus síntomas son intensos, llama al servicio de emergencias de tu localidad. No esperes una respuesta del chat.</p></div>}
        </div>
      </div>)}
      {busy && <p role="status" className="text-sm text-muted-foreground">Bloom está respondiendo…</p>}
      <div ref={bottom} />
    </div>
    <form className="sticky bottom-0 border-t bg-background px-4 py-4 sm:px-6" onSubmit={(e) => { e.preventDefault(); void send(); }}>
      {error && <p role="alert" className="mb-3 break-words text-sm text-destructive">{error}</p>}
      {audio && <div className="mb-3 flex min-w-0 items-center gap-2 rounded-md bg-muted p-3"><div className="min-w-0 flex-1"><p className="truncate text-xs">{audio.name}</p>{audioUrl && <audio className="mt-2 h-9 w-full" controls src={audioUrl} />}</div><Button type="button" variant="ghost" size="icon" aria-label="Quitar audio" disabled={busy} onClick={() => setAudio(null)}><X /></Button></div>}
      <div className="rounded-lg border bg-card p-2 shadow-soft">
        <Textarea aria-label="Mensaje para Bloom" placeholder="Cuéntame cómo te sientes…" className="min-h-20 resize-none border-0 shadow-none" value={text} disabled={busy} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void send(); } }} />
        <div className="flex items-center justify-between gap-3 p-1">
          <div className="flex items-center gap-1"><Button type="button" variant={recording ? "destructive" : "ghost"} size="icon" title={recording ? "Detener grabación" : "Grabar audio"} aria-label={recording ? "Detener grabación" : "Grabar audio"} disabled={busy || startingMic} onClick={() => void record()}>{recording ? <Square /> : <Mic />}</Button><Button type="button" variant="ghost" size="icon" title="Adjuntar audio" aria-label="Adjuntar audio" disabled={busy || recording} onClick={() => fileInput.current?.click()}><Paperclip /></Button>{recording && <span role="status" className="text-xs text-destructive">Grabando…</span>}</div>
          <input ref={fileInput} className="hidden" type="file" accept="audio/*" aria-label="Archivo de audio" onChange={(e) => { selectAudio(e.target.files?.[0]); e.target.value = ""; }} />
          <Button aria-label="Enviar mensaje" size="icon" disabled={busy || recording || startingMic || (!text.trim() && !audio)}><Send /></Button>
        </div>
      </div>
      <p className="mt-3 text-center text-[11px] leading-5 text-muted-foreground">{isDemo ? "Ejemplo sin conexión · no se guardan registros en n8n." : "Los mensajes y audios se envían a tu servicio n8n."} Bloom no sustituye la atención médica.</p>
    </form>
  </div>;
}