import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { api } from "../services/api";

interface Role {
  id: number;
  name: string;
  level: number;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: Role;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
}

interface RegisterData {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
}

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Verifica se existe um token salvo
  useEffect(() => {
    let active = true;

    async function loadUser() {
      const token = localStorage.getItem("auth_token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get("/user");

        if (active) {
          setUser(response.data.user);
        }
      } catch {
        localStorage.removeItem("auth_token");

        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadUser();

    return () => {
      active = false;
    };
  }, []);

  // Login
  async function login(email: string, password: string) {
    const response = await api.post("/login", {
      email,
      password,
    });

    localStorage.setItem("auth_token", response.data.token);

    setUser(response.data.user);
  }

  // Cadastro
  async function register(data: RegisterData) {
    await api.post("/register", data);
  }

  // Logout
  async function logout() {
    try {
      await api.post("/logout");
    } finally {
      localStorage.removeItem("auth_token");
      setUser(null);
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth deve ser utilizado dentro de AuthProvider."
    );
  }

  return context;
}