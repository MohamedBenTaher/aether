import { Link } from "react-router-dom";

export default function Privacy() {
  return (
    <article className="mx-auto max-w-2xl px-6 pt-28 pb-24">
      <p className="mb-2 text-xs font-medium tracking-widest text-[#f97316] uppercase">Legal</p>
      <h1 className="mb-2 text-3xl tracking-tight text-[#1C1C1E] md:text-4xl dark:text-[#FFFFFF]">
        Privacy policy
      </h1>
      <p className="mb-8 text-sm text-[rgba(28,28,30,0.5)] dark:text-[rgba(255,255,255,0.5)]">
        Last updated: March 21, 2026
      </p>
      <div className="space-y-6 text-[rgba(28,28,30,0.72)] dark:text-[rgba(255,255,255,0.72)]">
        <p>
          This policy describes how Aether handles information when you use our website and mobile
          application. Replace this draft with counsel-reviewed text before launch.
        </p>
        <section>
          <h2 className="mb-2 text-lg font-semibold text-[#1C1C1E] dark:text-[#FFFFFF]">
            1. Information we collect
          </h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>Account data you provide (e.g. email, name).</li>
            <li>Content you create (goals, tasks, messages to planning features).</li>
            <li>Technical data (app version, diagnostics) as needed for security and reliability.</li>
          </ul>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-semibold text-[#1C1C1E] dark:text-[#FFFFFF]">
            2. How we use information
          </h2>
          <p>
            To run and improve the service, secure accounts, and comply with law. If you use
            AI-assisted features, describe your model providers and how prompts are processed.
          </p>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-semibold text-[#1C1C1E] dark:text-[#FFFFFF]">3. Your rights</h2>
          <p>
            Depending on your region, you may have rights to access, correct, delete, or export data.
            Contact:{" "}
            <a href="mailto:privacy@example.com" className="font-medium text-[#f97316] hover:underline">
              privacy@example.com
            </a>{" "}
            (placeholder).
          </p>
        </section>
        <p className="pt-6">
          <Link to="/" className="font-medium text-[#f97316] hover:underline">
            ← Back to home
          </Link>
        </p>
      </div>
    </article>
  );
}
