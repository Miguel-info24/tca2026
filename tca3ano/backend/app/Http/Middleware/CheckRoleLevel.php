<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckRoleLevel
{
    /**
     * Handle an incoming request.
     */
    public function handle(
        Request $request,
        Closure $next,
        int $minimumLevel
    ): Response {
        $user = $request->user();

        if (
            !$user ||
            !$user->role ||
            $user->role->level < $minimumLevel
        ) {
            return response()->json([
                'message' => 'Você não tem permissão para realizar esta ação.',
            ], 403);
        }

        return $next($request);
    }
}