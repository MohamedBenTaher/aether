import { Route, Routes } from "react-router-dom";
import { MarketingShell } from "./marketing/MarketingShell";
import About from "./pages/About";
import Landing from "./pages/Landing";
import Privacy from "./pages/Privacy";

export default function App() {
  return (
    <Routes>
      <Route element={<MarketingShell />}>
        <Route path="/" element={<Landing />} />
        <Route path="/about" element={<About />} />
        <Route path="/privacy" element={<Privacy />} />
      </Route>
    </Routes>
  );
}
