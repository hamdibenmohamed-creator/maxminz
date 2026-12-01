<?php

namespace App\Http\Controllers;

use App\Models\LinearProgram;
use App\Services\LinearProgramming\SimplexSolver;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Inertia\Inertia;
use Inertia\Response;

class LinearProgramController extends Controller
{
    public function index(Request $request): Response
    {
        $programs = $request->user()
            ->linearPrograms()
            ->withCount('constraints')
            ->latest()
            ->get()
            ->map(fn (LinearProgram $program): array => $this->serializeProgram($program));

        return Inertia::render('problems/index', [
            'problems' => $programs,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('problems/create');
    }

    public function store(Request $request, SimplexSolver $solver): RedirectResponse
    {
        $validator = Validator::make($request->all(), [
            'name' => ['required', 'string', 'max:100'],
            'objective_type' => ['required', 'in:min,max'],
            'variable_count' => ['required', 'integer', 'between:1,8'],
            'objective_coefficients' => ['required', 'array', 'min:1', 'max:8'],
            'objective_coefficients.*' => ['required', 'numeric', 'between:-1000000000,1000000000'],
            'constraints' => ['required', 'array', 'min:1', 'max:20'],
            'constraints.*.coefficients' => ['required', 'array', 'min:1', 'max:8'],
            'constraints.*.coefficients.*' => ['required', 'numeric', 'between:-1000000000,1000000000'],
            'constraints.*.operator' => ['required', 'in:<=,>=,='],
            'constraints.*.rhs' => ['required', 'numeric', 'between:-1000000000,1000000000'],
        ]);

        $validator->after(function ($validator) use ($request): void {
            $variableCount = (int) $request->input('variable_count', 0);
            $objectiveCoefficients = $request->input('objective_coefficients', []);

            if (is_array($objectiveCoefficients) && count($objectiveCoefficients) !== $variableCount) {
                $validator->errors()->add('objective_coefficients', 'Add exactly one objective coefficient for each variable.');
            }

            $constraints = $request->input('constraints', []);

            if (is_array($constraints)) {
                foreach ($constraints as $index => $constraint) {
                    if (
                        is_array($constraint)
                        && is_array($constraint['coefficients'] ?? null)
                        && count($constraint['coefficients']) !== $variableCount
                    ) {
                        $validator->errors()->add("constraints.$index.coefficients", 'Add exactly one coefficient for each variable.');
                    }
                }
            }
        });

        $validated = $validator->validate();
        $objectiveCoefficients = array_map('floatval', $validated['objective_coefficients']);
        $constraints = array_map(
            static fn (array $constraint): array => [
                'coefficients' => array_map('floatval', $constraint['coefficients']),
                'operator' => $constraint['operator'],
                'rhs' => (float) $constraint['rhs'],
            ],
            $validated['constraints'],
        );
        $result = $solver->solve($objectiveCoefficients, $constraints, $validated['objective_type']);

        $program = DB::transaction(function () use ($request, $validated, $objectiveCoefficients, $constraints, $result): LinearProgram {
            $program = $request->user()->linearPrograms()->create([
                'name' => $validated['name'],
                'objective_type' => $validated['objective_type'],
                'variable_count' => $validated['variable_count'],
                'objective_coefficients' => $objectiveCoefficients,
                'status' => $result['status'],
                'objective_value' => $result['objective_value'],
                'solution' => $result['status'] === 'optimal'
                    ? array_combine(
                        array_map(static fn (int $index): string => 'x'.($index + 1), array_keys($result['variables'])),
                        $result['variables'],
                    )
                    : null,
            ]);

            $program->constraints()->createMany(
                array_map(
                    static fn (array $constraint, int $index): array => [
                        'position' => $index + 1,
                        ...$constraint,
                    ],
                    $constraints,
                    array_keys($constraints),
                ),
            );

            return $program;
        });

        return to_route('problems.show', $program)->with('success', 'Your optimization has been saved.');
    }

    public function show(Request $request, int $id): Response
    {
        $program = $request->user()
            ->linearPrograms()
            ->with('constraints')
            ->findOrFail($id);

        return Inertia::render('problems/show', [
            'problem' => $this->serializeProgram($program),
        ]);
    }

    public function destroy(Request $request, int $id): RedirectResponse
    {
        $program = $request->user()->linearPrograms()->findOrFail($id);
        $program->delete();

        return to_route('problems.index')->with('success', 'The saved optimization was deleted.');
    }

    /**
     * @return array<string, mixed>
     */
    private function serializeProgram(LinearProgram $program): array
    {
        return [
            'id' => $program->id,
            'name' => $program->name,
            'objective_type' => $program->objective_type,
            'variable_count' => $program->variable_count,
            'objective_coefficients' => $program->objective_coefficients,
            'constraints' => $program->relationLoaded('constraints')
                ? $program->constraints->map(fn ($constraint): array => [
                    'coefficients' => $constraint->coefficients,
                    'operator' => $constraint->operator,
                    'rhs' => $constraint->rhs,
                ])->values()
                : [],
            'constraints_count' => $program->constraints_count ?? $program->constraints->count(),
            'status' => $program->status,
            'objective_value' => $program->objective_value,
            'solution' => $program->solution,
            'created_at' => $program->created_at?->toIso8601String(),
        ];
    }
}
