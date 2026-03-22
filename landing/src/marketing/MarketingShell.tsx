import { Outlet } from "react-router-dom";
import { AmbientGlows } from "./AmbientGlows";
import { Footer } from "./Footer";
import { Nav } from "./Nav";
import { useDarkClass } from "./useDarkClass";

export function MarketingShell() {
  useDarkClass();

  return (
    <div className="noise-bg relative min-h-screen overflow-x-hidden bg-[#FFFDF1] text-[#1C1C1E] antialiased transition-colors duration-300 selection:bg-[#f97316]/30 dark:bg-[#1C1C1E] dark:text-[#FFFFFF]">
      <AmbientGlows />
      <Nav />
      <Outlet />
      <Footer />
    </div>
  );
}
