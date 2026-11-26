<?php

namespace App\Services;

use App\Models\Exercise;
use App\Repositories\ExerciseRepository;
use Illuminate\Database\Eloquent\Collection;

class ExerciseService
{
    public function __construct(
        private ExerciseRepository $repository
    ) {}

    public function getAll(): Collection
    {
        return $this->repository->all();
    }

    public function getById(int $id): ?Exercise
    {
        return $this->repository->find($id);
    }

    public function create(array $data): Exercise
    {
        return $this->repository->create($data);
    }

    public function update(Exercise $exercise, array $data): Exercise
    {
        return $this->repository->update($exercise, $data);
    }

    public function delete(Exercise $exercise): bool
    {
        return $this->repository->delete($exercise);
    }
}