<?php

use App\Services\LinearProgramming\SimplexSolver;

it('solves a maximization problem with multiple constraints', function () {
    $result = app(SimplexSolver::class)->solve(
        [3, 2],
        [
            ['coefficients' => [1, 1], 'operator' => '<=', 'rhs' => 4],
            ['coefficients' => [1, 0], 'operator' => '<=', 'rhs' => 2],
            ['coefficients' => [0, 1], 'operator' => '<=', 'rhs' => 3],
        ],
        'max',
    );

    expect($result['status'])->toBe('optimal')
        ->and($result['objective_value'])->toBe(10.0)
        ->and($result['variables'])->toBe([2.0, 2.0]);
});

it('solves minimization problems with greater-than constraints', function () {
    $result = app(SimplexSolver::class)->solve(
        [1, 1],
        [
            ['coefficients' => [1, 1], 'operator' => '>=', 'rhs' => 6],
        ],
        'min',
    );

    expect($result['status'])->toBe('optimal')
        ->and($result['objective_value'])->toBe(6.0)
        ->and(array_sum($result['variables']))->toBe(6.0);
});

it('reports infeasible and unbounded problems', function () {
    $solver = app(SimplexSolver::class);

    $infeasible = $solver->solve(
        [1],
        [
            ['coefficients' => [1], 'operator' => '<=', 'rhs' => 1],
            ['coefficients' => [1], 'operator' => '>=', 'rhs' => 3],
        ],
        'max',
    );
    $unbounded = $solver->solve([1], [], 'max');

    expect($infeasible['status'])->toBe('infeasible')
        ->and($unbounded['status'])->toBe('unbounded');
});

it('normalizes negative right-hand sides and supports equality constraints', function () {
    $result = app(SimplexSolver::class)->solve(
        [1, 1],
        [
            ['coefficients' => [-1, -1], 'operator' => '<=', 'rhs' => -4],
            ['coefficients' => [1, 1], 'operator' => '=', 'rhs' => 6],
        ],
        'min',
    );

    expect($result['status'])->toBe('optimal')
        ->and($result['objective_value'])->toBe(6.0)
        ->and(array_sum($result['variables']))->toBe(6.0);
});
