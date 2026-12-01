import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ArrowRight, ArrowUpRight, CircleCheck, FilePlus2, Layers3, TrendingUp } from 'lucide-react';

interface ProblemSummary {
    id: number;
    name: string;
    objective_type: 'min' | 'max';
    status: 'optimal' | 'infeasible' | 'unbounded' | 'iteration_limit';
    objective_value: number | null;
    created_at: string | null;
}

interface DashboardProps {
    stats: {
        total: number;
        optimal: number;
        maximizations: number;
        minimizations: number;
    };
    recentProblems: ProblemSummary[];
}

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Overview', href: '/dashboard' }];

function formatNumber(value: number): string {
    return Number(value.toFixed(4)).toString();
}

export default function Dashboard({ stats, recentProblems }: DashboardProps) {
    const cards = [
        { label: 'Saved models', value: stats.total, icon: Layers3, note: 'Across your workspace' },
        { label: 'Optimal solutions', value: stats.optimal, icon: CircleCheck, note: 'Feasible best outcomes' },
        { label: 'Maximizations', value: stats.maximizations, icon: TrendingUp, note: `${stats.minimizations} minimizations` },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Overview" />
            <div className="min-h-screen w-full bg-[#f7f8f6]">
                <div className="mx-auto w-full max-w-7xl space-y-8 p-5 text-[#18221d] sm:p-8">
                    <section className="flex flex-col justify-between gap-5 rounded-3xl bg-[#153c31] p-7 text-white sm:flex-row sm:items-end sm:p-9">
                        <div>
                            <p className="text-sm font-medium text-emerald-200">Your optimization workspace</p>
                            <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Make the numbers work.</h1>
                            <p className="mt-3 max-w-xl text-sm leading-6 text-emerald-50/75">
                                Build a linear model, find its best solution, and keep every result organized in one place.
                            </p>
                        </div>
                        <Link
                            href={route('problems.create')}
                            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-[#153c31] transition hover:bg-emerald-50"
                        >
                            <FilePlus2 size={17} /> New optimization
                        </Link>
                    </section>

                    <section className="grid gap-4 sm:grid-cols-3">
                        {cards.map(({ label, value, icon: Icon, note }) => (
                            <article key={label} className="rounded-2xl border border-[#e5e9e5] bg-white p-5 shadow-sm shadow-neutral-900/[0.02]">
                                <div className="flex items-center justify-between">
                                    <p className="text-sm font-medium text-[#718078]">{label}</p>
                                    <span className="flex size-9 items-center justify-center rounded-xl bg-[#edf5ef] text-emerald-800">
                                        <Icon size={18} />
                                    </span>
                                </div>
                                <p className="mt-5 text-3xl font-semibold tracking-tight">{value}</p>
                                <p className="mt-1 text-xs text-[#88948d]">{note}</p>
                            </article>
                        ))}
                    </section>

                    <section className="overflow-hidden rounded-2xl border border-[#e5e9e5] bg-white">
                        <div className="flex flex-col justify-between gap-3 border-b border-[#edf0ed] px-5 py-5 sm:flex-row sm:items-center sm:px-6">
                            <div>
                                <h2 className="font-semibold">Recent models</h2>
                                <p className="mt-1 text-sm text-[#849087]">Your latest saved optimizations</p>
                            </div>
                            {recentProblems.length > 0 && (
                                <Link
                                    href={route('problems.index')}
                                    className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-800 hover:text-emerald-950"
                                >
                                    View all <ArrowRight size={15} />
                                </Link>
                            )}
                        </div>

                        {recentProblems.length === 0 ? (
                            <div className="px-6 py-14 text-center">
                                <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-[#edf5ef] text-emerald-800">
                                    <Layers3 size={21} />
                                </div>
                                <h3 className="mt-4 font-semibold">Your workspace is ready</h3>
                                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#849087]">
                                    Create your first model to see the objective, constraints, and solution saved here.
                                </p>
                                <Link
                                    href={route('problems.create')}
                                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#153c31] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#205544]"
                                >
                                    Create a model <ArrowUpRight size={15} />
                                </Link>
                            </div>
                        ) : (
                            <div className="divide-y divide-[#edf0ed]">
                                {recentProblems.map((problem) => (
                                    <Link
                                        key={problem.id}
                                        href={route('problems.show', problem.id)}
                                        className="flex flex-col gap-3 px-5 py-4 transition hover:bg-[#fafbf9] sm:flex-row sm:items-center sm:justify-between sm:px-6"
                                    >
                                        <div className="flex min-w-0 items-center gap-3">
                                            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#f2f5f2] font-mono text-xs font-semibold text-[#526359]">
                                                Z
                                            </span>
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-semibold">{problem.name}</p>
                                                <p className="mt-1 text-xs text-[#849087]">
                                                    {problem.objective_type === 'max' ? 'Maximize' : 'Minimize'} ·{' '}
                                                    {problem.created_at ? new Date(problem.created_at).toLocaleDateString() : ''}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4 pl-[52px] sm:pl-0">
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
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </AppLayout>
    );
}
