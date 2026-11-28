import { Link, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useState } from "react";

export default function Layout() {
    const { logout } = useAuth();
    const location = useLocation();
    const [loggingOut, setLoggingOut] = useState(false);

    return (
        <div className="min-h-screen bg-gray-100 text-gray-900">
            <header className="border-b bg-white">
                <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
                    <Link
                        to="/"
                        className="text-xl font-bold"
                    >
                        Calisthenics
                    </Link>

                    <nav className="flex items-center gap-5">
                        <Link
                            to="/exercises"
                            className={`border-b-2 pb-1 transition ${location.pathname === "/exercises"
                                ? "border-gray-900 font-semibold text-gray-900"
                                : "border-transparent text-gray-600 hover:text-gray-900"
                                }`}
                        >
                            Exercícios
                        </Link>

                        <Link
                            to="/workouts"
                            className={`border-b-2 pb-1 transition ${location.pathname === "/workouts"
                                ? "border-gray-900 font-semibold text-gray-900"
                                : "border-transparent text-gray-600 hover:text-gray-900"
                                }`}
                        >
                            Treinos
                        </Link>

                        <Link
                            to="/profile"
                            className={`border-b-2 pb-1 transition ${location.pathname === "/profile"
                                ? "border-gray-900 font-semibold text-gray-900"
                                : "border-transparent text-gray-600 hover:text-gray-900"
                                }`}
                        >
                            Perfil
                        </Link>

                        <button
                            onClick={async () => {
                                setLoggingOut(true);
                                await logout();
                            }}
                            disabled={loggingOut}
                            className="flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-70"
                        >
                            {loggingOut && (
                                <span className="h-4 w-4 animate-spin rounded-full border-2 border-gray-500 border-t-white" />
                            )}

                            {loggingOut ? "Saindo..." : "Sair"}
                        </button>
                    </nav>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-6 py-8">
                <Outlet />
            </main>
        </div>
    );
}