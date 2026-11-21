<?php

namespace App\Http\Controllers;

use App\Services\AuthService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\User;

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
            'user' => $user->load('role'),
        ], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        if (!$this->authService->login($credentials)) {
            return response()->json([
                'message' => 'Email ou senha incorretos.',
            ], 401);
        }

        $request->session()->regenerate();

        $userId = Auth::guard('web')->id();

        $user = User::with('role')->findOrFail($userId);

        return response()->json([
            'message' => 'Login realizado com sucesso!',
            'user' => $user->load('role'),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $this->authService->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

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
