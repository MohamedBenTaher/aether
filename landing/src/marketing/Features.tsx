import { Icon } from "./Icon";

export function Features() {
  return (
    <section id="features" className="relative z-10 px-6 py-32">
      <div className="mx-auto max-w-6xl">
        <div className="mb-16 text-center md:mb-24 md:text-left">
          <h2 className="mb-3 text-sm font-normal tracking-widest text-[#f97316] uppercase">
            Designed for Focus
          </h2>
          <h3 className="max-w-2xl text-3xl tracking-tight text-[#1C1C1E] md:text-5xl font-normal dark:text-[#FFFFFF]">
            Everything you need to execute. Nothing you don&apos;t.
          </h3>
        </div>

        <div className="grid auto-rows-[400px] grid-cols-1 gap-6 md:grid-cols-3">
          <div className="group relative flex flex-col justify-between overflow-hidden rounded-[28px] border border-[#E3DDD2] bg-[#FFFEFB] p-8 shadow-[0_8px_24px_rgba(0,0,0,0.04)] transition-colors duration-500 hover:bg-[#FFF9F2] md:col-span-2 dark:border-[#3A3A3C] dark:bg-[#2C2C2E] dark:shadow-none dark:hover:bg-[#3A3A3C]">
            <div className="absolute inset-0 z-0 bg-gradient-to-br from-[rgba(234,88,12,0.05)] to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
            <div className="relative z-10">
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E3DDD2] bg-[#FFF9F2] text-[#f97316] shadow-sm dark:border-[#48484A] dark:bg-[#3A3A3C] dark:shadow-none">
                <Icon icon="solar:magic-stick-3-linear" width={24} />
              </div>
              <h4 className="mb-2 text-2xl tracking-tight text-[#1C1C1E] font-normal dark:text-[#FFFFFF]">
                Intelligent Breakdowns
              </h4>
              <p className="max-w-sm text-sm font-normal text-[rgba(28,28,30,0.6)] dark:text-[rgba(255,255,255,0.6)]">
                Type a vague ambition. Aether&apos;s AI instantly structures a timeline, identifies
                milestones, and estimates effort.
              </p>
            </div>
            <div className="relative z-10 mt-8 w-full max-w-md translate-y-4 rounded-2xl border border-[#E8E2D6] bg-[#FFFDF1] p-4 shadow-sm transition-transform duration-500 group-hover:translate-y-0 dark:border-[#3A3A3C] dark:bg-[#1C1C1E] dark:shadow-[0_8px_28px_rgba(28,25,23,0.12)]">
              <div className="mb-3 flex items-start gap-3 border-b border-[#E8E2D6] pb-3 dark:border-[#3A3A3C]">
                <Icon
                  icon="solar:pen-new-square-linear"
                  width={16}
                  className="mt-0.5 text-[rgba(28,28,30,0.6)] dark:text-[rgba(255,255,255,0.6)]"
                />
                <p className="text-sm leading-snug text-[#1C1C1E] dark:text-[#FFFFFF]">
                  &quot;Write a non-fiction book about design engineering.&quot;
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex h-8 w-full items-center gap-2 rounded-lg border border-[#E8E2D6] bg-[#FFF9F2] px-3 dark:border-[rgba(255,255,255,0.08)] dark:bg-[#2C2C2E]">
                  <Icon icon="solar:check-circle-linear" width={14} className="text-[#f97316]" />
                  <div className="h-1.5 w-1/3 rounded-full bg-[rgba(28,28,30,0.4)] dark:bg-[rgba(255,255,255,0.35)]" />
                </div>
                <div className="ml-4 flex h-8 w-[80%] items-center gap-2 rounded-lg border border-[#E8E2D6] bg-[#FFF9F2] px-3 dark:border-[rgba(255,255,255,0.08)] dark:bg-[#2C2C2E]">
                  <Icon
                    icon="solar:plain-linear"
                    width={14}
                    className="text-[rgba(28,28,30,0.4)] dark:text-[rgba(255,255,255,0.35)]"
                  />
                  <div className="h-1.5 w-1/2 rounded-full bg-[rgba(28,28,30,0.2)] dark:bg-[rgba(255,255,255,0.15)]" />
                </div>
              </div>
            </div>
          </div>

          <div className="group relative flex flex-col justify-between overflow-hidden rounded-[28px] border border-[#E3DDD2] bg-[#FFFEFB] p-8 shadow-[0_8px_24px_rgba(0,0,0,0.04)] transition-colors duration-500 hover:bg-[#FFF9F2] dark:border-[#3A3A3C] dark:bg-[#2C2C2E] dark:shadow-none dark:hover:bg-[#3A3A3C]">
            <div className="relative z-10">
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E3DDD2] bg-[#FFF9F2] text-[rgba(28,28,30,0.7)] shadow-sm dark:border-[#48484A] dark:bg-[#3A3A3C] dark:text-[rgba(255,255,255,0.7)] dark:shadow-none">
                <Icon icon="solar:flame-linear" width={24} />
              </div>
              <h4 className="mb-2 text-xl tracking-tight text-[#1C1C1E] font-normal dark:text-[#FFFFFF]">
                Build Momentum
              </h4>
              <p className="text-sm font-normal text-[rgba(28,28,30,0.6)] dark:text-[rgba(255,255,255,0.6)]">
                Visual streaks and progress tracking keep you accountable every single day.
              </p>
            </div>
            <div className="relative z-10 mt-8 flex flex-1 flex-col items-center justify-center gap-4">
              <div className="font-serif text-5xl font-normal text-[#1C1C1E] dark:text-[#FFFFFF]">
                12
                <span className="ml-1 font-sans text-lg text-[rgba(28,28,30,0.4)] dark:text-[rgba(255,255,255,0.35)]">
                  days
                </span>
              </div>
              <div className="flex gap-1.5">
                <div className="h-6 w-2 rounded-full bg-[#f97316]" />
                <div className="h-8 w-2 rounded-full bg-[#f97316]" />
                <div className="h-10 w-2 rounded-full bg-[#f97316] shadow-[0_0_12px_rgba(249,115,22,0.4)]" />
                <div className="h-5 w-2 rounded-full bg-[#E8E2D6] dark:bg-[#3A3A3C]" />
                <div className="h-5 w-2 rounded-full bg-[#E8E2D6] dark:bg-[#3A3A3C]" />
              </div>
            </div>
          </div>

          <div className="group relative flex flex-col justify-between overflow-hidden rounded-[28px] border border-[#E3DDD2] bg-[#FFFEFB] p-8 shadow-[0_8px_24px_rgba(0,0,0,0.04)] transition-colors duration-500 hover:bg-[#FFF9F2] dark:border-[#3A3A3C] dark:bg-[#2C2C2E] dark:shadow-none dark:hover:bg-[#3A3A3C]">
            <div className="relative z-10">
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E3DDD2] bg-[#FFF9F2] text-[rgba(28,28,30,0.7)] shadow-sm dark:border-[#48484A] dark:bg-[#3A3A3C] dark:text-[rgba(255,255,255,0.7)] dark:shadow-none">
                <Icon icon="solar:cursor-square-linear" width={24} />
              </div>
              <h4 className="mb-2 text-xl tracking-tight text-[#1C1C1E] font-normal dark:text-[#FFFFFF]">
                Zero Friction
              </h4>
              <p className="text-sm font-normal text-[rgba(28,28,30,0.6)] dark:text-[rgba(255,255,255,0.6)]">
                Keyboard shortcuts, rapid entry, and an interface that stays out of your way.
              </p>
            </div>
            <div className="relative z-10 mt-8 flex flex-1 items-center justify-center">
              <div className="group/task flex w-full items-center gap-3 rounded-2xl border border-[#E8E2D6] bg-[#FFFDF1] p-4 shadow-sm dark:border-[#3A3A3C] dark:bg-[#1C1C1E] dark:shadow-none">
                <input
                  type="checkbox"
                  defaultChecked
                  readOnly
                  className="custom-checkbox h-5 w-5 cursor-pointer appearance-none rounded border border-[rgba(28,28,30,0.4)] bg-transparent transition-colors focus:ring-0 checked:bg-[#f97316] dark:border-[rgba(255,255,255,0.4)]"
                  aria-label="Demo task completed"
                />
                <div className="flex-1">
                  <p className="text-sm font-normal text-[rgba(28,28,30,0.6)] line-through decoration-[rgba(28,28,30,0.4)] dark:text-[rgba(255,255,255,0.6)] dark:decoration-[rgba(255,255,255,0.35)]">
                    Ship landing page
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="group relative flex flex-col items-center justify-between gap-8 overflow-hidden rounded-[28px] border border-[#E3DDD2] bg-[#FFFEFB] p-8 shadow-[0_8px_24px_rgba(0,0,0,0.04)] transition-colors duration-500 hover:bg-[#FFF9F2] md:col-span-2 md:flex-row dark:border-[#3A3A3C] dark:bg-[#2C2C2E] dark:shadow-none dark:hover:bg-[#3A3A3C]">
            <div className="relative z-10 flex-1">
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E3DDD2] bg-[#FFF9F2] text-[rgba(28,28,30,0.7)] shadow-sm dark:border-[#48484A] dark:bg-[#3A3A3C] dark:text-[rgba(255,255,255,0.7)] dark:shadow-none">
                <Icon icon="solar:moon-sleep-linear" width={24} />
              </div>
              <h4 className="mb-2 text-2xl tracking-tight text-[#1C1C1E] font-normal dark:text-[#FFFFFF]">
                Aesthetic Serenity
              </h4>
              <p className="max-w-sm text-sm font-normal text-[rgba(28,28,30,0.6)] dark:text-[rgba(255,255,255,0.6)]">
                Thoughtfully designed palettes. Soft warm paper tones by day, focused high-contrast
                surfaces by night, creating an environment built for deep work.
              </p>
            </div>
            <div className="relative z-10 flex gap-4 pr-4">
              <div className="flex h-32 w-16 flex-col items-center justify-end rounded-[28px] border border-[#E3DDD2] bg-[#FFFDF1] pb-4 shadow-sm transition-colors duration-300 dark:border-[#3A3A3C] dark:bg-[#1C1C1E] dark:shadow-[0_8px_28px_rgba(28,25,23,0.12)]">
                <div className="h-10 w-10 rounded-full border border-[#E8E2D6] bg-[#FFF9F2] dark:border-[#48484A] dark:bg-[#2C2C2E]" />
              </div>
              <div className="relative mt-8 flex h-32 w-16 flex-col items-center justify-end overflow-hidden rounded-[28px] border border-[rgba(234,88,12,0.20)] bg-[#FFF9F2] pb-4 shadow-sm transition-colors duration-300 dark:border-[rgba(249,115,22,0.25)] dark:bg-[#3A3A3C]">
                <div className="absolute inset-0 bg-[rgba(234,88,12,0.10)] opacity-50 dark:bg-[rgba(249,115,22,0.15)]" />
                <div className="z-10 h-10 w-10 rounded-full border border-[#FFFDF1] bg-[#f97316] shadow-[0_0_12px_rgba(249,115,22,0.4)] dark:border-[#1C1C1E]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
