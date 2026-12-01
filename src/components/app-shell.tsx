import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { BookHeart, Bot, ChartNoAxesCombined, LogOut, Menu, Stethoscope, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import bloomMark from "@/assets/alma-mark.png";
import { Button } from "@/components/ui/button";
import { clearSession, isDemoMode } from "@/lib/api";
import { notifySession, useSession } from "@/lib/session";
import { cn } from "@/lib/utils";

const nav = [
  { to: "/", label: "Chat", icon: Bot },
  { to: "/dashboard", label: "Tablero", icon: ChartNoAxesCombined },
  { to: "/memorias", label: "Memorias", icon: BookHeart },
  { to: "/medico", label: "Portal médico", icon: Stethoscope },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const { ready, token, role } = useSession();
  const onLogin = pathname === "/login";

  useEffect(() => {
    if (ready && !token && !onLogin) void navigate({ to: "/login" });
  }, [ready, token, onLogin, navigate]);

  const items = nav.filter((i) => (role === "medico" ? i.to !== "/" : i.to !== "/medico"));
  const logout = () => { clearSession(); notifySession(); void navigate({ to: "/login" }); };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {isDemoMode && (
        <div className="bg-lavender px-4 py-1.5 text-center text-xs text-foreground">
          Modo sin conexión a n8n (configura VITE_N8N_BASE_URL)
        </div>
      )}
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
            <img src={bloomMark} alt="" width={1024} height={1024} className="size-10 object-contain" />
            <div>
              <p className="font-display text-xl font-semibold leading-none">bloom</p>
              <p className="mt-1 text-[10px] uppercase text-muted-foreground">Salud metabólica</p>
            </div>
          </Link>
          {token && (
            <>
              <nav className="hidden items-center gap-1 lg:flex" aria-label="Navegación principal">
                {items.map((i) => <NavItem key={i.to} {...i} active={pathname === i.to} />)}
              </nav>
              <div className="flex items-center gap-2">
                <span className="hidden text-xs text-muted-foreground sm:inline">{role === "medico" ? "Médico" : "Paciente"}</span>
                <Button variant="ghost" size="icon" aria-label="Cerrar sesión" onClick={logout}><LogOut /></Button>
                <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setOpen((v) => !v)} aria-label={open ? "Cerrar menú" : "Abrir menú"}>
                  {open ? <X /> : <Menu />}
                </Button>
              </div>
            </>
          )}
        </div>
        {open && token && (
          <nav className="grid grid-cols-3 gap-2 border-t bg-background p-3 lg:hidden" aria-label="Navegación móvil">
            {items.map((i) => <NavItem key={i.to} {...i} active={pathname === i.to} compact onClick={() => setOpen(false)} />)}
          </nav>
        )}
      </header>
      <main>{ready && (token || onLogin) ? children : null}</main>
    </div>
  );
}

function NavItem({ to, label, icon: Icon, active, compact, onClick }: (typeof nav)[number] & { active: boolean; compact?: boolean; onClick?: () => void }) {
  return (
    <Link to={to} onClick={onClick} className={cn(
      "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
      active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
      compact && "flex-col justify-center gap-1 text-xs",
    )}>
      <Icon className="size-4" />{label}
    </Link>
  );
}
