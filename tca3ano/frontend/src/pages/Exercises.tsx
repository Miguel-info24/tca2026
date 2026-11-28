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
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-gray-900" />

          <p className="mt-4 text-sm font-medium text-gray-600">
            Carregando exercícios...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-gray-500">
            Biblioteca
          </p>

          <h1 className="mt-1 text-3xl font-bold tracking-tight">
            Exercícios
          </h1>

          <p className="mt-2 text-gray-600">
            Consulte e gerencie os exercícios disponíveis.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="rounded-lg bg-gray-900 px-5 py-2.5 font-medium text-white transition hover:bg-gray-700"
        >
          + Cadastrar exercício
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <section>
        <h2 className="mb-4 text-xl font-semibold">
          Lista de exercícios
        </h2>

        {exercises.length === 0 ? (
          <div className="rounded-2xl border bg-white p-8 text-center shadow-sm">
            <p className="text-gray-600">
              Nenhum exercício cadastrado.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {exercises.map((exercise) => (
              <div
                key={exercise.id}
                className="rounded-2xl border bg-white p-6 shadow-sm transition hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-semibold">
                      {exercise.name}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      Dificuldade: {exercise.difficulty}
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-2 text-sm text-gray-600">
                  <p>
                    <strong className="text-gray-800">
                      Músculos:
                    </strong>{" "}
                    {exercise.muscles}
                  </p>

                  {exercise.description && (
                    <p>
                      <strong className="text-gray-800">
                        Descrição:
                      </strong>{" "}
                      {exercise.description}
                    </p>
                  )}

                  {exercise.equipment && (
                    <p>
                      <strong className="text-gray-800">
                        Equipamento:
                      </strong>{" "}
                      {exercise.equipment}
                    </p>
                  )}
                </div>

                <div className="mt-6 flex gap-3 border-t pt-4">
                  <button
                    onClick={() => openEditModal(exercise)}
                    className="rounded-lg border px-4 py-2 text-sm font-medium transition hover:bg-gray-100"
                  >
                    Editar
                  </button>

                  <button
                    onClick={() => handleDelete(exercise.id)}
                    disabled={deletingId === exercise.id}
                    className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {deletingId === exercise.id
                      ? "Excluindo..."
                      : "Excluir"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b pb-4">
              <div>
                <h2 className="text-2xl font-bold">
                  {editingExercise
                    ? "Editar exercício"
                    : "Cadastrar exercício"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {editingExercise
                    ? "Atualize as informações do exercício."
                    : "Adicione um novo exercício à biblioteca."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg px-3 py-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Nome
                </label>

                <input
                  id="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                  className="w-full rounded-lg border px-4 py-2.5 outline-none transition focus:border-gray-900 focus:ring-1 focus:ring-gray-900"
                />
              </div>

              <div>
                <label
                  htmlFor="description"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Descrição
                </label>

                <textarea
                  id="description"
                  value={description}
                  onChange={(event) =>
                    setDescription(event.target.value)
                  }
                  rows={3}
                  className="w-full resize-none rounded-lg border px-4 py-2.5 outline-none transition focus:border-gray-900 focus:ring-1 focus:ring-gray-900"
                />
              </div>

              <div>
                <label
                  htmlFor="difficulty"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Dificuldade
                </label>

                <input
                  id="difficulty"
                  value={difficulty}
                  onChange={(event) =>
                    setDifficulty(event.target.value)
                  }
                  required
                  placeholder="Ex.: Fácil, Médio ou Difícil"
                  className="w-full rounded-lg border px-4 py-2.5 outline-none transition focus:border-gray-900 focus:ring-1 focus:ring-gray-900"
                />
              </div>

              <div>
                <label
                  htmlFor="muscles"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Músculos
                </label>

                <input
                  id="muscles"
                  value={muscles}
                  onChange={(event) =>
                    setMuscles(event.target.value)
                  }
                  required
                  placeholder="Ex.: Peito, tríceps e ombros"
                  className="w-full rounded-lg border px-4 py-2.5 outline-none transition focus:border-gray-900 focus:ring-1 focus:ring-gray-900"
                />
              </div>

              <div>
                <label
                  htmlFor="equipment"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Equipamento
                </label>

                <input
                  id="equipment"
                  value={equipment}
                  onChange={(event) =>
                    setEquipment(event.target.value)
                  }
                  placeholder="Ex.: Barra fixa"
                  className="w-full rounded-lg border px-4 py-2.5 outline-none transition focus:border-gray-900 focus:ring-1 focus:ring-gray-900"
                />
              </div>

              <div className="flex justify-end gap-3 border-t pt-5">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-lg border px-5 py-2.5 font-medium transition hover:bg-gray-100"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-gray-900 px-5 py-2.5 font-medium text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving
                    ? editingExercise
                      ? "Salvando..."
                      : "Cadastrando..."
                    : editingExercise
                      ? "Salvar alterações"
                      : "Cadastrar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Exercises; 