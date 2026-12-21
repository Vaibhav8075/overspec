export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-4 px-6 py-16">
      <h1 className="text-4xl font-semibold tracking-tight text-balance">
        Is your LLM overspecced for the job?
      </h1>
      <p className="text-lg text-pretty">
        Overspec will show what your LLM workload costs today and which cheaper setup would still
        do the same work. The calculator is being built this week.
      </p>
    </main>
  );
}
