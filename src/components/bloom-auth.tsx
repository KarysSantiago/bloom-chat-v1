import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { LockKeyhole, LogIn, Stethoscope, UserRound } from "lucide-react";
import bloomMark from "@/assets/alma-mark.png";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, clearSession, errorMessage, isDemo, SESSION_EXPIRED_EVENT } from "@/lib/api";
import { roleSchema, type Role } from "@/lib/bloom-contracts";

type AuthState = { ready: boolean; role: Role | null; login: (identifier: string, password: string) => Promise<void>; logout: () => void; selectDemoRole: (role: Role) => void };
const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [role, setRole] = useState<Role | null>(null);
  const queryClient = useQueryClient();
  useEffect(() => {
    if (isDemo) setRole("paciente");
    else {
      const token = localStorage.getItem("bloom_token");
      const savedRole = roleSchema.safeParse(localStorage.getItem("bloom_role"));
      if (token && savedRole.success) setRole(savedRole.data);
      else { localStorage.removeItem("bloom_token"); localStorage.removeItem("bloom_role"); }
    }
    setReady(true);
    const expired = () => { setRole(null); queryClient.clear(); };
    window.addEventListener(SESSION_EXPIRED_EVENT, expired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, expired);
  }, [queryClient]);
  const login = async (identifier: string, password: string) => {
    const session = await api.login(identifier.trim(), password);
    localStorage.setItem("bloom_token", session.token);
    localStorage.setItem("bloom_role", session.role);
    setRole(session.role);
  };
  const logout = () => { clearSession(); setRole(null); queryClient.clear(); };
  const selectDemoRole = (value: Role) => { if (isDemo) { queryClient.clear(); setRole(value); } };
  return <AuthContext.Provider value={{ ready, role, login, logout, selectDemoRole }}>{children}</AuthContext.Provider>;
}
export function useBloomAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("Bloom requiere AuthProvider.");
  return context;
}

export function LoginPage() {
  const { role, ready, login, selectDemoRole } = useBloomAuth();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { if (ready && role) void navigate({ to: role === "medico" ? "/medico" : "/", replace: true }); }, [role, ready, navigate]);
  return <section className="mx-auto flex min-h-[calc(100dvh-3rem)] max-w-md flex-col justify-center px-6 py-12">
    <img src={bloomMark} alt="" width={1024} height={1024} className="mb-5 size-20 object-contain" />
    <p className="text-sm font-semibold text-primary">BLOOM · SALUD METABÓLICA</p>
    <h1 className="mt-3 font-display text-4xl">Un espacio para cuidarte</h1>
    <p className="mt-3 text-sm leading-6 text-muted-foreground">{isDemo ? "Vista de ejemplo · sin acceso a datos reales." : "Inicia sesión para continuar con tu seguimiento."}</p>
    {isDemo ? <div className="mt-8 grid gap-3">
      <Button onClick={() => selectDemoRole("paciente")}><UserRound /> Ver ejemplo de paciente</Button>
      <Button variant="outline" onClick={() => selectDemoRole("medico")}><Stethoscope /> Ver ejemplo médico</Button>
    </div> : <form className="mt-8 space-y-5" onSubmit={async (event) => {
      event.preventDefault(); setBusy(true); setError("");
      try { await login(identifier, password); setPassword(""); } catch (err) { setError(errorMessage(err)); } finally { setBusy(false); }
    }}>
      <label className="block text-sm font-medium">Correo o usuario<Input className="mt-2" autoComplete="username" required value={identifier} onChange={(e) => setIdentifier(e.target.value)} /></label>
      <label className="block text-sm font-medium">Contraseña<Input className="mt-2" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button className="w-full" disabled={busy}><LogIn />{busy ? "Iniciando sesión…" : "Iniciar sesión"}</Button>
    </form>}
    <p className="mt-8 flex items-center gap-2 text-xs text-muted-foreground"><LockKeyhole className="size-4" /> Tu salud, con atención y privacidad.</p>
  </section>;
}