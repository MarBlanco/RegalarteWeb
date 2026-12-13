import Link from 'next/link'
import { legalSectionId } from '@/lib/legal-links'

export type LegalSection = { title: string; paragraphs: string[] }

export function LegalPage({
  title,
  updated,
  intro,
  sections,
}: {
  title: string
  updated: string
  intro: string
  sections: LegalSection[]
}) {
  return (
    <div className="bg-[#FDFBF7]">
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:py-12">
        <nav aria-label="Breadcrumb" className="text-xs text-[#9A8A7A]">
          <Link href="/" className="transition-colors hover:text-[#C45A37]">
            Inicio
          </Link>
          <span aria-hidden="true" className="mx-1.5">
            &gt;
          </span>
          <span className="text-[#38271D]">{title}</span>
        </nav>

        <article className="mt-8">
          <h1 className="font-serif text-3xl text-[#38271D]">{title}</h1>
          <p className="mt-2 text-xs text-[#9A8A7A]">Última actualización: {updated}</p>
          <p className="mt-6 text-sm leading-relaxed text-[#5C4A3D]">{intro}</p>
          {sections.map((section, i) => (
            <section key={section.title} id={legalSectionId(section.title)} className="mt-8 scroll-mt-28">
              <h2 className="text-lg font-semibold text-[#38271D]">
                {i + 1}. {section.title}
              </h2>
              {section.paragraphs.map((p) => (
                <p key={p} className="mt-3 text-sm leading-relaxed text-[#5C4A3D]">
                  {p}
                </p>
              ))}
            </section>
          ))}
        </article>
      </div>
    </div>
  )
}
