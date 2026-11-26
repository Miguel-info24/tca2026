import { useEffect, useState, type FormEvent } from "react";
import { api } from "../services/api";
import { Link } from "react-router-dom";

interface Exercise {
  id: number;
  name: string;
  description: string | null;
  difficulty: string;
  muscles: string;
  equipment: string | null;
}

function Exercises() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingExercise, setEditingExercise] =
    useState<Exercise | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [muscles, setMuscles] = useState("");
  const [equipment, setEquipment] = useState("");

  async function loadExercises() {
    try {
      setError("");

      const response = await api.get("/exercises");

      setExercises(response.data.exercises);
    } catch {
      setError("Não foi possível carregar os exercícios.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadExercises();
  }, []);

  function clearForm() {
    setName("");
    setDescription("");
    setDifficulty("");
    setMuscles("");
    setEquipment("");
    setEditingExercise(null);
  }

  function closeModal() {
    clearForm();
    setShowModal(false);
  }

  function openCreateModal() {
    clearForm();
    setShowModal(true);
  }

  function openEditModal(exercise: Exercise) {
    setEditingExercise(exercise);

    setName(exercise.name);
    setDescription(exercise.description ?? "");
    setDifficulty(exercise.difficulty);
    setMuscles(exercise.muscles);
    setEquipment(exercise.equipment ?? "");

    setShowModal(true);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    try {
      setError("");
      setSaving(true);

      if (editingExercise) {
        const response = await api.put(
          `/exercises/${editingExercise.id}`,
          {
            name,
            description: description || null,
            difficulty,
            muscles,
            equipment: equipment || null,
          }
        );

        const updatedExercise = response.data.exercise;

        setExercises((currentExercises) =>
          currentExercises.map((exercise) =>
            exercise.id === updatedExercise.id
              ? updatedExercise
              : exercise
          )
        );
      } else {
        const response = await api.post("/exercises", {
          name,
          description: description || null,
          difficulty,
          muscles,
          equipment: equipment || null,
        });

        setExercises((currentExercises) => [
          ...currentExercises,
          response.data.exercise,
        ]);
      }

      closeModal();
    } catch {
      setError(
        editingExercise
          ? "Não foi possível editar o exercício."
          : "Não foi possível cadastrar o exercício."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    const confirmed = window.confirm(
      "Tem certeza que deseja excluir este exercício?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setDeletingId(id);

      await api.delete(`/exercises/${id}`);

      setExercises((currentExercises) =>
        currentExercises.filter((exercise) => exercise.id !== id)
      );
    } catch {
      setError("Não foi possível excluir o exercício.");
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) {
    return <p>Carregando exercícios...</p>;
  }

  return (
    <div>
      <Link to="/">
        <button type="button">← Voltar</button>
      </Link>

      <h1>Exercícios</h1>

      <button onClick={openCreateModal}>
        + Cadastrar exercício
      </button>

      {error && <p>{error}</p>}

      <h2>Lista de exercícios</h2>

      {exercises.length === 0 ? (
        <p>Nenhum exercício cadastrado.</p>
      ) : (
        exercises.map((exercise) => (
          <div key={exercise.id}>
            <h3>{exercise.name}</h3>

            <p>
              <strong>Dificuldade:</strong> {exercise.difficulty}
            </p>

            <p>
              <strong>Músculos:</strong> {exercise.muscles}
            </p>

            {exercise.description && (
              <p>
                <strong>Descrição:</strong> {exercise.description}
              </p>
            )}

            {exercise.equipment && (
              <p>
                <strong>Equipamento:</strong> {exercise.equipment}
              </p>
            )}

            <button onClick={() => openEditModal(exercise)}>
              Editar
            </button>
            <button
              onClick={() => handleDelete(exercise.id)}
              disabled={deletingId === exercise.id}
            >
              {deletingId === exercise.id ? "Excluindo..." : "Excluir"}
            </button>
          </div>
        ))
      )}

      {showModal && (
        <div>
          <div>
            <h2>
              {editingExercise
                ? "Editar exercício"
                : "Cadastrar exercício"}
            </h2>

            <button type="button" onClick={closeModal}>
              X
            </button>

            <form onSubmit={handleSubmit}>
              <div>
                <label htmlFor="name">Nome</label>
                <input
                  id="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                />
              </div>

              <div>
                <label htmlFor="description">Descrição</label>
                <input
                  id="description"
                  value={description}
                  onChange={(event) =>
                    setDescription(event.target.value)
                  }
                />
              </div>

              <div>
                <label htmlFor="difficulty">Dificuldade</label>
                <input
                  id="difficulty"
                  value={difficulty}
                  onChange={(event) =>
                    setDifficulty(event.target.value)
                  }
                  required
                />
              </div>

              <div>
                <label htmlFor="muscles">Músculos</label>
                <input
                  id="muscles"
                  value={muscles}
                  onChange={(event) =>
                    setMuscles(event.target.value)
                  }
                  required
                />
              </div>

              <div>
                <label htmlFor="equipment">Equipamento</label>
                <input
                  id="equipment"
                  value={equipment}
                  onChange={(event) =>
                    setEquipment(event.target.value)
                  }
                />
              </div>

              <button type="button" onClick={closeModal}>
                Cancelar
              </button>

              <button type="submit" disabled={saving}>
                {saving
                  ? editingExercise
                    ? "Salvando..."
                    : "Cadastrando..."
                  : editingExercise
                    ? "Salvar alterações"
                    : "Cadastrar"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Exercises;