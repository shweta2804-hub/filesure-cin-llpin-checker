import { CIN_GUIDE, LLPIN_GUIDE, GLOSSARY } from '../content/cinGuide';

export function EducationGuide() {
  const sections = [...CIN_GUIDE, ...LLPIN_GUIDE];

  return (
    <section id="education" className="mx-auto max-w-6xl px-4 py-8">
      <h2 className="text-2xl font-semibold text-text">Educational guide</h2>
      <nav aria-label="Guide contents" className="mt-4">
        <ul className="space-y-1 text-sm">
          {sections.map((section) => (
            <li key={section.id}>
              <a href={`#${section.id}`} className="text-primary">
                {section.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      {sections.map((section) => (
        <article key={section.id} id={section.id} className="mt-6">
          <h3 className="text-lg font-semibold text-text">{section.title}</h3>
          <p className="mt-2 text-sm text-text-muted">{section.body}</p>
          {section.verification === 'unverified' && (
            <span className="text-xs font-medium text-warning">Unverified</span>
          )}
        </article>
      ))}
      <h3 className="mt-6 text-lg font-semibold text-text">Glossary</h3>
      <dl className="mt-2 space-y-2 text-sm">
        {GLOSSARY.map((item) => (
          <div key={item.term}>
            <dt className="font-medium text-text">{item.term}</dt>
            <dd className="text-text-muted">{item.definition}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
