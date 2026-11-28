<?php

namespace App\Http\Controllers;

use App\Services\WorkoutService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class WorkoutController extends Controller
{
    public function __construct(
        private WorkoutService $service
    ) {}

    public function index(Request $request): JsonResponse
    {
        return response()->json([
            'workouts' => $this->service->getAllByUser(
                $request->user()
            ),
        ]);
    }

    public function show(int $id): JsonResponse
    {
        $workout = $this->service->getById($id);

        if (!$workout) {
            return response()->json([
                'message' => 'Treino não encontrado.',
            ], 404);
        }

        Gate::authorize('view', $workout);

        return response()->json([
            'workout' => $workout,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'description' => ['nullable', 'string'],

            'exercises' => ['required', 'array', 'min:1'],

            'exercises.*.exercise_id' => [
                'required',
                'integer',
                'exists:exercises,id',
            ],

            'exercises.*.sets' => [
                'required',
                'integer',
                'min:1',
                'max:255',
            ],

            'exercises.*.reps' => [
                'nullable',
                'integer',
                'min:1',
                'max:65535',
                'required_without:exercises.*.time',
            ],

            'exercises.*.time' => [
                'nullable',
                'integer',
                'min:1',
                'max:65535',
                'required_without:exercises.*.reps',
            ],
        ]);

        $workout = $this->service->create(
            $request->user(),
            $data
        );

        return response()->json([
            'message' => 'Treino criado com sucesso.',
            'workout' => $workout,
        ], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $workout = $this->service->getById($id);

        if (!$workout) {
            return response()->json([
                'message' => 'Treino não encontrado.',
            ], 404);
        }

        Gate::authorize('update', $workout);

        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:100'],
            'description' => ['nullable', 'string'],

            'exercises' => ['sometimes', 'array', 'min:1'],

            'exercises.*.exercise_id' => [
                'required',
                'integer',
                'exists:exercises,id',
            ],

            'exercises.*.sets' => [
                'required',
                'integer',
                'min:1',
                'max:255',
            ],

            'exercises.*.reps' => [
                'nullable',
                'integer',
                'min:1',
                'max:65535',
                'required_without:exercises.*.time',
            ],

            'exercises.*.time' => [
                'nullable',
                'integer',
                'min:1',
                'max:65535',
                'required_without:exercises.*.reps',
            ],
        ]);

        $workout = $this->service->update($workout, $data);

        return response()->json([
            'message' => 'Treino atualizado com sucesso.',
            'workout' => $workout,
        ]);
    }

    public function destroy(int $id): JsonResponse
    {
        $workout = $this->service->getById($id);

        if (!$workout) {
            return response()->json([
                'message' => 'Treino não encontrado.',
            ], 404);
        }

        Gate::authorize('delete', $workout);

        $this->service->delete($workout);

        return response()->json([
            'message' => 'Treino excluído com sucesso.',
        ]);
    }
}
