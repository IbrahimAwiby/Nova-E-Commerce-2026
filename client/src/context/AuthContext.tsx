import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { api, tokenStore, unwrap } from "@/lib/api";
import type { User } from "@/types";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (data: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
  }) => Promise<User>;
  logout: () => void;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    if (!tokenStore.get()) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const res = await api.get("/auth/me");
      const userData = unwrap<User>(res);
      setUser({ ...userData }); // Force new object reference
    } catch {
      tokenStore.clear();
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.post("/auth/login", { email, password });
    const data = unwrap<{ accessToken: string; user?: User }>(res);
    tokenStore.set(data.accessToken);

    // Fetch full user data immediately to get avatar
    const userRes = await api.get("/auth/me");
    const fullUser = unwrap<User>(userRes);
    setUser({ ...fullUser });

    return fullUser;
  };

  const register = async (payload: any) => {
    const res = await api.post("/auth/register", payload);
    const data = unwrap<{ accessToken: string; user?: User }>(res);
    tokenStore.set(data.accessToken);

    // Fetch full user data immediately to get avatar
    const userRes = await api.get("/auth/me");
    const fullUser = unwrap<User>(userRes);
    setUser({ ...fullUser });

    return fullUser;
  };

  const logout = () => {
    tokenStore.clear();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, refresh }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
};
