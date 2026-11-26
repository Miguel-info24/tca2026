<?php

namespace App\Http\Controllers;

use App\Models\Exercise;
use App\Services\ExerciseService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ExerciseController extends Controller
{
    public function __construct(
        private ExerciseService $service
    ) {}

    public function index(): JsonResponse
    {
        return response()->json([
            'exercises' => $this->service->getAll(),
        ]);
    }

    public function show(int $id): JsonResponse
    {
        $exercise = $this->service->getById($id);

        if (!$exercise) {
            return response()->json([
                'message' => 'Exercício não encontrado.',
            ], 404);
        }

        return response()->json([
            'exercise' => $exercise,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'difficulty' => ['required', 'string', 'max:20'],
            'muscles' => ['required', 'string', 'max:255'],
            'equipment' => ['nullable', 'string', 'max:255'],
        ]);

        $exercise = $this->service->create($data);

        return response()->json([
            'message' => 'Exercício criado com sucesso.',
            'exercise' => $exercise,
        ], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $exercise = $this->service->getById($id);

        if (!$exercise) {
            return response()->json([
                'message' => 'Exercício não encontrado.',
            ], 404);
        }

        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'difficulty' => ['sometimes', 'required', 'string', 'max:20'],
            'muscles' => ['sometimes', 'required', 'string', 'max:255'],
            'equipment' => ['nullable', 'string', 'max:255'],
        ]);

        $exercise = $this->service->update($exercise, $data);

        return response()->json([
            'message' => 'Exercício atualizado com sucesso.',
            'exercise' => $exercise,
        ]);
    }

    public function destroy(int $id): JsonResponse
    {
        $exercise = $this->service->getById($id);

        if (!$exercise) {
            return response()->json([
                'message' => 'Exercício não encontrado.',
            ], 404);
        }

        $this->service->delete($exercise);

        return response()->json([
            'message' => 'Exercício excluído com sucesso.',
        ]);
    }
}