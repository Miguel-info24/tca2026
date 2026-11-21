import { useAuth } from "../contexts/AuthContext";

function Profile() {
  const { user } = useAuth();

  return (
    <div>
      <h1>Perfil</h1>

      <p>Nome: {user?.name}</p>
      <p>Email: {user?.email}</p>
      <p>Papel: {user?.role.name}</p>
    </div>
  );
}

export default Profile;