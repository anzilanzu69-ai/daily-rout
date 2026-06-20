import {
  CalendarCheck,
  CheckCircle2,
  Clock3,
  Code2,
  Flame,
  GitBranch,
  ListChecks,
  Target,
} from "lucide-react";

const routines = [
  {
    time: "09:00",
    title: "Plan the build",
    detail: "Pick one shipping outcome, review blockers, and queue the first task.",
    icon: Target,
  },
  {
    time: "11:30",
    title: "Deep work sprint",
    detail: "Protect a 90-minute implementation block with notifications off.",
    icon: Code2,
  },
  {
    time: "15:00",
    title: "Review and polish",
    detail: "Run checks, tighten naming, and capture follow-ups while context is fresh.",
    icon: GitBranch,
  },
];

const habits = [
  "Open the issue before the editor",
  "Write the smallest useful test",
  "Ship notes with every handoff",
  "Close loops before opening new ones",
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f6f8fb] text-[#172033]">
      <section className="mx-auto grid min-h-screen w-full max-w-6xl gap-8 px-6 py-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:px-10">
        <div className="space-y-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#dbe3ef] bg-white px-3 py-1 text-sm font-medium text-[#4d607c]">
            <Flame size={16} aria-hidden="true" />
            Built for steady developer momentum
          </div>

          <div className="space-y-5">
            <h1 className="max-w-3xl text-5xl font-semibold tracking-normal text-[#111827] sm:text-6xl">
              Dev Routine Pro
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-[#53627a]">
              A calm daily dashboard for planning deep work, tracking healthy
              engineering habits, and ending each day with a clean handoff.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {[
              ["Today", "4 focus blocks"],
              ["Streak", "12 days"],
              ["Review", "2 open loops"],
            ].map(([label, value]) => (
              <div
                className="rounded-lg border border-[#dbe3ef] bg-white p-4 shadow-sm"
                key={label}
              >
                <p className="text-sm text-[#68758b]">{label}</p>
                <p className="mt-2 text-xl font-semibold text-[#172033]">
                  {value}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-[#dbe3ef] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#e7edf5] pb-4">
            <div>
              <p className="text-sm font-medium text-[#68758b]">Daily Flow</p>
              <h2 className="mt-1 text-2xl font-semibold">Monday routine</h2>
            </div>
            <CalendarCheck className="text-[#2563eb]" aria-hidden="true" />
          </div>

          <div className="mt-5 space-y-4">
            {routines.map(({ detail, icon: Icon, time, title }) => (
              <article
                className="grid grid-cols-[auto_1fr] gap-4 rounded-lg border border-[#e7edf5] p-4"
                key={title}
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#eaf1ff] text-[#2563eb]">
                  <Icon size={20} aria-hidden="true" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <h3 className="font-semibold">{title}</h3>
                    <span className="inline-flex items-center gap-1 text-sm text-[#68758b]">
                      <Clock3 size={14} aria-hidden="true" />
                      {time}
                    </span>
                  </div>
                  <p className="mt-2 leading-7 text-[#53627a]">{detail}</p>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-6 rounded-lg bg-[#172033] p-5 text-white">
            <div className="flex items-center gap-2">
              <ListChecks size={20} aria-hidden="true" />
              <h2 className="font-semibold">Baseline habits</h2>
            </div>
            <ul className="mt-4 grid gap-3">
              {habits.map((habit) => (
                <li className="flex items-start gap-3" key={habit}>
                  <CheckCircle2
                    className="mt-0.5 shrink-0 text-[#8fd6b7]"
                    size={18}
                    aria-hidden="true"
                  />
                  <span className="text-sm leading-6 text-[#dbe5f2]">
                    {habit}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}
