<?php

namespace App\Services;

use App\Models\Role;
use App\Models\User;
use App\Repositories\AuthRepository;
use Illuminate\Support\Facades\Auth;

class AuthService
{
    public function __construct(
        private AuthRepository $authRepository
    ) {}

    public function register(array $data): User
    {
        $role = Role::where('name', 'user')->firstOrFail();

        return $this->authRepository->create([
            'role_id' => $role->id,
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => $data['password'],
        ]);
    }

    public function login(array $credentials): bool
    {
        return Auth::guard('web')->attempt($credentials);
    }

    public function logout(): void
    {
        Auth::guard('web')->logout();
    }
}