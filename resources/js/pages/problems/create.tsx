import InputError from '@/components/input-error';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { type FormDataConvertible } from '@inertiajs/core';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, Plus, Trash2 } from 'lucide-react';
import { type FormEventHandler } from 'react';

type ObjectiveType = 'min' | 'max';
type ConstraintOperator = '<=' | '>=' | '=';

interface ConstraintInput {
    [key: string]: FormDataConvertible;
    coefficients: string[];
    operator: ConstraintOperator;
    rhs: string;
}

interface ProblemForm {
    [key: string]: FormDataConvertible;
    name: string;
    objective_type: ObjectiveType;
    variable_count: number;
    objective_coefficients: string[];
    constraints: ConstraintInput[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Overview', href: '/dashboard' },
    { title: 'New optimization', href: '/problems/create' },
];

function blankConstraint(variableCount: number): ConstraintInput {
    return {
        coefficients: Array.from({ length: variableCount }, () => '0'),
        operator: '<=',
        rhs: '',
    };
}

export default function CreateProblem() {
    const { data, setData, post, processing, errors } = useForm<ProblemForm>({
        name: 'Weekly production plan',
        objective_type: 'max',
        variable_count: 2,
        objective_coefficients: ['3', '2'],
        constraints: [
            { coefficients: ['1', '1'], operator: '<=', rhs: '4' },
            { coefficients: ['1', '0'], operator: '<=', rhs: '2' },
            { coefficients: ['0', '1'], operator: '<=', rhs: '3' },
        ],
    });

    const submit: FormEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault();
        post(route('problems.store'));
    };

    const changeVariableCount = (variableCount: number) => {
        setData({
            ...data,
            variable_count: variableCount,
            objective_coefficients: Array.from({ length: variableCount }, (_, index) => data.objective_coefficients[index] ?? '0'),
            constraints: data.constraints.map((constraint) => ({
                ...constraint,
                coefficients: Array.from({ length: variableCount }, (_, index) => constraint.coefficients[index] ?? '0'),
            })),
        });
    };

    const updateConstraint = <K extends keyof ConstraintInput>(constraintIndex: number, key: K, value: ConstraintInput[K]) => {
        setData(
            'constraints',
            data.constraints.map((constraint, index) => (index === constraintIndex ? { ...constraint, [key]: value } : constraint)),
        );
    };

    const updateCoefficient = (constraintIndex: number, variableIndex: number, value: string) => {
        const coefficients = [...data.constraints[constraintIndex].coefficients];
        coefficients[variableIndex] = value;
        updateConstraint(constraintIndex, 'coefficients', coefficients);
    };
    const constraintErrors = Object.entries(errors).filter(([field]) => field.startsWith('constraints.'));

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="New optimization" />
            <div className="min-h-screen w-full bg-[#f7f8f6]">
                <div className="mx-auto w-full max-w-5xl space-y-7 p-5 text-[#18221d] sm:p-8">
                    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <Link
                                href={route('dashboard')}
                                className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-[#748178] hover:text-[#153c31]"
                            >
                                <ArrowLeft size={15} /> Back to overview
                            </Link>
                            <p className="text-sm font-medium text-emerald-800">Build your model</p>
                            <h1 className="mt-1 text-3xl font-semibold tracking-tight">New optimization</h1>
                            <p className="mt-2 text-sm text-[#7b887f]">
                                Enter an objective and its constraints. Variables are assumed to be non-negative.
                            </p>
                        </div>
                        <div className="rounded-2xl border border-[#e6ebe6] bg-white px-4 py-3 text-xs text-[#77847b]">
                            Supports <span className="font-semibold text-[#273b30]">≤ &nbsp; ≥ &nbsp; =</span>
                        </div>
                    </header>

                    <form onSubmit={submit} className="space-y-5">
                        <section className="rounded-2xl border border-[#e5e9e5] bg-white p-5 sm:p-7">
                            <div className="mb-6 flex items-start gap-4">
                                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#edf5ef] text-sm font-semibold text-emerald-900">
                                    01
                                </span>
                                <div>
                                    <h2 className="font-semibold">Problem setup</h2>
                                    <p className="mt-1 text-sm text-[#829087]">Name your model and choose what you want to optimize.</p>
                                </div>
                            </div>

                            <div className="grid gap-5 md:grid-cols-[1.4fr_.8fr_.8fr]">
                                <label className="grid gap-2 text-sm font-medium">
                                    Model name
                                    <input
                                        value={data.name}
                                        onChange={(event) => setData('name', event.target.value)}
                                        className="h-11 rounded-xl border border-[#dfe5df] bg-white px-3.5 text-sm font-normal transition outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10"
                                        placeholder="e.g. Weekly production plan"
                                        maxLength={100}
                                        required
                                    />
                                    <InputError message={errors.name} />
                                </label>
                                <label className="grid gap-2 text-sm font-medium">
                                    Objective
                                    <select
                                        value={data.objective_type}
                                        onChange={(event) => setData('objective_type', event.target.value as ObjectiveType)}
                                        className="h-11 rounded-xl border border-[#dfe5df] bg-white px-3.5 text-sm outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10"
                                    >
                                        <option value="max">Maximize</option>
                                        <option value="min">Minimize</option>
                                    </select>
                                </label>
                                <label className="grid gap-2 text-sm font-medium">
                                    Variables
                                    <select
                                        value={data.variable_count}
                                        onChange={(event) => changeVariableCount(Number(event.target.value))}
                                        className="h-11 rounded-xl border border-[#dfe5df] bg-white px-3.5 text-sm outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10"
                                    >
                                        {Array.from({ length: 8 }, (_, index) => index + 1).map((count) => (
                                            <option key={count} value={count}>
                                                {count} variable{count === 1 ? '' : 's'}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                            </div>
                        </section>

                        <section className="rounded-2xl border border-[#e5e9e5] bg-white p-5 sm:p-7">
                            <div className="mb-6 flex items-start gap-4">
                                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#edf5ef] text-sm font-semibold text-emerald-900">
                                    02
                                </span>
                                <div>
                                    <h2 className="font-semibold">Objective function</h2>
                                    <p className="mt-1 text-sm text-[#829087]">Set the coefficient for each variable in your objective.</p>
                                </div>
                            </div>

                            <div className="rounded-2xl bg-[#f7f9f6] p-4 sm:p-5">
                                <div className="mb-4 font-mono text-sm text-[#6c7a71]">
                                    {data.objective_type === 'max' ? 'Maximize' : 'Minimize'} <span className="font-semibold text-[#263b30]">Z</span>{' '}
                                    =
                                </div>
                                <div className="flex flex-wrap items-center gap-3">
                                    {data.objective_coefficients.map((coefficient, index) => (
                                        <div key={index} className="flex items-center gap-2">
                                            {index > 0 && <span className="font-mono text-[#839087]">+</span>}
                                            <input
                                                type="number"
                                                step="any"
                                                value={coefficient}
                                                aria-label={`Objective coefficient for x${index + 1}`}
                                                onChange={(event) => {
                                                    const objectiveCoefficients = [...data.objective_coefficients];
                                                    objectiveCoefficients[index] = event.target.value;
                                                    setData('objective_coefficients', objectiveCoefficients);
                                                }}
                                                className="h-11 w-24 rounded-xl border border-[#dfe5df] bg-white px-3 text-center font-mono text-sm outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10"
                                                required
                                            />
                                            <span className="font-mono text-sm font-semibold text-[#293d32]">x{index + 1}</span>
                                        </div>
                                    ))}
                                </div>
                                <InputError message={errors.objective_coefficients} className="mt-3" />
                            </div>
                        </section>

                        <section className="rounded-2xl border border-[#e5e9e5] bg-white p-5 sm:p-7">
                            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                <div className="flex items-start gap-4">
                                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#edf5ef] text-sm font-semibold text-emerald-900">
                                        03
                                    </span>
                                    <div>
                                        <h2 className="font-semibold">Constraints</h2>
                                        <p className="mt-1 text-sm text-[#829087]">Define the limits that your solution must satisfy.</p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setData('constraints', [...data.constraints, blankConstraint(data.variable_count)])}
                                    disabled={data.constraints.length >= 20}
                                    className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-[#dfe5df] px-4 text-sm font-semibold text-[#42564a] transition hover:bg-[#f6f9f6] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <Plus size={15} /> Add constraint
                                </button>
                            </div>

                            <div className="space-y-3">
                                {data.constraints.map((constraint, constraintIndex) => (
                                    <div key={constraintIndex} className="rounded-2xl border border-[#edf0ed] bg-[#fcfdfb] p-4">
                                        <div className="mb-3 flex items-center justify-between">
                                            <span className="text-xs font-semibold tracking-[0.12em] text-[#829087] uppercase">
                                                Constraint {constraintIndex + 1}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setData(
                                                        'constraints',
                                                        data.constraints.filter((_, index) => index !== constraintIndex),
                                                    )
                                                }
                                                disabled={data.constraints.length <= 1}
                                                aria-label={`Remove constraint ${constraintIndex + 1}`}
                                                className="flex size-8 items-center justify-center rounded-lg text-[#9a6b63] transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
                                            >
                                                <Trash2 size={15} />
                                            </button>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            {constraint.coefficients.map((coefficient, variableIndex) => (
                                                <div key={variableIndex} className="flex items-center gap-2">
                                                    {variableIndex > 0 && <span className="font-mono text-[#a0aaa3]">+</span>}
                                                    <input
                                                        type="number"
                                                        step="any"
                                                        value={coefficient}
                                                        aria-label={`Constraint ${constraintIndex + 1} coefficient for x${variableIndex + 1}`}
                                                        onChange={(event) => updateCoefficient(constraintIndex, variableIndex, event.target.value)}
                                                        className="h-10 w-[4.5rem] rounded-lg border border-[#dfe5df] bg-white px-2 text-center font-mono text-sm outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10"
                                                        required
                                                    />
                                                    <span className="font-mono text-sm text-[#405248]">x{variableIndex + 1}</span>
                                                </div>
                                            ))}
                                            <select
                                                value={constraint.operator}
                                                aria-label={`Constraint ${constraintIndex + 1} relationship`}
                                                onChange={(event) =>
                                                    updateConstraint(constraintIndex, 'operator', event.target.value as ConstraintOperator)
                                                }
                                                className="h-10 rounded-lg border border-[#dfe5df] bg-white px-3 font-mono text-sm font-semibold text-emerald-900 outline-none focus:border-emerald-700"
                                            >
                                                <option value="<=">≤</option>
                                                <option value=">=">≥</option>
                                                <option value="=">=</option>
                                            </select>
                                            <input
                                                type="number"
                                                step="any"
                                                value={constraint.rhs}
                                                aria-label={`Constraint ${constraintIndex + 1} right-hand side`}
                                                onChange={(event) => updateConstraint(constraintIndex, 'rhs', event.target.value)}
                                                className="h-10 w-24 rounded-lg border border-[#dfe5df] bg-white px-3 text-center font-mono text-sm outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10"
                                                placeholder="limit"
                                                required
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <InputError message={errors.constraints} className="mt-3" />
                            {constraintErrors.length > 0 && (
                                <div role="alert" className="mt-3 space-y-1 text-sm text-red-600">
                                    {constraintErrors.map(([field, message]) => (
                                        <p key={field}>{message}</p>
                                    ))}
                                </div>
                            )}

                            <div className="mt-5 flex items-center gap-2 rounded-xl bg-[#f7f9f6] px-4 py-3 text-xs leading-5 text-[#77847b]">
                                <span className="font-semibold text-[#354a3c]">Non-negativity:</span>
                                {Array.from({ length: data.variable_count }, (_, index) => `x${index + 1} ≥ 0`).join(', ')}
                            </div>
                        </section>

                        <div className="flex flex-col-reverse justify-between gap-3 sm:flex-row sm:items-center">
                            <p className="text-xs leading-5 text-[#89958d]">Your model and its solution will be saved to your account.</p>
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#153c31] px-6 text-sm font-semibold text-white transition hover:bg-[#205544] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {processing ? 'Solving…' : 'Solve & save'} <ArrowRight size={16} />
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
