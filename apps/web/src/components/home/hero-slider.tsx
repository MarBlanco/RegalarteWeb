'use client'

import React, { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { motion, AnimatePresence } from 'framer-motion'
import { navLinks } from '@/components/layout/header'
import { useAuth } from '@/hooks/use-auth'
import { EditButton } from '@/components/edit-mode/edit-button'
import { EditModal, type EditField } from '@/components/edit-mode/edit-modal'
import { saveHomeContentPatch } from '@/components/edit-mode/api'
import { CATEGORY_OPTIONS } from '@/components/edit-mode/home-edit-controls'

export interface HeroSlide {
  id: number
  image: string
  title: string
  description: string
  /** Texto del botón. Vacío/ausente = derivado de la categoría ("EXPLORAR ..."). */
  ctaText?: string
  /** Slug de categoría del Nav (source of truth para CTA + destino). */
  category: string
}

export interface HeroSlideInput {
  image: string
  title: string
  description: string
  /** Texto del botón. Vacío/ausente = derivado de la categoría ("EXPLORAR ..."). */
  ctaText?: string
  /** Slug de categoría del Nav (source of truth para CTA + destino). */
  category: string
}

const DEFAULT_SLIDES: HeroSlide[] = [
  {
    id: 1,
    image: '/assets/hero/hero-solistica-1.jpeg',
    title: 'Aromas que transforman tu casa en tu lugar feliz.',
    description: 'Velas, home sprays, difusores y wax melts para rituales cotidianos, perfumar tus espacios y regalar bienestar.',
    category: 'velas',
  },
  {
    id: 2,
    image: '/assets/hero/hero-solistica-2.jpeg',
    title: 'Diseño y calidez para cada rincón del hogar.',
    description: 'Descubrí nuestra selección artesanal creada con ceras vegetales y fragancias de alta duración.',
    category: 'aromas',
  },
  {
    id: 3,
    image: '/assets/hero/hero-solistica-3.jpeg',
    title: 'Esencias que perfuman tu hogar.',
    description: 'Wax melts de cera vegetal en aromas intensos para hornillos y difusores.',
    category: 'wax-melts',
  },
  {
    id: 4,
    image: '/assets/hero/hero-solistica-1.jpeg',
    title: 'Calidez que se enciende.',
    description: 'Quemadores de cerámica, vidrio y metal para disfrutar tus wax melts favoritos.',
    category: 'quemadores',
  },
  {
    id: 5,
    image: '/assets/hero/hero-solistica-3.jpeg',
    title: 'El regalo perfecto para momentos especiales.',
    description: 'Packs de regalaría únicos pensados para sorprender y emocionar a quienes más querés.',
    category: 'packs',
  },
  {
    id: 6,
    image: '/assets/hero/hero-solistica-2.jpeg',
    title: 'Regalar también es un ritual.',
    description: 'Cajas, packs y detalles listos para emocionar a quienes más querés.',
    category: 'regalarte',
  },
]

/** CTA del slide activo: texto editable o derivado del Nav (sin lógica por índice). */
function slideCta(slide: HeroSlide): { text: string; href: string } {
  const nav = navLinks.find((link) => link.category === slide.category)
  const href = nav ? nav.href : '/catalogo'
  const custom = (slide.ctaText ?? '').trim()
  if (custom) return { text: custom, href }
  if (!nav) return { text: 'Explorar catálogo', href: '/catalogo' }
  return { text: `EXPLORAR ${nav.label.toUpperCase()}`, href: nav.href }
}

const HERO_EDIT_FIELDS: EditField[] = [
  { name: 'title', label: 'Título', type: 'text', maxLength: 200 },
  { name: 'description', label: 'Descripción', type: 'textarea', maxLength: 600 },
  { name: 'ctaText', label: 'Texto del botón (vacío = automático)', type: 'text', maxLength: 60 },
  { name: 'image', label: 'Imagen (URL o ruta)', type: 'text', maxLength: 500 },
  { name: 'category', label: 'Categoría destino', type: 'select', options: CATEGORY_OPTIONS },
]

const AUTOPLAY_MS = 3000

export function HeroSlider({ slides = DEFAULT_SLIDES }: { slides?: HeroSlideInput[] }) {
  const base = slides.length > 0 ? slides : DEFAULT_SLIDES
  const list: HeroSlide[] = base.map((s, i) => ({
    id: i,
    image: s.image,
    title: s.title,
    description: s.description,
    ctaText: s.ctaText ?? '',
    category: s.category,
  }))
  const [current, setCurrent] = useState(0)
  const [editing, setEditing] = useState(false)
  const router = useRouter()
  const token = useAuth((s) => s.token)
  const [isPlaying, setIsPlaying] = useState(true)
  const [hasFocus, setHasFocus] = useState(false)
  const carouselRef = useRef<HTMLElement>(null)
  const slideCount = list.length

  // Un único timeout por slide: se reprograma al cambiar `current` (auto o manual).
  // Se pausa con el botón, mientras el foco esté dentro del Hero y durante la edición.
  useEffect(() => {
    if (!isPlaying || hasFocus || editing) return
    const id = setTimeout(() => {
      setCurrent((prev) => (prev + 1) % slideCount)
    }, AUTOPLAY_MS)
    return () => clearTimeout(id)
  }, [current, isPlaying, hasFocus, editing, slideCount])

  // El logo del header cambia de tono según la diapositiva (solo color, ver `.logo-mark-img`).
  // Además dispara el brillo del logo (`.logo-shine`) en cada cambio, salvo la carga inicial.
  const firstSlide = useRef(true)
  useEffect(() => {
    document.documentElement.dataset.heroSlide = String(current % 6)
    if (firstSlide.current) {
      firstSlide.current = false
    } else if (!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) {
      document.querySelector<HTMLElement>('.logo-shine')?.animate?.(
        [
          { opacity: 1, backgroundPosition: '120% 0' },
          { opacity: 1, backgroundPosition: '-20% 0' },
        ],
        { duration: 1100, easing: 'ease-out' },
      )
    }
  }, [current])
  useEffect(
    () => () => {
      delete document.documentElement.dataset.heroSlide
    },
    [],
  )

  const handleIndicatorClick = (index: number) => {
    setCurrent(index)
  }

  const handlePrev = () => {
    setCurrent((prev) => (prev - 1 + list.length) % list.length)
  }

  const handleNext = () => {
    setCurrent((prev) => (prev + 1) % list.length)
  }

  const activeSlide = list[Math.min(current, list.length - 1)]
  const cta = slideCta(activeSlide)

  return (
    <section
      ref={carouselRef}
      onFocus={() => setHasFocus(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setHasFocus(false)
      }}
      className="relative h-[620px] w-full overflow-hidden min-[380px]:h-[560px] sm:h-[600px] lg:h-[650px] bg-[#2C221E]"
    >
      <AnimatePresence>
        <motion.div
          key={current}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0.99 }}
          transition={{ duration: 0.8, ease: 'easeInOut' }}
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${activeSlide.image})` }}
        >
          {/* Dark overlay for text readability */}
          <div className="absolute inset-0 bg-black/30" />
        </motion.div>
      </AnimatePresence>

      <div className="absolute inset-0 z-10 flex items-center pb-24 sm:pb-0">
        <div className="w-full px-6 sm:pl-[88px] sm:pr-10 lg:pl-[max(6.8vw,96px)] lg:pr-0">
          <div className="relative max-w-[500px] min-h-[320px] sm:min-h-[350px]">
            <AnimatePresence>
              <motion.div
                key={current}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.6, ease: 'easeOut', delay: 0.2 }}
                className="absolute inset-0 flex flex-col justify-center"
              >
                <span aria-hidden className="mb-4 block h-[2px] w-[48px] bg-primary sm:mb-6" />
                <h1 className="font-serif text-[36px] font-normal leading-[1.05] tracking-tight text-white min-[380px]:text-[44px] sm:text-[48px] lg:text-[54px]">
                  {activeSlide.title}
                </h1>
                <p className="mt-4 max-w-[500px] text-[16px] leading-normal text-white min-[380px]:text-[17px] sm:mt-6 sm:text-[18px]">
                  {activeSlide.description}
                </p>
                <Button
                  asChild
                  className="mt-6 h-[52px] w-[190px] uppercase tracking-wider sm:mt-8"
                >
                  <Link href={cta.href}>{cta.text}</Link>
                </Button>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Navigation arrows */}
      <div className="absolute inset-0 z-20 flex items-end justify-between px-4 pb-6 sm:items-center sm:px-10 sm:pb-0 pointer-events-none">
        <button
          onClick={handlePrev}
          className="pointer-events-auto flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
          aria-label="Diapositiva anterior"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <button
          onClick={handleNext}
          className="pointer-events-auto flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
          aria-label="Diapositiva siguiente"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Slider indicators and play/pause control */}
      <div className="absolute bottom-6 left-1/2 z-20 flex flex-col items-center gap-4 -translate-x-1/2">
        <div className="flex gap-3">
          {list.map((_, index) => (
            <button
              key={index}
              onClick={() => handleIndicatorClick(index)}
              className={`relative h-2.5 rounded-full transition-all duration-300 before:absolute before:-inset-x-1 before:-inset-y-3 before:content-[''] ${
                current === index ? 'w-8 bg-white' : 'w-2.5 bg-white/50'
              }`}
              aria-label={`Ir a diapositiva ${index + 1}`}
            />
          ))}
        </div>
        <button
          onClick={() => setIsPlaying((prev) => !prev)}
          className="flex items-center justify-center w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
          aria-label={isPlaying ? 'Pausar auto-desplazamiento' : 'Reanudar auto-desplazamiento'}
          aria-pressed={!isPlaying}
        >
          {isPlaying ? (
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
        </button>
      </div>
      {/* Modo Edición: editar el slide visible (solo staff/admin) */}
      <div className="absolute right-4 top-4 z-30">
        <EditButton onClick={() => setEditing(true)} label="Editar slide" />
      </div>
      {editing ? (
        <EditModal
          title={`Editar slide ${current + 1}`}
          fields={HERO_EDIT_FIELDS}
          initialValues={{
            title: activeSlide.title,
            description: activeSlide.description,
            ctaText: activeSlide.ctaText ?? '',
            image: activeSlide.image,
            category: activeSlide.category,
          }}
          onClose={() => setEditing(false)}
          onSave={async (values) => {
            if (!token) throw new Error('Sesión vencida. Volvé a iniciar sesión.')
            await saveHomeContentPatch(
              {
                heroSlides: list.map((s, i) =>
                  i === Math.min(current, list.length - 1)
                    ? {
                        image: values.image,
                        title: values.title,
                        description: values.description,
                        ctaText: values.ctaText,
                        category: values.category,
                      }
                    : {
                        image: s.image,
                        title: s.title,
                        description: s.description,
                        ctaText: s.ctaText ?? '',
                        category: s.category,
                      },
                ),
              },
              token,
            )
            router.refresh()
          }}
        />
      ) : null}
    </section>
  )
}