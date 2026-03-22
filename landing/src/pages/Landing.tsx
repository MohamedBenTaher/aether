import { CtaBand } from "../marketing/CtaBand";
import { Features } from "../marketing/Features";
import { Hero } from "../marketing/Hero";
import { LogoCloud } from "../marketing/LogoCloud";
import { Testimonial } from "../marketing/Testimonial";

export default function Landing() {
  return (
    <>
      <Hero />
      <LogoCloud />
      <Features />
      <Testimonial />
      <CtaBand />
    </>
  );
}
