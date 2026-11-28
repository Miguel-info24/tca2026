import { useEffect, useState } from "react";
import { api } from "../services/api";

interface Exercise {
  id: number;
  name: string;
}

interface ExerciseOption {
  id: number;
  name: string;
}

interface WorkoutExercise {
  id: number;
  exercise_id: number;
  sets: number;
  reps: number | null;
  time: number | null;
  exercise: Exercise;
}

interface Workout {
  id: number;
  name: string;
  description: string | null;
  workout_exercises: WorkoutExercise[];
}

export default function Workouts() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [editingWorkoutId, setEditingWorkoutId] = useState<number | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [exercises, setExercises] = useState<ExerciseOption[]>([]);

  const [selectedExerciseId, setSelectedExerciseId] = useState<number | "">("");
  const [selectedSets, setSelectedSets] = useState(3);
  const [selectedReps, setSelectedReps] = useState<number | "">(10);
  const [selectedTime, setSelectedTime] = useState<number | "">("");
  const [measureType, setMeasureType] = useState<"reps" | "time">("reps");
  const [newWorkoutExercises, setNewWorkoutExercises] = useState<
    {
      exercise_id: number;
      sets: number;
      reps: number | null;
      time: number | null;
    }[]
  >([]);

  useEffect(() => {
    async function loadWorkouts() {
      try {
        const response = await api.get("/workouts");

        setWorkouts(response.data.workouts);
        const exercisesResponse = await api.get("/exercises");

        setExercises(exercisesResponse.data.exercises);
      } catch {
        setError("Não foi possível carregar os treinos.");
      } finally {
        setLoading(false);
      }
    }

    loadWorkouts();
  }, []);

  async function handleSaveWorkout() {
    setFormError("");

    if (!name.trim()) {
      setFormError("Digite um nome para o treino.");
      return;
    }

    if (newWorkoutExercises.length === 0) {
      setFormError("Adicione pelo menos um exercício.");
      return;
    }

    setSaving(true);

    try {
      if (editingWorkoutId === null) {
        // Criar novo treino
        const response = await api.post("/workouts", {
          name,
          description: description || null,
          exercises: newWorkoutExercises,
        });

        setWorkouts((current) => [
          ...current,
          response.data.workout,
        ]);
      } else {
        // Atualizar treino existente
        const response = await api.put(
          `/workouts/${editingWorkoutId}`,
          {
            name,
            description: description || null,
            exercises: newWorkoutExercises,
          }
        );

        setWorkouts((current) =>
          current.map((workout) =>
            workout.id === editingWorkoutId
              ? response.data.workout
              : workout
          )
        );
      }

      setName("");
      setDescription("");
      setNewWorkoutExercises([]);
      setEditingWorkoutId(null);
      setShowForm(false);
    } catch {
      setFormError(
        editingWorkoutId === null
          ? "Não foi possível criar o treino."
          : "Não foi possível atualizar o treino."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteWorkout(id: number) {
    setDeletingId(id);

    try {
      await api.delete(`/workouts/${id}`);

      setWorkouts((current) =>
        current.filter((workout) => workout.id !== id)
      );
    } catch {
      setError("Não foi possível excluir o treino.");
    } finally {
      setDeletingId(null);
    }
  }

  function handleEditWorkout(workout: Workout) {
    setEditingWorkoutId(workout.id);

    setName(workout.name);
    setDescription(workout.description ?? "");

    setNewWorkoutExercises(
      workout.workout_exercises.map((item) => ({
        exercise_id: item.exercise_id,
        sets: item.sets,
        reps: item.reps,
        time: item.time,
      }))
    );

    setFormError("");
    setShowForm(true);
  }

  function handleAddExercise() {
    if (!selectedExerciseId) {
      setFormError("Selecione um exercício.");
      return;
    }
    const alreadyAdded = newWorkoutExercises.some(
      (item) => item.exercise_id === Number(selectedExerciseId)
    );

    if (alreadyAdded) {
      setFormError("Esse exercício já foi adicionado ao treino.");
      return;
    }

    if (
      (measureType === "reps" && !selectedReps) ||
      (measureType === "time" && !selectedTime)
    ) {
      setFormError(
        measureType === "reps"
          ? "informe o número de repetições."
          : "Informe o tempo em segundos."
      );
      return;
    }

    setNewWorkoutExercises((current) => [
      ...current,
      {
        exercise_id: Number(selectedExerciseId),
        sets: selectedSets,
        reps: measureType === "reps" ? Number(selectedReps) : null,
        time: measureType === "time" ? Number(selectedTime) : null,
      },
    ]);

    setSelectedExerciseId("");
    setSelectedSets(3);
    setSelectedReps(10);
    setSelectedTime("");
    setFormError("");
    setMeasureType("reps");
  }

  function handleRemoveExercise(index: number) {
    setNewWorkoutExercises((current) =>
      current.filter((_, i) => i !== index)
    );
  }
  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-gray-900" />

          <p className="mt-4 text-sm font-medium text-gray-600">
            Carregando treinos...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-gray-500">
            Organização
          </p>

          <h1 className="mt-1 text-3xl font-bold tracking-tight">
            Meus treinos
          </h1>

          <p className="mt-2 text-gray-600">
            Crie e organize seus treinos de calistenia.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingWorkoutId(null);
            setName("");
            setDescription("");
            setNewWorkoutExercises([]);
            setFormError("");
            setShowForm(true);
          }}
          className="rounded-lg bg-gray-900 px-5 py-2.5 font-medium text-white transition hover:bg-gray-700"
        >
          + Novo treino
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {workouts.length === 0 ? (
        <div className="rounded-2xl border bg-white p-10 text-center shadow-sm">
          <h2 className="text-xl font-semibold">
            Você ainda não possui nenhum treino
          </h2>

          <p className="mt-2 text-gray-600">
            Crie seu primeiro treino para começar.
          </p>

          <button
            onClick={() => {
              setEditingWorkoutId(null);
              setName("");
              setDescription("");
              setNewWorkoutExercises([]);
              setFormError("");
              setShowForm(true);
            }}
            className="mt-6 rounded-lg bg-gray-900 px-5 py-2.5 font-medium text-white transition hover:bg-gray-700"
          >
            Criar primeiro treino
          </button>
        </div>
      ) : (
        <section>
          <h2 className="mb-4 text-xl font-semibold">
            Seus treinos
          </h2>

          <div className="grid gap-6 md:grid-cols-2">
            {workouts.map((workout) => (
              <div
                key={workout.id}
                className="rounded-2xl border bg-white p-6 shadow-sm transition hover:shadow-md"
              >
                <div>
                  <h2 className="text-xl font-semibold">
                    {workout.name}
                  </h2>

                  {workout.description && (
                    <p className="mt-2 text-sm leading-relaxed text-gray-600">
                      {workout.description}
                    </p>
                  )}
                </div>

                <div className="mt-6">
                  <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
                    Exercícios
                  </h3>

                  <div className="mt-3 space-y-3">
                    {workout.workout_exercises.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-lg bg-gray-50 px-4 py-3"
                      >
                        <p className="font-medium">
                          {item.exercise.name}
                        </p>

                        <p className="mt-1 text-sm text-gray-600">
                          {item.sets} séries
                          {item.reps
                            ? ` × ${item.reps} repetições`
                            : ` × ${item.time} segundos`}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex gap-3 border-t pt-4">
                  <button
                    onClick={() => handleEditWorkout(workout)}
                    className="rounded-lg border px-4 py-2 text-sm font-medium transition hover:bg-gray-100"
                  >
                    Editar
                  </button>

                  <button
                    onClick={() => handleDeleteWorkout(workout.id)}
                    disabled={deletingId === workout.id}
                    className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {deletingId === workout.id
                      ? "Excluindo..."
                      : "Excluir"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">

            <div className="flex items-center justify-between border-b pb-4">
              <div>
                <h2 className="text-2xl font-bold">
                  {editingWorkoutId === null
                    ? "Novo treino"
                    : "Editar treino"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {editingWorkoutId === null
                    ? "Monte seu treino adicionando os exercícios desejados."
                    : "Atualize as informações e os exercícios do seu treino."}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingWorkoutId(null);
                  setName("");
                  setDescription("");
                  setNewWorkoutExercises([]);
                  setFormError("");
                }}
                className="rounded-lg px-3 py-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
              >
                ✕
              </button>
            </div>

            <div className="mt-6 space-y-5">

              <div>
                <label
                  htmlFor="workout-name"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Nome do treino
                </label>

                <input
                  id="workout-name"
                  type="text"
                  placeholder="Ex.: Treino de peito"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="w-full rounded-lg border px-4 py-2.5 outline-none transition focus:border-gray-900 focus:ring-1 focus:ring-gray-900"
                />
              </div>

              <div>
                <label
                  htmlFor="workout-description"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Descrição
                </label>

                <textarea
                  id="workout-description"
                  placeholder="Descreva seu treino..."
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  rows={3}
                  className="w-full resize-none rounded-lg border px-4 py-2.5 outline-none transition focus:border-gray-900 focus:ring-1 focus:ring-gray-900"
                />
              </div>

              <div className="rounded-xl border bg-gray-50 p-5">
                <h3 className="text-lg font-semibold">
                  Adicionar exercício
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  Escolha um exercício e defina como ele será realizado.
                </p>

                <div className="mt-5 space-y-4">

                  <div>
                    <label
                      htmlFor="exercise-select"
                      className="mb-2 block text-sm font-medium text-gray-700"
                    >
                      Exercício
                    </label>

                    <select
                      id="exercise-select"
                      value={selectedExerciseId}
                      onChange={(event) =>
                        setSelectedExerciseId(
                          event.target.value
                            ? Number(event.target.value)
                            : ""
                        )
                      }
                      className="w-full rounded-lg border bg-white px-4 py-2.5 outline-none transition focus:border-gray-900 focus:ring-1 focus:ring-gray-900"
                    >
                      <option value="">
                        Selecione um exercício
                      </option>

                      {exercises.map((exercise) => (
                        <option key={exercise.id} value={exercise.id}>
                          {exercise.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="sets"
                      className="mb-2 block text-sm font-medium text-gray-700"
                    >
                      Séries
                    </label>

                    <input
                      id="sets"
                      type="number"
                      min="1"
                      value={selectedSets}
                      onChange={(event) =>
                        setSelectedSets(Number(event.target.value))
                      }
                      className="w-full rounded-lg border bg-white px-4 py-2.5 outline-none transition focus:border-gray-900 focus:ring-1 focus:ring-gray-900"
                    />
                  </div>

                  <div>
                    <p className="mb-2 text-sm font-medium text-gray-700">
                      Medida
                    </p>

                    <div className="grid grid-cols-2 gap-3">
                      <label
                        className={`cursor-pointer rounded-lg border p-3 transition ${measureType === "reps"
                          ? "border-gray-900 bg-white"
                          : "bg-gray-100 hover:bg-white"
                          }`}
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="radio"
                            name="measureType"
                            checked={measureType === "reps"}
                            onChange={() => {
                              setMeasureType("reps");
                              setSelectedTime("");
                            }}
                          />

                          <span className="text-sm font-medium">
                            Repetições
                          </span>
                        </div>
                      </label>

                      <label
                        className={`cursor-pointer rounded-lg border p-3 transition ${measureType === "time"
                          ? "border-gray-900 bg-white"
                          : "bg-gray-100 hover:bg-white"
                          }`}
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="radio"
                            name="measureType"
                            checked={measureType === "time"}
                            onChange={() => {
                              setMeasureType("time");
                              setSelectedReps("");
                            }}
                          />

                          <span className="text-sm font-medium">
                            Tempo
                          </span>
                        </div>
                      </label>
                    </div>
                  </div>

                  {measureType === "reps" ? (
                    <div>
                      <label
                        htmlFor="reps"
                        className="mb-2 block text-sm font-medium text-gray-700"
                      >
                        Repetições
                      </label>

                      <input
                        id="reps"
                        type="number"
                        min="1"
                        placeholder="Ex.: 10"
                        value={selectedReps}
                        onChange={(event) =>
                          setSelectedReps(
                            event.target.value
                              ? Number(event.target.value)
                              : ""
                          )
                        }
                        className="w-full rounded-lg border bg-white px-4 py-2.5 outline-none transition focus:border-gray-900 focus:ring-1 focus:ring-gray-900"
                      />
                    </div>
                  ) : (
                    <div>
                      <label
                        htmlFor="time"
                        className="mb-2 block text-sm font-medium text-gray-700"
                      >
                        Tempo em segundos
                      </label>

                      <input
                        id="time"
                        type="number"
                        min="1"
                        placeholder="Ex.: 30"
                        value={selectedTime}
                        onChange={(event) =>
                          setSelectedTime(
                            event.target.value
                              ? Number(event.target.value)
                              : ""
                          )
                        }
                        className="w-full rounded-lg border bg-white px-4 py-2.5 outline-none transition focus:border-gray-900 focus:ring-1 focus:ring-gray-900"
                      />
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleAddExercise}
                    className="w-full rounded-lg border bg-white px-4 py-2.5 font-medium transition hover:bg-gray-100"
                  >
                    + Adicionar exercício
                  </button>
                </div>
              </div>

              {newWorkoutExercises.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold">
                    Exercícios do treino
                  </h3>

                  <div className="mt-3 space-y-3">
                    {newWorkoutExercises.map((item, index) => {
                      const exercise = exercises.find(
                        (exercise) =>
                          exercise.id === item.exercise_id
                      );

                      return (
                        <div
                          key={index}
                          className="flex items-center justify-between gap-4 rounded-xl border bg-gray-50 p-4"
                        >
                          <div>
                            <p className="font-medium">
                              {exercise?.name}
                            </p>

                            <p className="mt-1 text-sm text-gray-600">
                              {item.sets} séries
                              {item.reps
                                ? ` × ${item.reps} repetições`
                                : ` × ${item.time} segundos`}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              handleRemoveExercise(index)
                            }
                            className="rounded-lg px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 hover:text-red-700"
                          >
                            Remover
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {formError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {formError}
                </div>
              )}

              <div className="flex justify-end gap-3 border-t pt-5">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingWorkoutId(null);
                    setName("");
                    setDescription("");
                    setNewWorkoutExercises([]);
                    setFormError("");
                  }}
                  className="rounded-lg border px-5 py-2.5 font-medium transition hover:bg-gray-100"
                >
                  Cancelar
                </button>

                <button
                  type="button"
                  onClick={handleSaveWorkout}
                  disabled={saving}
                  className="rounded-lg bg-gray-900 px-5 py-2.5 font-medium text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving
                    ? "Salvando..."
                    : editingWorkoutId === null
                      ? "Criar treino"
                      : "Salvar alterações"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}