import { Link } from "react-router-dom";

function Workouts() {
  return (
    <div>
      <Link to="/">
        <button type="button">← Voltar</button>
      </Link>
      <h1>Treinos</h1>
      <p>Lista de treinos.</p>
    </div>
  );
}

export default Workouts;