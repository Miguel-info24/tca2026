<?php

namespace App\Repositories;

use App\Models\Exercise;
use Illuminate\Database\Eloquent\Collection;

class ExerciseRepository
{
    public function all(): Collection
    {
        return Exercise::all();
    }

    public function find(int $id): ?Exercise
    {
        return Exercise::find($id);
    }

    public function create(array $data): Exercise
    {
        return Exercise::create($data);
    }

    public function update(Exercise $exercise, array $data): Exercise
    {
        $exercise->update($data);

        return $exercise->fresh();
    }

    public function delete(Exercise $exercise): bool
    {
        return $exercise->delete();
    }
}