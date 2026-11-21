import { useEffect, useState } from "react";
import { api } from "./services/api";

function App() {
  const [message, setMessage] = useState("Carregando...");

  useEffect(() => {
    api.get("/test")
      .then((response) => {
        setMessage(response.data.message);
      })
      .catch(() => {
        setMessage("Erro ao conectar com a API.");
      });
  }, []);

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
      <div className="text-center">
        <h1 className="text-4xl font-bold">
          Calisthenics
        </h1>

        <p className="mt-4 text-lg">
          {message}
        </p>
      </div>
    </main>
  );
}

export default App;