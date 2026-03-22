import { Link } from "react-router-dom";

export function Nav() {
  return (
    <nav className="fixed top-0 z-50 flex h-16 w-full items-center justify-between border-b border-[#E8E2D6] bg-[#FFFDF1]/80 px-6 backdrop-blur-xl transition-colors duration-300 md:px-12 dark:border-[rgba(255,255,255,0.08)] dark:bg-[#1C1C1E]/80">
      <div className="flex items-center gap-8">
        <Link
          to="/"
          className="flex items-baseline text-xl tracking-tight font-normal text-[#1C1C1E] dark:text-[#FFFFFF]"
        >
          Aether<span className="text-[#f97316]">.</span>
        </Link>
        <div className="hidden items-center gap-6 text-sm font-normal text-[rgba(28,28,30,0.6)] md:flex dark:text-[rgba(255,255,255,0.6)]">
          <a
            href="/#features"
            className="transition-colors hover:text-[#1C1C1E] dark:hover:text-[#FFFFFF]"
          >
            Features
          </a>
          <a
            href="/#method"
            className="transition-colors hover:text-[#1C1C1E] dark:hover:text-[#FFFFFF]"
          >
            Method
          </a>
          <a
            href="/#pricing"
            className="transition-colors hover:text-[#1C1C1E] dark:hover:text-[#FFFFFF]"
          >
            Pricing
          </a>
          <Link
            to="/about"
            className="transition-colors hover:text-[#1C1C1E] dark:hover:text-[#FFFFFF]"
          >
            About
          </Link>
          <Link
            to="/privacy"
            className="transition-colors hover:text-[#1C1C1E] dark:hover:text-[#FFFFFF]"
          >
            Privacy
          </Link>
        </div>
      </div>
      <div className="flex items-center gap-4 text-sm">
        <a
          href="#"
          className="hidden font-normal text-[rgba(28,28,30,0.6)] transition-colors hover:text-[#1C1C1E] md:block dark:text-[rgba(255,255,255,0.6)] dark:hover:text-[#FFFFFF]"
        >
          Sign in
        </a>
        <a
          href="#pricing"
          className="rounded-full bg-[#f97316] px-4 py-2 font-medium text-white shadow-[0_0_16px_rgba(234,88,12,0.2)] transition-colors hover:bg-[#ea580c] dark:hover:bg-[#fb923c]"
        >
          Get Early Access
        </a>
      </div>
    </nav>
  );
}
