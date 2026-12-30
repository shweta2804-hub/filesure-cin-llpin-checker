export function Header() {
  return (
    <header className="bg-navy text-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">FileSure</h1>
          <p className="text-sm text-white/80">CIN &amp; LLPIN Checker</p>
        </div>
        <nav className="flex gap-4 text-sm">
          <a href="#validator" className="text-white/90 hover:text-white">
            Validator
          </a>
          <a href="#reference" className="text-white/90 hover:text-white">
            Reference
          </a>
          <a href="#about" className="text-white/90 hover:text-white">
            About
          </a>
        </nav>
      </div>
    </header>
  );
}
