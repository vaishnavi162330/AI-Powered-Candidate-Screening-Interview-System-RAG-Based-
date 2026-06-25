import Logo from "./Logo";
import HealthPill from "./HealthPill";

export default function Shell({ children }) {
  return (
    <div className="bg-grain relative min-h-screen bg-parchment-100">
      <div className="grid-texture pointer-events-none fixed inset-0 opacity-[0.4]" />
      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 pt-6 sm:px-10">
        <Logo />
        <HealthPill />
      </header>
      <main className="relative z-10">{children}</main>
    </div>
  );
}
