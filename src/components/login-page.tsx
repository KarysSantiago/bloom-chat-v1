import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import bloomMark from "@/assets/alma-mark.png";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch, isDemoMode, normalizeRole, saveSession, type LoginResponse } from "@/lib/api";
import { notifySession } from "@/lib/session";

export function LoginPage() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [demoRole, setDemoRole] = useState<"paciente" | "medico">("paciente");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      let token: string, role;
      if (isDemoMode) {
        token = "demo-token";
        role = demoRole;
      } else {
        const res = await apiFetch<LoginResponse>("/api/v1/auth/login", {
          method: "POST",
          body: JSON.stringify({ usuario: usuario.trim().toLowerCase(), password }),
        });
        if (!res.token) throw new Error("La respuesta no incluyó token.");
        token = res.token;
        role = normalizeRole(res.rol ?? res.role);
      }
      saveSession(token, role);
      notifySession();
      toast.success("Sesión iniciada");
      void navigate({ to: role === "medico" ? "/medico" : "/" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudo iniciar sesión");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4.5rem)] items-center justify-center px-4 py-10">
      <form onSubmit={submit} className="w-full max-w-sm space-y-5 rounded-lg border bg-card p-6 shadow-soft">
        <div className="flex items-center gap-3">
          <img src={bloomMark} alt="" width={1024} height={1024} className="size-10 object-contain" />
          <div>
            <h1 className="font-display text-2xl">Bienvenida a Bloom</h1>
            <p className="text-sm text-muted-foreground">Inicia sesión para continuar</p>
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="usuario">Correo o usuario</Label>
          <Input id="usuario" value={usuario} onChange={(e) => setUsuario(e.target.value)} required autoComplete="username" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Contraseña</Label>
          <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
        </div>
        {isDemoMode && (
          <div className="flex gap-2">
            {(["paciente", "medico"] as const).map((r) => (
              <Button key={r} type="button" size="sm" variant={demoRole === r ? "default" : "secondary"} onClick={() => setDemoRole(r)}>
                Entrar como {r === "medico" ? "médico" : "paciente"}
              </Button>
            ))}
          </div>
        )}
        <Button type="submit" className="w-full" disabled={busy}>
          {busy ? "Entrando…" : "Iniciar sesión"}
        </Button>
      </form>
    </div>
  );
}
