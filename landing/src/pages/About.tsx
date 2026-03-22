import { Link } from "react-router-dom";

export default function About() {
  return (
    <article className="mx-auto max-w-2xl px-6 pt-28 pb-24">
      <p className="mb-2 text-xs font-medium tracking-widest text-[#f97316] uppercase">About</p>
      <h1 className="mb-6 text-3xl tracking-tight text-[#1C1C1E] md:text-4xl dark:text-[#FFFFFF]">
        Why we built Aether
      </h1>
      <div className="space-y-4 text-[rgba(28,28,30,0.72)] dark:text-[rgba(255,255,255,0.72)]">
        <p>
          Most productivity tools optimize for volume: more tasks, more boards, more notifications.
          Aether is different—we care about{" "}
          <strong className="text-[#1C1C1E] dark:text-[#FFFFFF]">progress toward a meaningful goal</strong>
          , not how many boxes you checked today.
        </p>
        <h2 className="pt-4 text-lg font-semibold text-[#1C1C1E] dark:text-[#FFFFFF]">Our approach</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong className="text-[#1C1C1E] dark:text-[#FFFFFF]">Start with intent</strong> — describe
            what “done” looks like; we help shape the path.
          </li>
          <li>
            <strong className="text-[#1C1C1E] dark:text-[#FFFFFF]">Plans that evolve</strong> — real work
            changes; conversational refinement keeps your plan honest.
          </li>
          <li>
            <strong className="text-[#1C1C1E] dark:text-[#FFFFFF]">Attention, preserved</strong> — calm
            surfaces so you can think, then act.
          </li>
        </ul>
        <h2 className="pt-4 text-lg font-semibold text-[#1C1C1E] dark:text-[#FFFFFF]">Contact</h2>
        <p>
          For partnerships, press, or support, add your email or form link here when you&apos;re ready.
        </p>
        <p className="pt-6">
          <Link to="/" className="font-medium text-[#f97316] hover:underline">
            ← Back to home
          </Link>
        </p>
      </div>
    </article>
  );
}
