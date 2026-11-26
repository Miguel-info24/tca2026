import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useState } from "react";

function Home() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    await logout();
    setLoading(false);
    navigate("/login");
  }

  return (
    <div>
      <h1>Calisthenics</h1>

      <p>Olá, {user?.name}!</p>

      <div>
        <Link to="/exercises">
          <button>Exercícios</button>
        </Link>
        <br></br>

        <Link to="/workouts">
          <button>Meus Treinos</button>
        </Link>
        <br></br>
        <Link to="/profile">
          <button>Meu Perfil</button>
        </Link>
      </div>

      <button onClick={handleLogout} disabled={loading}>
        {loading ? "Saindo..." : "Sair"}
      </button>
    </div>
  );
}

export default Home;