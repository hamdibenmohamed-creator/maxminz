import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowLeft, Check, Clock3, Trash2 } from 'lucide-react';

interface Constraint {
    coefficients: number[];
    operator: '<=' | '>=' | '=';
    rhs: number;
}

interface Problem {
    id: number;
    name: string;
    objective_type: 'min' | 'max';
    variable_count: number;
    objective_coefficients: number[];
    constraints: Constraint[];
    constraints_count: number;
    status: 'optimal' | 'infeasible' | 'unbounded' | 'iteration_limit';
    objective_value: number | null;
    solution: Record<string, number> | null;
    created_at: string | null;
}

interface ProblemShowProps {
    problem: Problem;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Overview', href: '/dashboard' },
    { title: 'Problem history', href: '/problems' },
    { title: 'Solution', href: '#' },
];

function formatNumber(value: number): string {
    return Number(value.toFixed(4)).toString();
}

function objectiveExpression(coefficients: number[]): string {
    return coefficients
        .map((coefficient, index) => `${index > 0 && coefficient >= 0 ? '+ ' : ''}${formatNumber(coefficient)}x${index + 1}`)
        .join(' ')
        .replace(/\+ -/g, '- ');
}

function constraintExpression(constraint: Constraint): string {
    const terms = constraint.coefficients
        .map((coefficient, index) => `${index > 0 && coefficient >= 0 ? '+ ' : ''}${formatNumber(coefficient)}x${index + 1}`)
        .join(' ')
        .replace(/\+ -/g, '- ');

    return `${terms} ${constraint.operator} ${formatNumber(constraint.rhs)}`;
}

export default function ShowProblem({ problem }: ProblemShowProps) {
    const { flash } = usePage<SharedData>().props;
    const isOptimal = problem.status === 'optimal';

    const deleteProblem = () => {
        if (window.confirm(`Delete "${problem.name}" and its saved constraints?`)) {
            router.delete(route('problems.destroy', problem.id));
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={problem.name} />
            <div className="min-h-screen w-full bg-[#f7f8f6]">
                <div className="mx-auto w-full max-w-5xl space-y-6 p-5 text-[#18221d] sm:p-8">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <Link
                                href={route('problems.index')}
                                className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-[#748178] hover:text-[#153c31]"
                            >
                                <ArrowLeft size={15} /> Back to problem history
                            </Link>
                            <p className="text-sm font-medium text-emerald-800">Saved optimization</p>
                            <h1 className="mt-1 text-3xl font-semibold tracking-tight">{problem.name}</h1>
                            <p className="mt-2 flex items-center gap-2 text-sm text-[#7b887f]">
                                <Clock3 size={14} /> {problem.created_at ? new Date(problem.created_at).toLocaleString() : 'Saved model'}
                            </p>
                        </div>
                        <button
                            onClick={deleteProblem}
                            className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-full border border-[#eadedb] px-4 text-sm font-semibold text-[#925b52] transition hover:bg-red-50 sm:self-auto"
                        >
                            <Trash2 size={15} /> Delete model
                        </button>
                    </header>

                    {flash.success && (
                        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
                            {flash.success}
                        </div>
                    )}

                    <section
                        className={`rounded-2xl border p-5 sm:p-7 ${isOptimal ? 'border-emerald-200 bg-[#f2f8f3]' : 'border-amber-200 bg-amber-50'}`}
                    >
                        <div className="flex items-start gap-4">
                            <span
                                className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${isOptimal ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'}`}
                            >
                                {isOptimal ? <Check size={19} /> : <span className="text-lg font-semibold">!</span>}
                            </span>
                            <div className="flex-1">
                                <p
                                    className={`text-xs font-semibold tracking-[0.13em] uppercase ${isOptimal ? 'text-emerald-800' : 'text-amber-800'}`}
                                >
                                    {isOptimal ? 'Optimal solution' : problem.status.replace('_', ' ')}
                                </p>
                                <p className="mt-1 text-sm leading-6 text-[#59675e]">
                                    {isOptimal
                                        ? 'The best feasible solution for this model is shown below.'
                                        : problem.status === 'infeasible'
                                          ? 'These constraints cannot all be satisfied at the same time.'
                                          : problem.status === 'unbounded'
                                            ? 'The objective can improve without bound under these constraints.'
                                            : 'The solver reached its iteration limit before finding a result.'}
                                </p>
                            </div>
                        </div>

                        {isOptimal && problem.solution && (
                            <div className="mt-6 grid gap-3 sm:grid-cols-[1.3fr_repeat(auto-fit,minmax(110px,1fr))]">
                                <div className="rounded-xl bg-[#153c31] p-4 text-white">
                                    <p className="text-xs font-medium text-emerald-100/75">Objective value · Z</p>
                                    <p className="mt-1.5 text-3xl font-semibold tabular-nums">{formatNumber(problem.objective_value ?? 0)}</p>
                                </div>
                                {Object.entries(problem.solution).map(([variable, value]) => (
                                    <div key={variable} className="rounded-xl border border-[#dce8dd] bg-white p-4">
                                        <p className="font-mono text-xs text-[#829087]">{variable}</p>
                                        <p className="mt-1.5 text-xl font-semibold tabular-nums">{formatNumber(value)}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    <section className="grid gap-5 lg:grid-cols-[.9fr_1.1fr]">
                        <article className="rounded-2xl border border-[#e5e9e5] bg-white p-5 sm:p-6">
                            <div className="mb-5">
                                <p className="text-xs font-semibold tracking-[0.13em] text-emerald-800 uppercase">Objective function</p>
                                <h2 className="mt-1 font-semibold">{problem.objective_type === 'max' ? 'Maximize' : 'Minimize'} Z</h2>
                            </div>
                            <div className="rounded-xl bg-[#f7f9f6] px-4 py-5 font-mono text-sm leading-7 text-[#33463a]">
                                Z = {objectiveExpression(problem.objective_coefficients)}
                            </div>
                            <p className="mt-4 text-xs leading-5 text-[#87938b]">All variables are constrained to be non-negative.</p>
                        </article>

                        <article className="rounded-2xl border border-[#e5e9e5] bg-white p-5 sm:p-6">
                            <div className="mb-5 flex items-end justify-between">
                                <div>
                                    <p className="text-xs font-semibold tracking-[0.13em] text-emerald-800 uppercase">Model limits</p>
                                    <h2 className="mt-1 font-semibold">Constraints</h2>
                                </div>
                                <span className="text-xs text-[#849087]">{problem.constraints.length} total</span>
                            </div>
                            <div className="space-y-2.5">
                                {problem.constraints.map((constraint, index) => {
                                    const activity = constraint.coefficients.reduce(
                                        (total, coefficient, variableIndex) =>
                                            total + coefficient * (problem.solution?.[`x${variableIndex + 1}`] ?? 0),
                                        0,
                                    );
                                    const slack =
                                        constraint.operator === '<='
                                            ? constraint.rhs - activity
                                            : constraint.operator === '>='
                                              ? activity - constraint.rhs
                                              : Math.abs(activity - constraint.rhs);
                                    const isBinding = isOptimal && Math.abs(slack) < 1e-6;

                                    return (
                                        <div
                                            key={index}
                                            className="flex flex-col gap-2 rounded-xl bg-[#f8faf7] px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                                        >
                                            <div className="flex items-center gap-3">
                                                <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-white font-mono text-[11px] font-semibold text-[#77847b]">
                                                    C{index + 1}
                                                </span>
                                                <span className="font-mono text-sm">{constraintExpression(constraint)}</span>
                                            </div>
                                            {isOptimal && (
                                                <span
                                                    className={`pl-10 text-xs font-medium sm:pl-0 ${isBinding ? 'text-emerald-800' : 'text-[#849087]'}`}
                                                >
                                                    {isBinding ? 'Binding' : `Slack ${formatNumber(slack)}`}
                                                </span>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </article>
                    </section>
                </div>
            </div>
        </AppLayout>
    );
}
