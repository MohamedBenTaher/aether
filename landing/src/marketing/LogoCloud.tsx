import { Icon } from "./Icon";

export function LogoCloud() {
  return (
    <section className="relative z-10 border-y border-[#E8E2D6] bg-[#FFF9F2]/50 py-10 transition-colors duration-300 dark:border-[rgba(255,255,255,0.08)] dark:bg-[rgba(255,255,255,0.02)]">
      <div className="mx-auto flex max-w-6xl flex-col items-center px-6">
        <p className="mb-6 text-center text-xs font-normal tracking-widest text-[rgba(28,28,30,0.6)] uppercase dark:text-[rgba(255,255,255,0.6)]">
          Loved by high performers at
        </p>
        <div className="flex flex-wrap items-center justify-center gap-8 text-[rgba(28,28,30,0.4)] mix-blend-multiply md:gap-16 dark:text-[rgba(255,255,255,0.35)] dark:mix-blend-normal">
          <div className="flex items-center gap-2">
            <Icon icon="solar:code-square-linear" width={24} />
            <span className="text-sm font-medium tracking-tight">Vercel</span>
          </div>
          <div className="flex items-center gap-2">
            <Icon icon="solar:layers-minimalistic-linear" width={24} />
            <span className="text-sm font-medium tracking-tight">Linear</span>
          </div>
          <div className="flex items-center gap-2">
            <Icon icon="solar:ghost-linear" width={24} />
            <span className="text-sm font-medium tracking-tight">Ghost</span>
          </div>
          <div className="flex items-center gap-2">
            <Icon icon="solar:box-minimalistic-linear" width={24} />
            <span className="text-sm font-medium tracking-tight">Stripe</span>
          </div>
        </div>
      </div>
    </section>
  );
}
