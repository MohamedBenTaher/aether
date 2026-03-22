import { Icon } from "./Icon";

export function CtaBand() {
  return (
    <section id="pricing" className="relative z-10 px-6 py-32">
      <div className="group relative mx-auto max-w-4xl overflow-hidden rounded-[40px] border border-[#E3DDD2] bg-[#FFF9F2] p-12 text-center shadow-[0_8px_24px_rgba(0,0,0,0.06)] transition-colors duration-300 md:p-20 dark:border-[#3A3A3C] dark:bg-[#2C2C2E] dark:shadow-none">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[rgba(234,88,12,0.08)] to-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
        <h2 className="relative z-10 mb-6 text-4xl tracking-tight text-[#1C1C1E] md:text-6xl font-normal dark:text-[#FFFFFF]">
          Ready to achieve?
        </h2>
        <p className="relative z-10 mx-auto mb-10 max-w-xl text-lg font-normal text-[rgba(28,28,30,0.6)] dark:text-[rgba(255,255,255,0.6)]">
          Join thousands of high performers structuring their ambitions with Aether. Free during
          early access.
        </p>
        <a
          href="#"
          className="relative z-10 inline-flex items-center gap-2 rounded-full bg-[#f97316] px-8 py-4 font-medium text-white shadow-[0_4px_16px_rgba(249,115,22,0.25)] transition-transform duration-300 hover:scale-105"
        >
          Get Started Now
          <Icon icon="solar:arrow-right-linear" width={18} />
        </a>
      </div>
    </section>
  );
}
