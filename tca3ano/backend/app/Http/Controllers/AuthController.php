<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Services\AuthService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    public function __construct(
        private AuthService $authService
    ) {}

    public function register(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $createdUser = $this->authService->register($validated);

        $user = User::with('role')->findOrFail($createdUser->id);

        return response()->json([
            'message' => 'Cadastro realizado com sucesso!',
            'user' => $user,
        ], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $result = $this->authService->login($credentials);

        if (!$result) {
            return response()->json([
                'message' => 'Email ou senha incorretos.',
            ], 401);
        }

        return response()->json([
            'message' => 'Login realizado com sucesso!',
            'user' => $result['user'],
            'token' => $result['token'],
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $this->authService->logout($request->user());

        return response()->json([
            'message' => 'Logout realizado com sucesso!',
        ]);
    }

    public function user(Request $request): JsonResponse
    {
        $authenticatedUser = $request->user();

        if (!$authenticatedUser) {
            return response()->json([
                'message' => 'Não autenticado.',
            ], 401);
        }

        $user = User::with('role')
            ->findOrFail($authenticatedUser->getAuthIdentifier());

        return response()->json([
            'user' => $user,
        ]);
    }
}