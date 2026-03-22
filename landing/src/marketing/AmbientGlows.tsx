export function AmbientGlows() {
  return (
    <>
      <div className="pointer-events-none fixed top-[-20%] left-[-10%] z-0 h-[60%] w-[60%] rounded-full bg-[rgba(234,88,12,0.065)] blur-[120px]" />
      <div className="pointer-events-none fixed top-[20%] right-[-10%] z-0 h-[60%] w-[60%] rounded-full bg-[rgba(234,88,12,0.065)] blur-[120px]" />
    </>
  );
}
