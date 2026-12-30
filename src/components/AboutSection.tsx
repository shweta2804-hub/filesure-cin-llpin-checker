export function AboutSection() {
  return (
    <section id="about" className="mx-auto max-w-6xl px-4 py-8">
      <h2 className="text-2xl font-semibold text-text">About</h2>
      <p className="mt-3 text-sm text-text-muted">
        FileSure performs structural validation only. It does not verify whether an entity exists,
        is active, or is compliant with MCA records.
      </p>
    </section>
  );
}
