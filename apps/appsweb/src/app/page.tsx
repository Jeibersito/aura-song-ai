import StudioForm from "@/components/StudioForm";

export default function HomePage() {
  return (
    <main className="studio-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">A</div>
          <div>
            <p className="brand-title">Aura Song AI</p>
            <p className="brand-sub">AI Music Production Studio</p>
          </div>
        </div>
        <span className="badge-live">
          <span className="badge-dot" />
          Studio Online
        </span>
      </header>

      <section className="hero">
        <h1>Crea música original en segundos</h1>
        <p>
          Describe el género, el ritmo y la atmósfera que imaginas. Aura Song AI envía tu idea
          al motor de generación y organiza tus pistas en una sola pantalla.
        </p>
      </section>

      <StudioForm />
    </main>
  );
}