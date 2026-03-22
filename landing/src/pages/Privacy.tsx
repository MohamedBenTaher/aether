import { Link } from "react-router-dom";

export default function Privacy() {
  return (
    <article className="mx-auto max-w-2xl px-6 pt-28 pb-24">
      <p className="mb-2 text-xs font-medium tracking-widest text-[#f97316] uppercase">
        Legal
      </p>
      <h1 className="mb-2 text-3xl tracking-tight text-[#1C1C1E] md:text-4xl dark:text-[#FFFFFF]">
        Privacy policy
      </h1>
      <p className="mb-8 text-sm text-[rgba(28,28,30,0.5)] dark:text-[rgba(255,255,255,0.5)]">
        Last updated: March 21, 2026
      </p>

      <div className="mb-8 rounded-2xl border border-[#E8E2D6] bg-[#FFF9F2]/80 p-4 text-sm text-[rgba(28,28,30,0.75)] dark:border-[rgba(255,255,255,0.1)] dark:bg-[rgba(255,255,255,0.04)] dark:text-[rgba(255,255,255,0.7)]">
        This policy is a{" "}
        <strong className="text-[#1C1C1E] dark:text-[#FFFFFF]">
          draft template
        </strong>
        . Have it reviewed by qualified counsel before you publish or rely on it
        for compliance.
      </div>

      <div className="space-y-8 text-[rgba(28,28,30,0.78)] leading-relaxed dark:text-[rgba(255,255,255,0.75)]">
        <p>
          This policy describes how{" "}
          <strong className="text-[#1C1C1E] dark:text-[#FFFFFF]">Aether</strong>{" "}
          (&quot;we&quot;, &quot;us&quot;) collects, uses, and shares
          information when you use our website, mobile applications, and related
          services (collectively, the &quot;Services&quot;).
        </p>

        <section>
          <h2 className="mb-3 text-lg font-semibold text-[#1C1C1E] dark:text-[#FFFFFF]">
            1. Information we collect
          </h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong className="text-[#1C1C1E] dark:text-[#FFFFFF]">
                Account information
              </strong>{" "}
              — such as email address, name, or authentication identifiers you
              provide when you create an account.
            </li>
            <li>
              <strong className="text-[#1C1C1E] dark:text-[#FFFFFF]">
                Content you provide
              </strong>{" "}
              — goals, tasks, notes, and messages you send through planning or
              AI-assisted features, including conversation history used to
              generate or refine plans.
            </li>
            <li>
              <strong className="text-[#1C1C1E] dark:text-[#FFFFFF]">
                Usage and device data
              </strong>{" "}
              — such as app version, device type, coarse region (if needed for
              reliability), crash diagnostics, and similar technical
              information.
            </li>
            <li>
              <strong className="text-[#1C1C1E] dark:text-[#FFFFFF]">
                Payment-related data
              </strong>{" "}
              — if you subscribe, our payment processor may collect billing
              details; we typically receive limited metadata (e.g. subscription
              status), not full card numbers.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="mb-3 text-lg font-semibold text-[#1C1C1E] dark:text-[#FFFFFF]">
            2. How we use information
          </h2>
          <p className="mb-2">We use the information above to:</p>
          <ul className="list-disc space-y-2 pl-5">
            <li>Provide, maintain, and improve the Services;</li>
            <li>Authenticate you and secure your account;</li>
            <li>Process subscriptions and communicate about your account;</li>
            <li>Analyze usage in aggregate to improve product experience;</li>
            <li>Comply with legal obligations and enforce our terms.</li>
          </ul>
          <p className="mt-3">
            If you use{" "}
            <strong className="text-[#1C1C1E] dark:text-[#FFFFFF]">
              AI-assisted features
            </strong>
            , prompts and relevant context may be processed by model providers
            under agreements that restrict use of your data — describe your
            actual vendors, regions, and retention here after legal review.
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-lg font-semibold text-[#1C1C1E] dark:text-[#FFFFFF]">
            3. How we share information
          </h2>
          <p className="mb-2">
            We do not sell your personal information. We may share data with:
          </p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong className="text-[#1C1C1E] dark:text-[#FFFFFF]">
                Service providers
              </strong>{" "}
              who host infrastructure, process payments, send email, or provide
              analytics — only as needed to operate the Services and under
              confidentiality obligations.
            </li>
            <li>
              <strong className="text-[#1C1C1E] dark:text-[#FFFFFF]">
                Legal and safety
              </strong>{" "}
              when required by law or to protect rights, safety, and integrity
              of users and the Services.
            </li>
            <li>
              <strong className="text-[#1C1C1E] dark:text-[#FFFFFF]">
                Business transfers
              </strong>{" "}
              in connection with a merger, acquisition, or sale of assets,
              subject to appropriate notices where required.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="mb-3 text-lg font-semibold text-[#1C1C1E] dark:text-[#FFFFFF]">
            4. Retention
          </h2>
          <p>
            We retain information for as long as your account is active or as
            needed to provide the Services, comply with law, resolve disputes,
            and enforce agreements. You may request deletion of your account
            subject to legal exceptions — describe your process here.
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-lg font-semibold text-[#1C1C1E] dark:text-[#FFFFFF]">
            5. Security
          </h2>
          <p>
            We use reasonable technical and organizational measures to protect
            your information. No method of transmission or storage is 100%
            secure.
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-lg font-semibold text-[#1C1C1E] dark:text-[#FFFFFF]">
            6. Your rights and choices
          </h2>
          <p className="mb-2">
            Depending on where you live, you may have rights to access, correct,
            delete, or export certain personal data, and to object to or
            restrict some processing. To exercise these rights, contact us at{" "}
            <a
              href="mailto:contact.aether@mohamedbentaher.com"
              className="font-medium text-[#f97316] underline-offset-2 hover:underline"
            >
              contact.aether@mohamedbentaher.com
            </a>{" "}
            (replace with your real address).
          </p>
          <p>
            You may also control some preferences in the app or device settings
            (e.g. notifications).
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-lg font-semibold text-[#1C1C1E] dark:text-[#FFFFFF]">
            7. International transfers
          </h2>
          <p>
            If we process data across borders, describe the mechanisms you rely
            on (e.g. standard contractual clauses) after legal review.
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-lg font-semibold text-[#1C1C1E] dark:text-[#FFFFFF]">
            8. Children
          </h2>
          <p>
            The Services are not directed at children under 13 (or 16 where a
            higher age applies). We do not knowingly collect personal
            information from children. Contact us if you believe a child has
            provided data.
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-lg font-semibold text-[#1C1C1E] dark:text-[#FFFFFF]">
            9. Changes to this policy
          </h2>
          <p>
            We may update this policy from time to time. We will post the new
            version here and update the &quot;Last updated&quot; date. For
            material changes, we may provide additional notice (e.g. in-app or
            by email) where required.
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-lg font-semibold text-[#1C1C1E] dark:text-[#FFFFFF]">
            10. Contact
          </h2>
          <p>
            Questions about this policy:{" "}
            <a
              href="mailto:contact.aether@mohamedbentaher.com"
              className="font-medium text-[#f97316] underline-offset-2 hover:underline"
            >
              contact.aether@mohamedbentaher.com
            </a>
          </p>
        </section>

        <p className="border-t border-[#E8E2D6] pt-8 dark:border-[rgba(255,255,255,0.08)]">
          <Link to="/" className="font-medium text-[#f97316] hover:underline">
            ← Back to home
          </Link>
        </p>
      </div>
    </article>
  );
}
