<?php

namespace App\Services\LinearProgramming;

use InvalidArgumentException;

class SimplexSolver
{
    private const EPSILON = 1.0E-9;

    private const MAX_ITERATIONS = 10000;

    /**
     * @param  list<float|int>  $objectiveCoefficients
     * @param  list<array{coefficients: list<float|int>, operator: string, rhs: float|int}>  $constraints
     * @return array{status: 'optimal'|'infeasible'|'unbounded'|'iteration_limit', objective_value: ?float, variables: list<float>}
     */
    public function solve(array $objectiveCoefficients, array $constraints, string $sense): array
    {
        $variableCount = count($objectiveCoefficients);

        if ($variableCount === 0 || ! in_array($sense, ['min', 'max'], true)) {
            throw new InvalidArgumentException('A valid objective and optimization direction are required.');
        }

        $normalizedConstraints = [];

        foreach ($constraints as $constraint) {
            if (
                count($constraint['coefficients']) !== $variableCount
                || ! in_array($constraint['operator'], ['<=', '>=', '='], true)
            ) {
                throw new InvalidArgumentException('Each constraint must have one coefficient per variable and a valid operator.');
            }

            $coefficients = array_map('floatval', $constraint['coefficients']);
            $rhs = (float) $constraint['rhs'];
            $operator = $constraint['operator'];

            if ($rhs < 0) {
                $coefficients = array_map(static fn (float $value): float => -$value, $coefficients);
                $rhs = -$rhs;
                $operator = match ($operator) {
                    '<=' => '>=',
                    '>=' => '<=',
                    default => '=',
                };
            }

            $normalizedConstraints[] = [
                'coefficients' => $coefficients,
                'operator' => $operator,
                'rhs' => $rhs,
                'extras' => [],
            ];
        }

        $columnCount = $variableCount;
        $basis = [];
        $artificialColumns = [];

        foreach ($normalizedConstraints as $rowIndex => $constraint) {
            if ($constraint['operator'] === '<=') {
                $slackColumn = $columnCount++;
                $normalizedConstraints[$rowIndex]['extras'][$slackColumn] = 1.0;
                $basis[$rowIndex] = $slackColumn;
            } elseif ($constraint['operator'] === '>=') {
                $surplusColumn = $columnCount++;
                $artificialColumn = $columnCount++;
                $normalizedConstraints[$rowIndex]['extras'][$surplusColumn] = -1.0;
                $normalizedConstraints[$rowIndex]['extras'][$artificialColumn] = 1.0;
                $basis[$rowIndex] = $artificialColumn;
                $artificialColumns[] = $artificialColumn;
            } else {
                $artificialColumn = $columnCount++;
                $normalizedConstraints[$rowIndex]['extras'][$artificialColumn] = 1.0;
                $basis[$rowIndex] = $artificialColumn;
                $artificialColumns[] = $artificialColumn;
            }
        }

        $rows = [];

        foreach ($normalizedConstraints as $constraint) {
            $row = array_fill(0, $columnCount + 1, 0.0);

            foreach ($constraint['coefficients'] as $column => $coefficient) {
                $row[$column] = $coefficient;
            }

            foreach ($constraint['extras'] as $column => $coefficient) {
                $row[$column] = $coefficient;
            }

            $row[$columnCount] = $constraint['rhs'];
            $rows[] = $row;
        }

        if ($artificialColumns !== []) {
            $phaseOneCosts = array_fill(0, $columnCount, 0.0);

            foreach ($artificialColumns as $column) {
                $phaseOneCosts[$column] = -1.0;
            }

            $phaseOneObjective = $this->objectiveRow($rows, $basis, $phaseOneCosts);
            $phaseOneResult = $this->runSimplex($rows, $phaseOneObjective, $basis, $columnCount);

            if ($phaseOneResult === 'iteration_limit') {
                return $this->emptyResult('iteration_limit', $variableCount);
            }

            if ($phaseOneResult === 'unbounded' || $phaseOneObjective[$columnCount] < -self::EPSILON) {
                return $this->emptyResult('infeasible', $variableCount);
            }

            $artificialSet = array_fill_keys($artificialColumns, true);
            $redundantRows = [];

            foreach ($basis as $rowIndex => $basicColumn) {
                if (! isset($artificialSet[$basicColumn])) {
                    continue;
                }

                $replacementColumn = null;

                for ($column = 0; $column < $columnCount; $column++) {
                    if (
                        ! isset($artificialSet[$column])
                        && abs($rows[$rowIndex][$column]) > self::EPSILON
                    ) {
                        $replacementColumn = $column;
                        break;
                    }
                }

                if ($replacementColumn !== null) {
                    $this->pivot($rows, $phaseOneObjective, $basis, $rowIndex, $replacementColumn, $columnCount);
                } elseif (abs($rows[$rowIndex][$columnCount]) <= self::EPSILON) {
                    $redundantRows[] = $rowIndex;
                } else {
                    return $this->emptyResult('infeasible', $variableCount);
                }
            }

            foreach (array_reverse($redundantRows) as $rowIndex) {
                array_splice($rows, $rowIndex, 1);
                array_splice($basis, $rowIndex, 1);
            }

            $columnMap = [];
            $nextColumn = 0;

            for ($column = 0; $column < $columnCount; $column++) {
                if (! isset($artificialSet[$column])) {
                    $columnMap[$column] = $nextColumn++;
                }
            }

            foreach ($rows as $rowIndex => $row) {
                $reducedRow = array_fill(0, $nextColumn + 1, 0.0);

                foreach ($columnMap as $oldColumn => $newColumn) {
                    $reducedRow[$newColumn] = $row[$oldColumn];
                }

                $reducedRow[$nextColumn] = $row[$columnCount];
                $rows[$rowIndex] = $reducedRow;
                $basis[$rowIndex] = $columnMap[$basis[$rowIndex]];
            }

            $columnCount = $nextColumn;
        }

        $phaseTwoCosts = array_fill(0, $columnCount, 0.0);
        $direction = $sense === 'max' ? 1.0 : -1.0;

        foreach ($objectiveCoefficients as $column => $coefficient) {
            $phaseTwoCosts[$column] = (float) $coefficient * $direction;
        }

        $objective = $this->objectiveRow($rows, $basis, $phaseTwoCosts);
        $phaseTwoResult = $this->runSimplex($rows, $objective, $basis, $columnCount);

        if ($phaseTwoResult !== 'optimal') {
            return $this->emptyResult($phaseTwoResult, $variableCount);
        }

        $variables = array_fill(0, $variableCount, 0.0);

        foreach ($basis as $rowIndex => $basicColumn) {
            if ($basicColumn < $variableCount) {
                $value = $rows[$rowIndex][$columnCount];
                $variables[$basicColumn] = abs($value) <= self::EPSILON ? 0.0 : $value;
            }
        }

        $objectiveValue = 0.0;

        foreach ($objectiveCoefficients as $column => $coefficient) {
            $objectiveValue += (float) $coefficient * $variables[$column];
        }

        return [
            'status' => 'optimal',
            'objective_value' => $objectiveValue,
            'variables' => $variables,
        ];
    }

    /**
     * @param  list<list<float>>  $rows
     * @param  list<int>  $basis
     * @param  list<float>  $costs
     * @return list<float>
     */
    private function objectiveRow(array $rows, array $basis, array $costs): array
    {
        $columnCount = count($costs);
        $objective = array_fill(0, $columnCount + 1, 0.0);

        foreach ($costs as $column => $cost) {
            $objective[$column] = -$cost;
        }

        foreach ($basis as $rowIndex => $basicColumn) {
            $basicCost = $costs[$basicColumn];

            if (abs($basicCost) <= self::EPSILON) {
                continue;
            }

            for ($column = 0; $column <= $columnCount; $column++) {
                $objective[$column] += $basicCost * $rows[$rowIndex][$column];
            }
        }

        return $objective;
    }

    /**
     * @param  list<list<float>>  $rows
     * @param  list<float>  $objective
     * @param  list<int>  $basis
     * @return 'optimal'|'unbounded'|'iteration_limit'
     */
    private function runSimplex(array &$rows, array &$objective, array &$basis, int $columnCount): string
    {
        for ($iteration = 0; $iteration < self::MAX_ITERATIONS; $iteration++) {
            $enteringColumn = null;

            for ($column = 0; $column < $columnCount; $column++) {
                if ($objective[$column] < -self::EPSILON) {
                    $enteringColumn = $column;
                    break;
                }
            }

            if ($enteringColumn === null) {
                return 'optimal';
            }

            $leavingRow = null;
            $minimumRatio = INF;

            foreach ($rows as $rowIndex => $row) {
                $coefficient = $row[$enteringColumn];

                if ($coefficient <= self::EPSILON) {
                    continue;
                }

                $ratio = max(0.0, $row[$columnCount]) / $coefficient;

                if (
                    $ratio < $minimumRatio - self::EPSILON
                    || (
                        abs($ratio - $minimumRatio) <= self::EPSILON
                        && ($leavingRow === null || $basis[$rowIndex] < $basis[$leavingRow])
                    )
                ) {
                    $minimumRatio = $ratio;
                    $leavingRow = $rowIndex;
                }
            }

            if ($leavingRow === null) {
                return 'unbounded';
            }

            $this->pivot($rows, $objective, $basis, $leavingRow, $enteringColumn, $columnCount);
        }

        return 'iteration_limit';
    }

    /**
     * @param  list<list<float>>  $rows
     * @param  list<float>  $objective
     * @param  list<int>  $basis
     */
    private function pivot(
        array &$rows,
        array &$objective,
        array &$basis,
        int $pivotRow,
        int $pivotColumn,
        int $columnCount,
    ): void {
        $pivotValue = $rows[$pivotRow][$pivotColumn];

        foreach ($rows[$pivotRow] as $column => $value) {
            $rows[$pivotRow][$column] = $value / $pivotValue;
        }

        foreach ($rows as $rowIndex => $row) {
            if ($rowIndex === $pivotRow) {
                continue;
            }

            $factor = $row[$pivotColumn];

            if (abs($factor) <= self::EPSILON) {
                continue;
            }

            for ($column = 0; $column <= $columnCount; $column++) {
                $rows[$rowIndex][$column] -= $factor * $rows[$pivotRow][$column];
            }
        }

        $objectiveFactor = $objective[$pivotColumn];

        if (abs($objectiveFactor) > self::EPSILON) {
            for ($column = 0; $column <= $columnCount; $column++) {
                $objective[$column] -= $objectiveFactor * $rows[$pivotRow][$column];
            }
        }

        $basis[$pivotRow] = $pivotColumn;
    }

    /**
     * @return array{status: 'infeasible'|'unbounded'|'iteration_limit', objective_value: null, variables: list<float>}
     */
    private function emptyResult(string $status, int $variableCount): array
    {
        return [
            'status' => $status,
            'objective_value' => null,
            'variables' => array_fill(0, $variableCount, 0.0),
        ];
    }
}
