import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { Droplets, HeartHandshake, Mic, MoonStar, Salad, ShieldCheck } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import bloomMark from "@/assets/alma-mark.png";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputButton,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { Button } from "@/components/ui/button";

const CHAT_KEY = "alma-chat-v1";
const welcome: UIMessage = {
  id: "alma-welcome",
  role: "assistant",
  parts: [
    {
      type: "text",
      text: "Hola, Andrea. Soy Bloom. ¿Cómo te sientes hoy? Puedo ayudarte a registrar cómo dormiste, tu alimentación, movimiento, periodo o estado de ánimo.",
    },
  ],
};

export function ChatHub() {
  const [initialMessages] = useState<UIMessage[]>(() => {
    if (typeof window === "undefined") return [welcome];
    try {
      const value = localStorage.getItem(CHAT_KEY);
      return value ? (JSON.parse(value) as UIMessage[]) : [welcome];
    } catch {
      return [welcome];
    }
  });
  const transport = useMemo(() => new DefaultChatTransport({ api: "/api/chat" }), []);
  const { messages, sendMessage, status, stop, error } = useChat({
    id: "alma",
    messages: initialMessages,
    transport,
  });
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const busy = status === "submitted" || status === "streaming";

  useEffect(() => {
    if (typeof window !== "undefined" && messages.length)
      localStorage.setItem(CHAT_KEY, JSON.stringify(messages));
  }, [messages]);
  useEffect(() => {
    if (!busy) textareaRef.current?.focus();
  }, [busy]);
  useEffect(() => {
    if (error) toast.error(error.message || "No pude conectar con Bloom.");
  }, [error]);

  const submit = ({ text }: { text: string }) => {
    const clean = text.trim();
    if (!clean || busy) return;
    void sendMessage({ text: clean });
  };
  const quick = (text: string, confirmation: string) => {
    void sendMessage({ text });
    toast.success(confirmation);
  };

  return (
    <div className="mx-auto grid min-h-[calc(100vh-4.5rem)] max-w-7xl lg:grid-cols-[minmax(0,1fr)_320px]">
      <section className="flex min-h-[calc(100vh-4.5rem)] min-w-0 flex-col border-border lg:border-r">
        <div className="border-b px-5 py-5 sm:px-8">
          <div className="flex items-center gap-3">
            <img
              src={bloomMark}
              alt="Bloom"
              width={1024}
              height={1024}
              className="size-12 object-contain"
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-2xl font-semibold">Tu espacio con Bloom</h1>
                <span className="rounded-full bg-mint px-2 py-1 text-[10px] font-semibold text-mint-foreground">
                  EN LÍNEA
                </span>
              </div>
              <p className="text-sm text-muted-foreground">Acompañamiento cercano, sin juicios.</p>
            </div>
          </div>
        </div>
        <Conversation className="min-h-0 flex-1">
          <ConversationContent className="mx-auto w-full max-w-3xl gap-6 px-5 py-8 sm:px-8">
            {messages.map((message) => (
              <Message from={message.role} key={message.id}>
                <MessageContent>
                  {message.parts.map((part, index) =>
                    part.type === "text" ? (
                      <MessageResponse key={index}>{part.text}</MessageResponse>
                    ) : null,
                  )}
                </MessageContent>
              </Message>
            ))}
            {status === "submitted" && (
              <div className="flex items-center gap-3">
                <img
                  src={bloomMark}
                  alt=""
                  width={1024}
                  height={1024}
                  className="size-7 object-contain"
                />
                <Shimmer className="text-sm">Bloom está pensando…</Shimmer>
              </div>
            )}
          </ConversationContent>
          <ConversationScrollButton />
        </Conversation>
        <div className="border-t bg-background/95 px-4 py-4 sm:px-8">
          <div className="mx-auto max-w-3xl">
            <PromptInput onSubmit={submit} className="rounded-lg border-border bg-card shadow-soft">
              <PromptInputTextarea
                ref={textareaRef}
                aria-label="Mensaje para Bloom"
                placeholder="Cuéntame cómo te sientes o qué quieres registrar…"
                className="min-h-20"
              />
              <PromptInputFooter>
                <PromptInputTools>
                  <PromptInputButton
                    tooltip="Grabar nota de voz"
                    onClick={() =>
                      toast("La nota de voz está lista para simularse en este prototipo.")
                    }
                  >
                    <Mic />
                  </PromptInputButton>
                  <span className="hidden text-xs text-muted-foreground sm:inline">
                    Tu información se guarda en este dispositivo
                  </span>
                </PromptInputTools>
                <PromptInputSubmit status={status} onStop={stop} disabled={!busy && false} />
              </PromptInputFooter>
            </PromptInput>
            <p className="mt-2 text-center text-[11px] text-muted-foreground">
              Bloom acompaña tu bienestar, pero no reemplaza la valoración médica.
            </p>
          </div>
        </div>
      </section>
      <aside className="hidden bg-warm/60 p-6 lg:block">
        <p className="text-xs font-semibold uppercase text-muted-foreground">Registro rápido</p>
        <div className="mt-4 grid gap-3">
          <Quick
            icon={<Droplets />}
            title="Agua"
            detail="0 de 8 vasos"
            action="+ 1 vaso"
            onClick={() => quick("Tomé un vaso de agua.", "Agua registrada 🟢")}
          />
          <Quick
            icon={<Salad />}
            title="Alimentación"
            detail="Siguiente: comida"
            action="Registrar"
            onClick={() => quick("Quiero registrar mi comida.", "Registro iniciado")}
          />
          <Quick
            icon={<MoonStar />}
            title="Sueño"
            detail="7 h 20 min anoche"
            action="Editar"
            onClick={() => toast("Puedes ajustar el sueño desde Mi salud.")}
          />
        </div>
        <div className="mt-8 border-l-2 border-primary pl-4">
          <p className="text-xs font-semibold text-primary">UN PEQUEÑO RECORDATORIO</p>
          <p className="mt-2 text-sm leading-6">
            Una caminata suave después de comer puede apoyar tu respuesta de glucosa.
          </p>
        </div>
        <div className="mt-8 flex items-start gap-3 rounded-md bg-card p-4 shadow-soft">
          <ShieldCheck className="mt-0.5 size-5 text-primary" />
          <div>
            <p className="text-sm font-medium">Privado por diseño</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              Tu conversación permanece en este navegador.
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}

function Quick({
  icon,
  title,
  detail,
  action,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  detail: string;
  action: string;
  onClick: () => void;
}) {
  return (
    <div className="rounded-md border bg-card p-4 shadow-soft">
      <div className="flex items-start justify-between">
        <span className="text-primary [&>svg]:size-5">{icon}</span>
        <HeartHandshake className="size-4 text-blush-foreground" />
      </div>
      <p className="mt-3 text-sm font-semibold">{title}</p>
      <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
      <Button variant="secondary" size="sm" className="mt-3 w-full" onClick={onClick}>
        {action}
      </Button>
    </div>
  );
}
