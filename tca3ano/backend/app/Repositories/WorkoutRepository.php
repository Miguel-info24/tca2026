<?php

namespace App\Repositories;

use App\Models\Workout;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;

class WorkoutRepository
{
    public function allByUser(User $user): Collection
    {
        return Workout::where('user_id', $user->id)
            ->with('workoutExercises.exercise')
            ->get();
    }

    public function findById(int $id): ?Workout
    {
        return Workout::with('workoutExercises.exercise')
            ->find($id);
    }

    public function create(User $user, array $data): Workout
    {
        return $user->workouts()->create($data);
    }

    public function update(Workout $workout, array $data): Workout
    {
        $workout->update($data);

        return $workout->fresh();
    }

    public function delete(Workout $workout): bool
    {
        return $workout->delete();
    }
}
