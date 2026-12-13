import { TESTIMONIALS } from '@/lib/testimonials'

/** Opiniones reales de clientes. Sin opiniones cargadas no se dibuja nada. */
export function Testimonials() {
  if (TESTIMONIALS.length === 0) return null
  return (
    <section aria-labelledby="opiniones-titulo" className="bg-[#FAF5EC] py-10 sm:py-14">
      <div className="container">
        <h2
          id="opiniones-titulo"
          className="text-center font-serif text-2xl text-[#38271D] sm:text-3xl"
        >
          Lo que dicen quienes ya nos eligieron
        </h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <li key={`${t.author}-${t.quote.slice(0, 20)}`}>
              <figure className="h-full rounded-lg border border-[#EBDFD1] bg-[#FFFDF9] p-5">
                <blockquote className="text-sm leading-relaxed text-[#5C4A3D]">
                  “{t.quote}”
                </blockquote>
                <figcaption className="mt-3 text-xs font-medium text-[#38271D]">
                  {t.author}
                  {t.product ? <span className="font-normal text-[#9A8A7A]"> · {t.product}</span> : null}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
