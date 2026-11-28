<?php

namespace App\Services;

use App\Models\User;
use App\Models\Workout;
use App\Repositories\WorkoutRepository;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class WorkoutService
{
    public function __construct(
        private WorkoutRepository $repository
    ) {}

    public function getAllByUser(User $user): Collection
    {
        return $this->repository->allByUser($user);
    }

    public function getById(int $id): ?Workout
    {
        return $this->repository->findById($id);
    }

    public function create(User $user, array $data): Workout
    {
        return DB::transaction(function () use ($user, $data) {
            $exercises = $data['exercises'];

            unset($data['exercises']);

            $workout = $this->repository->create($user, $data);

            foreach ($exercises as $exercise) {
                $workout->workoutExercises()->create($exercise);
            }

            return $workout->load('workoutExercises.exercise');
        });
    }

    public function update(Workout $workout, array $data): Workout
    {
        return DB::transaction(function () use ($workout, $data) {

            $exercises = $data['exercises'] ?? null;

            unset($data['exercises']);

            $workout = $this->repository->update(
                $workout,
                $data
            );

            if ($exercises !== null) {
                $workout->workoutExercises()->delete();

                foreach ($exercises as $exercise) {
                    $workout->workoutExercises()->create($exercise);
                }
            }

            return $workout->load('workoutExercises.exercise');
        });
    }

    public function delete(Workout $workout): bool
    {
        return $this->repository->delete($workout);
    }
}
