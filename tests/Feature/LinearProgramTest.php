<?php

use App\Models\LinearProgram;
use App\Models\User;

test('authenticated users can solve and save a linear program', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $this->post(route('problems.store'), [
        'name' => 'Production plan',
        'objective_type' => 'max',
        'variable_count' => 2,
        'objective_coefficients' => [3, 2],
        'constraints' => [
            ['coefficients' => [1, 1], 'operator' => '<=', 'rhs' => 4],
            ['coefficients' => [1, 0], 'operator' => '<=', 'rhs' => 2],
            ['coefficients' => [0, 1], 'operator' => '<=', 'rhs' => 3],
        ],
    ])->assertRedirect();

    $program = LinearProgram::query()->with('constraints')->firstOrFail();

    expect($program->user_id)->toBe($user->id)
        ->and($program->objective_value)->toBe(10.0)
        ->and($program->solution)->toBe(['x1' => 2, 'x2' => 2])
        ->and($program->constraints)->toHaveCount(3);

    $this->get(route('problems.show', $program))->assertOk();
});

test('users cannot read or delete another users saved problems', function () {
    $program = User::factory()->create()->linearPrograms()->create([
        'name' => 'Private model',
        'objective_type' => 'max',
        'variable_count' => 1,
        'objective_coefficients' => [1],
        'status' => 'optimal',
        'objective_value' => 2,
        'solution' => ['x1' => 2],
    ]);

    $this->actingAs(User::factory()->create());

    $this->get(route('problems.show', $program))->assertNotFound();
    $this->delete(route('problems.destroy', $program))->assertNotFound();

    expect(LinearProgram::query()->find($program->id))->not->toBeNull();
});

test('solver input must contain one coefficient per variable', function () {
    $this->actingAs(User::factory()->create());

    $this->from(route('problems.create'))
        ->post(route('problems.store'), [
            'name' => 'Malformed model',
            'objective_type' => 'max',
            'variable_count' => 2,
            'objective_coefficients' => [1],
            'constraints' => [
                ['coefficients' => [1, 1], 'operator' => '<=', 'rhs' => 5],
            ],
        ])
        ->assertSessionHasErrors('objective_coefficients');

    expect(LinearProgram::query()->count())->toBe(0);
});
