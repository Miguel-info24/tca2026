<?php

namespace Database\Seeders;

use App\Models\Role;
use Illuminate\Database\Seeder;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        Role::updateOrCreate(
            ['name' => 'user'],
            ['level' => 1]
        );

        Role::updateOrCreate(
            ['name' => 'admin'],
            ['level' => 2]
        );
    }
}