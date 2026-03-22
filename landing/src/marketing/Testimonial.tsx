import { Icon } from "./Icon";

export function Testimonial() {
  return (
    <section id="method" className="relative z-10 overflow-hidden py-24">
      <div className="pointer-events-none absolute top-1/2 left-1/2 z-0 h-[300px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[rgba(234,88,12,0.065)] blur-[100px]" />
      <div className="relative z-10 mx-auto max-w-4xl px-6 text-center">
        <Icon
          icon="solar:quote-right-bold"
          width={32}
          className="mx-auto mb-8 text-[rgba(28,28,30,0.4)] dark:text-[rgba(255,255,255,0.35)]"
        />
        <h3 className="font-serif mb-8 text-2xl leading-snug text-[#1C1C1E] font-normal md:text-4xl dark:text-[#FFFFFF]">
          &quot;Aether doesn&apos;t just track what I need to do. It fundamentally changes how I
          approach ambitious, multi-month projects. It&apos;s calm, focused, and incredibly
          smart.&quot;
        </h3>
        <div className="flex items-center justify-center gap-4">
          <img
            src="https://i.pravatar.cc/150?u=a042581f4e29026024d"
            alt=""
            className="h-10 w-10 rounded-full border border-[#E3DDD2] object-cover grayscale opacity-80 dark:border-[#3A3A3C]"
            width={40}
            height={40}
          />
          <div className="text-left">
            <p className="text-sm font-medium text-[#1C1C1E] dark:text-[#FFFFFF]">Sarah Jenkins</p>
            <p className="text-xs font-normal text-[rgba(28,28,30,0.6)] dark:text-[rgba(255,255,255,0.6)]">
              Product Designer
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
