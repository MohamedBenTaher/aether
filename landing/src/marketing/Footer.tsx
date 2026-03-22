import { Link } from "react-router-dom";
import { Icon } from "./Icon";

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-[#E8E2D6] bg-[#FFFDF1] pt-16 pb-8 transition-colors duration-300 dark:border-[rgba(255,255,255,0.08)] dark:bg-[#1C1C1E]">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-16 flex flex-col items-start justify-between gap-10 md:flex-row">
          <div>
            <Link
              to="/"
              className="mb-4 block text-2xl tracking-tight font-normal text-[#1C1C1E] dark:text-[#FFFFFF]"
            >
              Aether<span className="text-[#f97316]">.</span>
            </Link>
            <p className="max-w-xs text-sm font-normal text-[rgba(28,28,30,0.6)] dark:text-[rgba(255,255,255,0.6)]">
              The intelligent way to break down and achieve your most ambitious goals.
            </p>
          </div>

          <div className="flex flex-wrap gap-12 md:gap-16">
            <div className="flex flex-col gap-3">
              <span className="mb-1 text-xs font-medium tracking-widest text-[rgba(28,28,30,0.8)] uppercase dark:text-[rgba(255,255,255,0.8)]">
                Product
              </span>
              <a
                href="/#features"
                className="text-sm font-normal text-[rgba(28,28,30,0.6)] transition-colors hover:text-[#1C1C1E] dark:text-[rgba(255,255,255,0.6)] dark:hover:text-[#FFFFFF]"
              >
                Features
              </a>
              <a
                href="/#pricing"
                className="text-sm font-normal text-[rgba(28,28,30,0.6)] transition-colors hover:text-[#1C1C1E] dark:text-[rgba(255,255,255,0.6)] dark:hover:text-[#FFFFFF]"
              >
                Pricing
              </a>
              <span className="text-sm font-normal text-[rgba(28,28,30,0.4)] dark:text-[rgba(255,255,255,0.35)]">
                Changelog
              </span>
            </div>
            <div className="flex flex-col gap-3">
              <span className="mb-1 text-xs font-medium tracking-widest text-[rgba(28,28,30,0.8)] uppercase dark:text-[rgba(255,255,255,0.8)]">
                Company
              </span>
              <Link
                to="/about"
                className="text-sm font-normal text-[rgba(28,28,30,0.6)] transition-colors hover:text-[#1C1C1E] dark:text-[rgba(255,255,255,0.6)] dark:hover:text-[#FFFFFF]"
              >
                About
              </Link>
              <span className="text-sm font-normal text-[rgba(28,28,30,0.4)] dark:text-[rgba(255,255,255,0.35)]">
                Blog
              </span>
              <span className="text-sm font-normal text-[rgba(28,28,30,0.4)] dark:text-[rgba(255,255,255,0.35)]">
                Contact
              </span>
            </div>
            <div className="flex flex-col gap-3">
              <span className="mb-1 text-xs font-medium tracking-widest text-[rgba(28,28,30,0.8)] uppercase dark:text-[rgba(255,255,255,0.8)]">
                Legal
              </span>
              <Link
                to="/privacy"
                className="text-sm font-normal text-[rgba(28,28,30,0.6)] transition-colors hover:text-[#1C1C1E] dark:text-[rgba(255,255,255,0.6)] dark:hover:text-[#FFFFFF]"
              >
                Privacy
              </Link>
              <span className="text-sm font-normal text-[rgba(28,28,30,0.4)] dark:text-[rgba(255,255,255,0.35)]">
                Terms
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-[#E8E2D6] pt-8 md:flex-row dark:border-[rgba(255,255,255,0.08)]">
          <p className="text-xs font-normal text-[rgba(28,28,30,0.4)] dark:text-[rgba(255,255,255,0.35)]">
            © {new Date().getFullYear()} Aether. All rights reserved.
          </p>
          <div className="flex items-center gap-4 text-[rgba(28,28,30,0.6)] dark:text-[rgba(255,255,255,0.6)]">
            <a href="#" className="transition-colors hover:text-[#1C1C1E] dark:hover:text-[#FFFFFF]" aria-label="Twitter">
              <Icon icon="solar:twitter-linear" width={18} />
            </a>
            <a href="#" className="transition-colors hover:text-[#1C1C1E] dark:hover:text-[#FFFFFF]" aria-label="GitHub">
              <Icon icon="solar:github-linear" width={18} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
