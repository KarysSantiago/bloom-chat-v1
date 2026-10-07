import { Link, useRouterState } from "@tanstack/react-router";
import {
  Bot,
  ChartNoAxesCombined,
  HeartPulse,
  Menu,
  Settings2,
  Smile,
  UserRound,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";

import bloomMark from "@/assets/alma-mark.png";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const nav = [
  { to: "/", label: "Bloom", icon: Bot },
  { to: "/dashboard", label: "Mi salud", icon: ChartNoAxesCombined },
  { to: "/periodo", label: "Periodo", icon: HeartPulse },
  { to: "/animo", label: "Ánimo", icon: Smile },
  { to: "/perfil", label: "Perfil", icon: UserRound },
  { to: "/configuracion", label: "Ajustes", icon: Settings2 },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
            <img
              src={bloomMark}
              alt=""
              width={1024}
              height={1024}
              className="size-10 object-contain"
            />
            <div>
              <p className="font-display text-xl font-semibold leading-none">bloom</p>
              <p className="mt-1 text-[10px] uppercase text-muted-foreground">Salud metabólica</p>
            </div>
          </Link>
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Navegación principal">
            {nav.map((item) => (
              <NavItem key={item.to} {...item} active={pathname === item.to} />
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-2 text-xs text-muted-foreground sm:flex">
              <span className="size-2 rounded-full bg-success" />
              Sesión privada
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setOpen((value) => !value)}
              aria-label={open ? "Cerrar menú" : "Abrir menú"}
            >
              {open ? <X /> : <Menu />}
            </Button>
          </div>
        </div>
        {open && (
          <nav
            className="grid grid-cols-3 gap-2 border-t bg-background p-3 lg:hidden"
            aria-label="Navegación móvil"
          >
            {nav.map((item) => (
              <NavItem
                key={item.to}
                {...item}
                active={pathname === item.to}
                compact
                onClick={() => setOpen(false)}
              />
            ))}
          </nav>
        )}
      </header>
      <main>{children}</main>
    </div>
  );
}

function NavItem({
  to,
  label,
  icon: Icon,
  active,
  compact,
  onClick,
}: (typeof nav)[number] & { active: boolean; compact?: boolean; onClick?: () => void }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
        active
          ? "bg-primary text-primary-foreground"
          : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
        compact && "flex-col justify-center gap-1 text-xs",
      )}
    >
      <Icon className="size-4" />
      {label}
    </Link>
  );
}
