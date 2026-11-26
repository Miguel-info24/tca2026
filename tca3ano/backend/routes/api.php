<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\ExerciseController;
use Illuminate\Support\Facades\Route;

Route::get('/test', function () {
    return response()->json([
        'message' => 'API do Calisthenics funcionando!',
    ]);
});

Route::post('/register', [AuthController::class, 'register'])
    ->middleware('throttle:6,1');

Route::post('/login', [AuthController::class, 'login'])
    ->middleware('throttle:6,1');

Route::middleware('auth:sanctum')->group(function () {

    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/user', [AuthController::class, 'user']);

    Route::apiResource('/exercises', ExerciseController::class)
        ->only(['index', 'show']);

    Route::apiResource('/exercises', ExerciseController::class)
        ->only(['store', 'update', 'destroy'])
        ->middleware('role.level:2');

});