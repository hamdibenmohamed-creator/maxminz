<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LinearProgramConstraint extends Model
{
    protected $fillable = [
        'linear_program_id',
        'position',
        'coefficients',
        'operator',
        'rhs',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'position' => 'integer',
            'coefficients' => 'array',
            'rhs' => 'float',
        ];
    }

    /**
     * @return BelongsTo<LinearProgram, $this>
     */
    public function linearProgram(): BelongsTo
    {
        return $this->belongsTo(LinearProgram::class);
    }
}
