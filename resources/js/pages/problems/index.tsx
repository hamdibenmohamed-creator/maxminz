import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, FilePlus2, Layers3 } from 'lucide-react';

interface ProblemSummary {
    id: number;
    name: string;
    objective_type: 'min' | 'max';
    variable_count: number;
    constraints_count: number;
    status: 'optimal' | 'infeasible' | 'unbounded' | 'iteration_limit';
    objective_value: number | null;
    created_at: string | null;
}

interface ProblemsIndexProps {
    problems: ProblemSummary[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Overview', href: '/dashboard' },
    { title: 'Problem history', href: '/problems' },
];

function formatNumber(value: number): string {
    return Number(value.toFixed(4)).toString();
}

export default function ProblemsIndex({ problems }: ProblemsIndexProps) {
    const { flash } = usePage<SharedData>().props;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Problem history" />
            <div className="min-h-screen w-full bg-[#f7f8f6]">
                <div className="mx-auto w-full max-w-7xl space-y-6 p-5 text-[#18221d] sm:p-8">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <p className="text-sm font-medium text-emerald-800">Your workspace</p>
                            <h1 className="mt-1 text-3xl font-semibold tracking-tight">Problem history</h1>
                            <p className="mt-2 text-sm text-[#7b887f]">Every model, constraint, and solution you have saved.</p>
                        </div>
                        <Link
                            href={route('problems.create')}
                            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#153c31] px-5 text-sm font-semibold text-white transition hover:bg-[#205544]"
                        >
                            <FilePlus2 size={16} /> New optimization
                        </Link>
                    </header>

                    {flash.success && (
                        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
                            {flash.success}
                        </div>
                    )}

                    {problems.length === 0 ? (
                        <section className="rounded-2xl border border-[#e5e9e5] bg-white px-6 py-16 text-center">
                            <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-[#edf5ef] text-emerald-800">
                                <Layers3 size={21} />
                            </div>
                            <h2 className="mt-4 font-semibold">No saved models yet</h2>
                            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#849087]">
                                Once you solve your first model, its objective, constraints, and result will be available here.
                            </p>
                            <Link
                                href={route('problems.create')}
                                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#153c31] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#205544]"
                            >
                                Create your first model <ArrowRight size={15} />
                            </Link>
                        </section>
                    ) : (
                        <section className="overflow-hidden rounded-2xl border border-[#e5e9e5] bg-white">
                            <div className="flex items-center justify-between border-b border-[#edf0ed] px-5 py-4 sm:px-6">
                                <p className="text-sm font-semibold">
                                    {problems.length} saved {problems.length === 1 ? 'model' : 'models'}
                                </p>
                                <span className="text-xs text-[#849087]">Newest first</span>
                            </div>
                            <div className="divide-y divide-[#edf0ed]">
                                {problems.map((problem) => (
                                    <Link
                                        key={problem.id}
                                        href={route('problems.show', problem.id)}
                                        className="flex flex-col gap-4 px-5 py-5 transition hover:bg-[#fafbf9] sm:flex-row sm:items-center sm:justify-between sm:px-6"
                                    >
                                        <div className="flex min-w-0 items-center gap-4">
                                            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#edf5ef] font-mono text-sm font-semibold text-emerald-900">
                                                Z
                                            </span>
                                            <div className="min-w-0">
                                                <p className="truncate font-semibold">{problem.name}</p>
                                                <p className="mt-1.5 text-xs text-[#849087]">
                                                    {problem.objective_type === 'max' ? 'Maximize' : 'Minimize'} · {problem.variable_count} variables
                                                    · {problem.constraints_count} constraints
                                                    {problem.created_at ? ` · ${new Date(problem.created_at).toLocaleDateString()}` : ''}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3 pl-[60px] sm:pl-0">
                                            <span
                                                className={`rounded-full px-2.5 py-1 text-xs font-medium ${problem.status === 'optimal' ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'}`}
                                            >
                                                {problem.status === 'optimal' ? 'Optimal' : problem.status.replace('_', ' ')}
                                            </span>
                                            {problem.objective_value !== null && (
                                                <span className="text-sm font-semibold tabular-nums">
                                                    Z = {formatNumber(problem.objective_value)}
                                                </span>
                                            )}
                                            <ArrowRight size={16} className="text-[#9aa59e]" />
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </section>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
