import { useAuth } from "../contexts/AuthContext";
import { Link } from "react-router-dom";

function Profile() {
  const { user } = useAuth();

  return (
    <div>
      <Link to="/">
        <button type="button">← Voltar</button>
      </Link>
      <h1>Perfil</h1>

      <p>Nome: {user?.name}</p>
      <p>Email: {user?.email}</p>
      <p>Papel: {user?.role.name}</p>
    </div>
  );
}

export default Profile;