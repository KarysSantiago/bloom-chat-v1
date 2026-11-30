import { useEffect, useState } from "react";
import { getRole, getToken, type Role } from "@/lib/api";

export function useSession() {
  const [state, setState] = useState<{ ready: boolean; token: string | null; role: Role | null }>({ ready: false, token: null, role: null });
  useEffect(() => {
    const read = () => setState({ ready: true, token: getToken(), role: getRole() });
    read();
    window.addEventListener("bloom-session", read);
    window.addEventListener("storage", read);
    return () => {
      window.removeEventListener("bloom-session", read);
      window.removeEventListener("storage", read);
    };
  }, []);
  return state;
}
export const notifySession = () => window.dispatchEvent(new Event("bloom-session"));
