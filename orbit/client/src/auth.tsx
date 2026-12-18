import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { api } from "./api";

type U = { id: string; name: string; email: string };
type AuthContext = {
  user: U | null;
  loading: boolean;
  authenticate: (mode: "login" | "signup", body: object) => Promise<void>;
  logout: () => void;
};
const Ctx = createContext<AuthContext | null>(null);
export const useAuth = () => {
  const value = useContext(Ctx);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<U | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const clearSession = () => {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      setUser(null);
    };
    window.addEventListener("orbit:unauthorized", clearSession);

    // Remove tokens/user objects created by the old demo implementation.
    if (localStorage.getItem("demo") === "1" || localStorage.getItem("token") === "demo") {
      localStorage.removeItem("demo");
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    }

    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return () => window.removeEventListener("orbit:unauthorized", clearSession);
    }

    api<{ id: string; _id?: string; name: string; email: string }>("/auth/me", { auth: false })
      .then((profile) => setUser({ id: profile.id || profile._id || "", name: profile.name, email: profile.email }))
      .catch(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
      })
      .finally(() => setLoading(false));

    return () => window.removeEventListener("orbit:unauthorized", clearSession);
  }, []);

  const authenticate = async (mode: "login" | "signup", body: object) => {
    const result = await api<{ token: string; user: U }>(`/auth/${mode}`, { body, auth: false });
    if (!result?.token || !result?.user?.id) throw new Error("The server returned an invalid authentication response.");
    localStorage.setItem("token", result.token);
    localStorage.setItem("user", JSON.stringify(result.user));
    setUser(result.user);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("demo");
    setUser(null);
  };

  return <Ctx.Provider value={{ user, loading, authenticate, logout }}>{children}</Ctx.Provider>;
}

export const Protected = ({ children }: { children: ReactNode }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen grid place-items-center text-white">Checking your session…</div>;
  return user ? <>{children}</> : <Navigate to="/login" replace />;
};
