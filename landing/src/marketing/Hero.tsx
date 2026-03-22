import { Icon } from "./Icon";

export function Hero() {
  return (
    <header className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 pt-32 pb-20 text-center">
      <div className="group mb-8 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#E3DDD2] bg-[#FFFEFB] px-3 py-1.5 shadow-sm transition-colors hover:bg-[#FFF9F2] dark:border-[#3A3A3C] dark:bg-[#2C2C2E] dark:shadow-none dark:hover:bg-[#3A3A3C]">
        <span className="h-2 w-2 rounded-full bg-[#f97316] shadow-[0_0_8px_rgba(249,115,22,0.6)]" />
        <span className="text-xs font-normal tracking-wide text-[rgba(28,28,30,0.6)] dark:text-[rgba(255,255,255,0.6)]">
          Introducing Aether AI
        </span>
        <Icon
          icon="solar:arrow-right-linear"
          width={14}
          className="text-[rgba(28,28,30,0.4)] transition-colors group-hover:translate-x-0.5 group-hover:text-[#1C1C1E] dark:text-[rgba(255,255,255,0.35)] dark:group-hover:text-[#FFFFFF]"
        />
      </div>

      <h1 className="mb-6 max-w-5xl text-5xl tracking-tight text-[#1C1C1E] md:text-7xl lg:text-[88px] font-normal leading-[1.1] dark:text-[#FFFFFF]">
        Turn ambition into <br className="hidden md:block" />
        <span className="inline-block bg-gradient-to-r from-[#1C1C1E] via-[rgba(28,28,30,0.6)] to-[rgba(28,28,30,0.4)] bg-clip-text text-transparent dark:from-[#FFFFFF] dark:via-[rgba(255,255,255,0.6)] dark:to-[rgba(255,255,255,0.35)]">
          frictionless action.
        </span>
      </h1>

      <p className="mb-10 max-w-2xl text-lg leading-relaxed font-normal text-[rgba(28,28,30,0.6)] md:text-xl dark:text-[rgba(255,255,255,0.6)]">
        Stop writing overwhelming lists. Aether intelligently breaks down your massive goals into
        actionable daily milestones so you can focus on executing.
      </p>

      <div className="mb-20 flex flex-col items-center gap-4 sm:flex-row">
        <a
          href="#pricing"
          className="w-full rounded-full bg-[#f97316] px-8 py-3.5 font-medium text-white shadow-[0_4px_16px_rgba(249,115,22,0.25)] transition-transform duration-300 hover:scale-105 sm:w-auto"
        >
          Start for free
        </a>
        <a
          href="#features"
          className="flex w-full items-center justify-center gap-2 rounded-full border border-[#E3DDD2] bg-[#FFFEFB] px-8 py-3.5 font-normal text-[#1C1C1E] shadow-sm transition-colors hover:bg-[#FFF9F2] sm:w-auto dark:border-[#3A3A3C] dark:bg-[#2C2C2E] dark:text-[#FFFFFF] dark:shadow-none dark:hover:bg-[#3A3A3C]"
        >
          <Icon icon="solar:play-circle-linear" width={20} />
          See how it works
        </a>
      </div>

      {/* Three phones: flex + items-end keeps bottoms aligned; negative margins overlap symmetrically */}
      <div className="perspective-[1000px] relative mt-10 hidden w-full max-w-6xl px-2 sm:block md:px-6">
        <div className="pointer-events-none absolute top-1/2 left-1/2 z-0 h-[min(72vh,560px)] w-[min(92%,880px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[rgba(234,88,12,0.06)] blur-[100px] dark:bg-[rgba(234,88,12,0.15)]" />

        <div className="relative z-10 mx-auto flex min-h-[580px] w-full max-w-[1040px] flex-nowrap items-end justify-center md:min-h-[680px]">
          {/* Left — goal detail (behind) */}
          <div
            className="noise-bg animate-float-delayed relative z-10 mr-[-18px] flex h-[500px] w-[min(42vw,280px)] max-w-[280px] shrink-0 flex-col overflow-hidden rounded-[32px] border border-[#E3DDD2] bg-[#FFFEFB] opacity-75 shadow-[0_20px_40px_-10px_rgba(0,0,0,0.08)] blur-[1px] transition-colors duration-300 origin-bottom scale-[0.88] md:mr-[-32px] md:h-[540px] md:max-w-[300px] md:scale-90 md:opacity-80 md:blur-[0.5px] dark:border-[#3A3A3C] dark:bg-[#2C2C2E] dark:shadow-[0_20px_40px_-10px_rgba(0,0,0,0.5)]"
            style={{ animationDelay: "1.5s" }}
          >
            <div className="border-b border-[#E8E2D6] bg-gradient-to-b from-[#FFF9F2] to-[#FFFEFB] p-5 pt-10 dark:border-[rgba(255,255,255,0.08)] dark:from-[#3A3A3C] dark:to-[#2C2C2E]">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-[14px] border border-[#E3DDD2] bg-[#FFFEFB] shadow-sm dark:border-[#3A3A3C] dark:bg-[#2C2C2E]">
                <Icon icon="solar:code-circle-linear" width={22} className="text-[#f97316]" />
              </div>
              <h1 className="text-xl tracking-tight font-normal text-[#1C1C1E] dark:text-[#FFFFFF]">React Native</h1>
              <p className="mt-1 text-[10px] tracking-wide text-[rgba(28,28,30,0.6)] uppercase dark:text-[rgba(255,255,255,0.6)]">
                Due Nov 15
              </p>
            </div>
            <div className="p-5">
              <div className="mb-3 flex items-center gap-3 opacity-50">
                <div className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-[rgba(28,28,30,0.4)] bg-[rgba(28,28,30,0.1)] dark:border-[#3A3A3C] dark:bg-[#1C1C1E]">
                  <Icon
                    icon="solar:check-read-linear"
                    width={12}
                    className="text-[rgba(28,28,30,0.6)] dark:text-[rgba(255,255,255,0.6)]"
                  />
                </div>
                <span className="text-xs font-medium text-[rgba(28,28,30,0.4)] line-through decoration-[rgba(28,28,30,0.4)] dark:text-[rgba(255,255,255,0.35)] dark:decoration-[rgba(255,255,255,0.35)]">
                  Environment Setup
                </span>
              </div>
              <div className="mb-3 flex items-center gap-3">
                <div className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#f97316] bg-[#FFFEFB] dark:bg-[#2C2C2E]">
                  <div className="h-1.5 w-1.5 rounded-full bg-[#f97316]" />
                </div>
                <span className="text-xs font-medium text-[#1C1C1E] dark:text-[#FFFFFF]">
                  Navigation & Routing
                </span>
              </div>
            </div>
          </div>

          {/* Center — primary dashboard */}
          <div className="animate-float noise-bg relative z-30 mx-[-12px] flex h-[600px] w-[min(78vw,320px)] max-w-[320px] shrink-0 flex-col overflow-hidden rounded-[36px] border border-[#E3DDD2] bg-[#FFFEFB] shadow-[0_20px_40px_-10px_rgba(0,0,0,0.1)] transition-colors duration-300 md:mx-[-20px] md:h-[680px] md:max-w-[340px] dark:border-[#3A3A3C] dark:bg-[#2C2C2E] dark:shadow-[0_30px_60px_-12px_rgba(0,0,0,0.8)]">
            <div className="z-20 flex h-12 w-full shrink-0 items-center justify-between px-6 pt-2">
            <span className="text-xs font-medium text-[rgba(28,28,30,0.6)] dark:text-[rgba(255,255,255,0.6)]">
              9:41
            </span>
            <div className="flex gap-1.5 text-[rgba(28,28,30,0.6)] dark:text-[rgba(255,255,255,0.6)]">
              <Icon icon="solar:signal-stream-linear" width={16} />
              <Icon icon="solar:battery-full-linear" width={16} />
            </div>
            </div>
            <div className="px-6 pt-4 pb-6">
            <h2 className="mb-1 text-xs font-normal tracking-widest text-[#f97316] uppercase">Thursday</h2>
            <h1 className="mb-8 text-3xl leading-none tracking-tight font-normal text-[#1C1C1E] dark:text-[#FFFFFF]">
              Aether<span className="text-[#f97316]">.</span>
            </h1>
            <h3 className="font-serif mb-4 text-lg text-[rgba(28,28,30,0.8)] dark:text-[rgba(255,255,255,0.8)]">
              Active Goals
            </h3>
            <div className="mb-4 rounded-[24px] border border-[#E8E2D6] bg-[#FFF9F2] p-5 shadow-sm transition-colors duration-300 dark:border-[rgba(255,255,255,0.08)] dark:bg-[#3A3A3C] dark:shadow-none">
              <div className="mb-4 flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#E3DDD2] bg-[#FFFEFB] shadow-sm dark:border-[#3A3A3C] dark:bg-[#2C2C2E]">
                    <Icon icon="solar:code-circle-linear" width={20} className="text-[#f97316]" />
                  </div>
                  <div>
                    <h4 className="text-sm font-medium tracking-tight text-[#1C1C1E] dark:text-[#FFFFFF]">
                      React Native
                    </h4>
                    <span className="text-xs text-[rgba(28,28,30,0.6)] dark:text-[rgba(255,255,255,0.6)]">
                      Due Nov 15
                    </span>
                  </div>
                </div>
              </div>
              <div className="mb-2 flex justify-between text-xs text-[rgba(28,28,30,0.6)] dark:text-[rgba(255,255,255,0.6)]">
                <span>65% Complete</span>
                <span>8/12</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E8E2D6] dark:bg-[#1C1C1E]">
                <div className="h-full w-[65%] rounded-full bg-[#f97316]" />
              </div>
            </div>
            <div className="mb-6 rounded-[24px] border border-[#E8E2D6] bg-[#FFFEFB] p-5 shadow-sm transition-colors duration-300 dark:border-[rgba(255,255,255,0.08)] dark:bg-[#2C2C2E] dark:shadow-none">
              <div className="mb-3 flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#E3DDD2] bg-[#FFF9F2] dark:border-[#3A3A3C] dark:bg-[#3A3A3C]">
                    <Icon
                      icon="solar:dumbbell-large-linear"
                      width={20}
                      className="text-[rgba(28,28,30,0.6)] dark:text-[rgba(255,255,255,0.6)]"
                    />
                  </div>
                  <div>
                    <h4 className="text-sm font-medium tracking-tight text-[#1C1C1E] dark:text-[#FFFFFF]">
                      Marathon Prep
                    </h4>
                    <span className="text-xs text-[rgba(28,28,30,0.6)] dark:text-[rgba(255,255,255,0.6)]">
                      Due Dec 01
                    </span>
                  </div>
                </div>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E8E2D6] dark:bg-[#1C1C1E]">
                <div className="h-full w-[30%] rounded-full bg-[rgba(28,28,30,0.4)] dark:bg-[rgba(255,255,255,0.35)]" />
              </div>
            </div>
            <h3 className="font-serif mb-3 text-lg text-[rgba(28,28,30,0.8)] dark:text-[rgba(255,255,255,0.8)]">
              Suggested
            </h3>
            <div className="flex items-center gap-3 rounded-[24px] border border-[#E8E2D6] bg-[#F0E9DD] p-1.5 pr-4 shadow-sm transition-colors duration-300 dark:border-[rgba(255,255,255,0.08)] dark:bg-[#2C2C2E] dark:shadow-none">
              <div className="flex h-12 w-12 items-center justify-center rounded-[20px] border border-[#E3DDD2] bg-[#FFFEFB] text-[#f97316] dark:border-[rgba(255,255,255,0.08)] dark:bg-[#3A3A3C]">
                <Icon icon="solar:magic-stick-3-linear" width={18} />
              </div>
              <div className="flex-1 py-1">
                <p className="text-sm font-medium text-[#1C1C1E] dark:text-[#FFFFFF]">Launch Newsletter</p>
                <p className="text-xs text-[rgba(28,28,30,0.6)] dark:text-[rgba(255,255,255,0.6)]">
                  Draft • 4 Milestones
                </p>
              </div>
              <div className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E3DDD2] bg-[#FFF9F2] text-[rgba(28,28,30,0.8)] dark:border-[#3A3A3C] dark:bg-[#1C1C1E] dark:text-[#FFFFFF]">
                <Icon icon="solar:add-linear" width={14} />
              </div>
            </div>
            </div>
            <div className="absolute bottom-6 left-1/2 flex h-14 w-[80%] -translate-x-1/2 items-center justify-around rounded-full border border-[#E3DDD2] bg-[#FFFEFB]/90 px-4 shadow-[0_8px_24px_rgba(0,0,0,0.06)] backdrop-blur-xl dark:border-[#3A3A3C] dark:bg-[#2C2C2E]/90 dark:shadow-none">
              <Icon icon="solar:home-smile-bold" width={22} className="text-[#1C1C1E] dark:text-[#FFFFFF]" />
              <Icon
                icon="solar:documents-minimalistic-linear"
                width={22}
                className="text-[rgba(28,28,30,0.4)] dark:text-[rgba(255,255,255,0.35)]"
              />
              <Icon
                icon="solar:user-circle-linear"
                width={22}
                className="text-[rgba(28,28,30,0.4)] dark:text-[rgba(255,255,255,0.35)]"
              />
            </div>
          </div>

          {/* Right — AI chat */}
          <div className="animate-float-delayed noise-bg relative z-10 ml-[-18px] flex h-[540px] w-[min(42vw,280px)] max-w-[290px] shrink-0 flex-col overflow-hidden rounded-[32px] border border-[#E3DDD2] bg-[#FFFEFB] opacity-90 shadow-[0_20px_40px_-10px_rgba(0,0,0,0.08)] blur-[1px] transition-colors duration-300 origin-bottom scale-[0.92] md:ml-[-32px] md:h-[600px] md:max-w-[310px] md:scale-95 md:opacity-95 md:blur-none dark:border-[#3A3A3C] dark:bg-[#2C2C2E] dark:shadow-[0_20px_40px_-10px_rgba(0,0,0,0.5)]">
            <div className="p-6 pt-12">
            <div className="mb-6 flex gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#E3DDD2] bg-[#FFF9F2] text-[#f97316] shadow-sm dark:border-[#48484A] dark:bg-[#3A3A3C] dark:shadow-none">
                <Icon icon="solar:magic-stick-3-linear" width={16} />
              </div>
              <div className="rounded-2xl rounded-tl-none border border-[#E8E2D6] bg-[#FFF9F2] p-4 dark:border-[#48484A] dark:bg-[#3A3A3C]">
                <p className="text-xs leading-relaxed text-[#1C1C1E] dark:text-[#FFFFFF]">
                  What would you like to achieve? I can help structure a plan.
                </p>
              </div>
            </div>
            <div className="mb-6 flex flex-row-reverse gap-3">
              <div className="max-w-[85%] rounded-2xl rounded-tr-none bg-[#f97316] p-4 text-white shadow-sm">
                <p className="text-xs leading-relaxed">I want to launch a design newsletter in 30 days.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#E3DDD2] bg-[#FFF9F2] text-[#f97316] shadow-sm dark:border-[#48484A] dark:bg-[#3A3A3C] dark:shadow-none">
                <Icon icon="solar:magic-stick-3-linear" width={16} />
              </div>
              <div className="w-full rounded-2xl rounded-tl-none border border-[#E8E2D6] bg-[#FFFDF1] p-3 shadow-sm dark:border-[#3A3A3C] dark:bg-[#1C1C1E] dark:shadow-none">
                <h3 className="mb-3 text-xs font-medium text-[#1C1C1E] dark:text-[#FFFFFF]">
                  Design Newsletter Plan
                </h3>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-[rgba(28,28,30,0.6)] dark:text-[rgba(255,255,255,0.6)]">
                    <Icon icon="solar:check-circle-linear" width={14} className="text-[#f97316]" />
                    <span>Platform Setup</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[rgba(28,28,30,0.6)] dark:text-[rgba(255,255,255,0.6)]">
                    <Icon icon="solar:check-circle-linear" width={14} className="text-[#f97316]" />
                    <span>Write Issue #1</span>
                  </div>
                </div>
              </div>
            </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
