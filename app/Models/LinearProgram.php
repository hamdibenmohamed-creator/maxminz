<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class LinearProgram extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'name',
        'objective_type',
        'variable_count',
        'objective_coefficients',
        'status',
        'objective_value',
        'solution',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'variable_count' => 'integer',
            'objective_coefficients' => 'array',
            'objective_value' => 'float',
            'solution' => 'array',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return HasMany<LinearProgramConstraint, $this>
     */
    public function constraints(): HasMany
    {
        return $this->hasMany(LinearProgramConstraint::class)->orderBy('position');
    }
}
