const benefits = [
  {
    number: "01",
    title: "Everything in one place",
    description: "Keep your courses, lessons, and assignments organized.",
  },
  {
    number: "02",
    title: "Progress you can see",
    description: "Track your learning and celebrate every milestone.",
  },
  {
    number: "03",
    title: "Build a learning habit",
    description: "Set your goals and make steady progress every day.",
  },
];

export default function AuthBrandPanel() {
  return (
    <aside className="relative hidden overflow-hidden bg-slate-950 p-12 text-white lg:flex lg:flex-col xl:p-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-32 h-96 w-96 rounded-full bg-indigo-600/20 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-violet-600/20 blur-3xl"
      />

      <p className="relative text-2xl font-bold tracking-tight">
        Edu<span className="text-indigo-400">Track</span>
      </p>

      <div className="relative my-auto py-16">
        <h2 className="max-w-lg text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">
          Your learning journey,
          <span className="block text-indigo-400">organised.</span>
        </h2>

        <p className="mt-6 max-w-md text-base leading-7 text-slate-400">
          A space to learn, stay focused, and take the next step toward
          your goals.
        </p>

        <ul className="mt-10 space-y-7">
          {benefits.map((benefit) => (
            <li key={benefit.number} className="flex items-start gap-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-indigo-400/20 bg-indigo-400/10 text-sm font-semibold text-indigo-300">
                {benefit.number}
              </span>

              <div>
                <h3 className="font-medium">{benefit.title}</h3>
                <p className="mt-1 max-w-sm text-sm leading-6 text-slate-400">
                  {benefit.description}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <p className="relative text-xs text-slate-500">
        One lesson closer to your goals.
      </p>
    </aside>
  );
}