<?php

namespace App\Http\Controllers;

use App\Models\LinearProgram;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $programs = $request->user()->linearPrograms();

        return Inertia::render('dashboard', [
            'stats' => [
                'total' => (clone $programs)->count(),
                'optimal' => (clone $programs)->where('status', 'optimal')->count(),
                'maximizations' => (clone $programs)->where('objective_type', 'max')->count(),
                'minimizations' => (clone $programs)->where('objective_type', 'min')->count(),
            ],
            'recentProblems' => (clone $programs)
                ->latest()
                ->limit(5)
                ->get()
                ->map(fn (LinearProgram $program): array => [
                    'id' => $program->id,
                    'name' => $program->name,
                    'objective_type' => $program->objective_type,
                    'status' => $program->status,
                    'objective_value' => $program->objective_value,
                    'created_at' => $program->created_at?->toIso8601String(),
                ]),
        ]);
    }
}
