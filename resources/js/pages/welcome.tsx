import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, Check, ChevronRight, CircleDot, LockKeyhole, Sigma } from 'lucide-react';

const exampleConstraints = [
    ['x₁ + x₂', '≤', '4'],
    ['x₁', '≤', '2'],
    ['x₂', '≤', '3'],
];

export default function Welcome() {
    const { auth } = usePage<SharedData>().props;

    return (
        <>
            <Head title="Linear optimization, made clear" />
            <div className="min-h-screen bg-[#f7f8f6] text-[#18221d]">
                <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
                    <Link href="/" className="flex items-center gap-3" aria-label="MaxMinz home">
                        <span className="flex size-10 items-center justify-center rounded-xl bg-[#153c31] text-emerald-100">
                            <Sigma size={22} />
                        </span>
                        <span className="text-lg font-semibold tracking-tight">
                            maxminz<span className="text-emerald-700">.</span>
                        </span>
                    </Link>
                    <nav className="flex items-center gap-3">
                        {auth.user ? (
                            <Link
                                href={route('dashboard')}
                                className="inline-flex items-center gap-2 rounded-full bg-[#153c31] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#205544]"
                            >
                                Open workspace <ArrowRight size={16} />
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href={route('login')}
                                    className="rounded-full px-4 py-2.5 text-sm font-medium text-[#53635a] transition hover:bg-white"
                                >
                                    Log in
                                </Link>
                                <Link
                                    href={route('register')}
                                    className="rounded-full bg-[#153c31] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#205544]"
                                >
                                    Create account
                                </Link>
                            </>
                        )}
                    </nav>
                </header>

                <main>
                    <section className="mx-auto grid max-w-7xl items-center gap-14 px-6 pt-12 pb-20 lg:grid-cols-[1.05fr_.95fr] lg:px-10 lg:pt-20 lg:pb-28">
                        <div>
                            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold tracking-[0.16em] text-emerald-900 uppercase">
                                <CircleDot size={13} /> A clearer way to find the optimum
                            </p>
                            <h1 className="max-w-2xl text-5xl leading-[1.06] font-semibold tracking-[-0.045em] sm:text-6xl lg:text-[4.25rem]">
                                Good decisions start with a <span className="text-emerald-800">better model.</span>
                            </h1>
                            <p className="mt-6 max-w-xl text-lg leading-8 text-[#64736a]">
                                Set your objective. Add the constraints. Get a clear solution—and keep every model in your own private workspace.
                            </p>
                            <div className="mt-9 flex flex-wrap items-center gap-3">
                                <Link
                                    href={auth.user ? route('problems.create') : route('register')}
                                    className="inline-flex items-center gap-2 rounded-full bg-[#153c31] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-950/10 transition hover:-translate-y-0.5 hover:bg-[#205544]"
                                >
                                    Start optimizing <ArrowRight size={16} />
                                </Link>
                                {!auth.user && (
                                    <Link
                                        href={route('login')}
                                        className="rounded-full px-5 py-3.5 text-sm font-semibold text-[#46564d] transition hover:bg-white"
                                    >
                                        I already have an account
                                    </Link>
                                )}
                            </div>
                            <div className="mt-12 flex flex-wrap gap-x-7 gap-y-3 border-t border-[#e1e7e2] pt-6 text-sm text-[#69776e]">
                                <span className="inline-flex items-center gap-2">
                                    <Check size={15} className="text-emerald-700" /> Minimize or maximize
                                </span>
                                <span className="inline-flex items-center gap-2">
                                    <Check size={15} className="text-emerald-700" /> Three constraint types
                                </span>
                                <span className="inline-flex items-center gap-2">
                                    <LockKeyhole size={15} className="text-emerald-700" /> Private saved history
                                </span>
                            </div>
                        </div>

                        <div className="relative">
                            <div className="absolute -inset-8 rounded-[2.5rem] bg-gradient-to-br from-emerald-100 via-transparent to-amber-100/80 blur-2xl" />
                            <div className="relative overflow-hidden rounded-[1.75rem] border border-[#dfe7df] bg-white p-6 shadow-[0_30px_90px_-40px_rgba(27,65,49,0.3)] sm:p-8">
                                <div className="flex items-start justify-between border-b border-[#edf1ed] pb-5">
                                    <div>
                                        <p className="text-xs font-semibold tracking-[0.16em] text-[#829087] uppercase">A sample problem</p>
                                        <h2 className="mt-1 text-lg font-semibold">Weekly production plan</h2>
                                    </div>
                                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">Solved</span>
                                </div>
                                <div className="py-6">
                                    <p className="text-xs font-semibold tracking-[0.14em] text-[#829087] uppercase">Maximize</p>
                                    <p className="mt-2 font-mono text-xl font-medium">Z = 3x₁ + 2x₂</p>
                                    <div className="mt-5 space-y-3 rounded-2xl bg-[#f7f9f6] p-5 font-mono text-sm">
                                        {exampleConstraints.map(([expression, relation, limit]) => (
                                            <p key={expression}>
                                                {expression} <span className="font-semibold text-emerald-800">{relation}</span> {limit}
                                            </p>
                                        ))}
                                        <p className="pt-1 text-xs text-[#88958d]">x₁, x₂ ≥ 0</p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-3 border-t border-[#edf1ed] pt-5 sm:grid-cols-[1.4fr_1fr_1fr]">
                                    <div className="col-span-2 rounded-2xl bg-[#eaf4ed] p-4 sm:col-span-1">
                                        <p className="text-xs font-medium text-emerald-800">Best objective value</p>
                                        <p className="mt-1 text-2xl font-semibold text-[#153c31]">10</p>
                                    </div>
                                    <div className="rounded-xl border border-[#e7ece7] p-3.5">
                                        <p className="text-xs text-[#829087]">x₁</p>
                                        <p className="mt-1 font-mono font-semibold">2</p>
                                    </div>
                                    <div className="rounded-xl border border-[#e7ece7] p-3.5">
                                        <p className="text-xs text-[#829087]">x₂</p>
                                        <p className="mt-1 font-mono font-semibold">2</p>
                                    </div>
                                </div>
                                <div className="mt-5 flex items-center justify-between rounded-xl bg-[#fbfcfa] px-4 py-3 text-xs text-[#738078]">
                                    <span>Inputs and results saved together</span>
                                    <ChevronRight size={15} />
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="border-y border-[#e4e9e4] bg-white">
                        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-10 sm:grid-cols-3 lg:px-10">
                            {[
                                ['01', 'Describe your model', 'Choose min or max, add variables, and enter each constraint.'],
                                ['02', 'Find the best solution', 'The simplex method checks feasibility and finds the optimum.'],
                                ['03', 'Keep your work', 'Review the objective, variable values, and constraints whenever you return.'],
                            ].map(([step, title, description]) => (
                                <div key={step} className="flex gap-4">
                                    <span className="font-mono text-sm font-semibold text-emerald-800">{step}</span>
                                    <div>
                                        <h3 className="font-semibold">{title}</h3>
                                        <p className="mt-1.5 max-w-xs text-sm leading-6 text-[#758178]">{description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                </main>

                <footer className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-7 text-sm text-[#829087] sm:flex-row sm:items-center sm:justify-between lg:px-10">
                    <span>
                        maxminz<span className="text-emerald-700">.</span> — linear optimization, made clear
                    </span>
                    <span>Models are private to your account.</span>
                </footer>
            </div>
        </>
    );
}
