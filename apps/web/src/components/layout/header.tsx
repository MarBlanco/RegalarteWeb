'use client'

import { Suspense, useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { CartTrigger } from '@/components/cart/cart-trigger'
import { AccountMenu } from '@/components/layout/account-menu'

export const navLinks: Array<{ href: string; label: string; category: string | null; accent?: boolean }> = [
  { href: '/', label: 'Inicio', category: null },
  { href: '/catalogo?category=velas', label: 'Velas', category: 'velas' },
  { href: '/catalogo?category=aromas', label: 'Aromas', category: 'aromas' },
  { href: '/catalogo?category=wax-melts', label: 'Wax-Melts', category: 'wax-melts' },
  { href: '/catalogo?category=quemadores', label: 'Quemadores', category: 'quemadores' },
  { href: '/catalogo?category=packs', label: 'Packs', category: 'packs' },
  { href: '/catalogo?category=regalarte', label: 'Regalarte', category: 'regalarte', accent: true },
]

const giftIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden="true">
    <rect x="3" y="8" width="18" height="4" />
    <path d="M5 12v9h14v-9" />
    <path d="M12 8v13" />
    <path d="M12 8c-4 0-5.5-1.5-5.5-3.5C6.5 3 8 2.5 9 3.5 10.5 5 12 8 12 8z" />
    <path d="M12 8c4 0 5.5-1.5 5.5-3.5 0-1.5-1.5-2-2.5-1C13.5 5 12 8 12 8z" />
  </svg>
)

const topBarItems = [
  {
    label: 'Envíos a todo el país',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden="true">
        <path d="M1 8h13v9H1z" />
        <path d="M14 11h4l3 3v3h-7z" />
        <circle cx="5.5" cy="17.5" r="1.8" />
        <circle cx="17.5" cy="17.5" r="1.8" />
      </svg>
    ),
  },
  {
    label: 'Packaging premium',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden="true">
        <rect x="3" y="8" width="18" height="4" />
        <path d="M5 12v9h14v-9" />
        <path d="M12 8v13" />
        <path d="M12 8c-4 0-5.5-1.5-5.5-3.5C6.5 3 8 2.5 9 3.5 10.5 5 12 8 12 8z" />
        <path d="M12 8c4 0 5.5-1.5 5.5-3.5 0-1.5-1.5-2-2.5-1C13.5 5 12 8 12 8z" />
      </svg>
    ),
  },
  {
    label: 'Pagos seguros',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden="true">
        <rect x="4" y="10" width="16" height="10" rx="1.5" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
      </svg>
    ),
  },
]

const iconBtn =
  'flex h-11 w-11 items-center justify-center text-[#38271D] transition-colors hover:text-[#C45A37] sm:h-9 sm:w-9'

function HeaderIcons() {
  return (
    <div className="flex shrink-0 items-center gap-0.5 md:gap-1">
      <Link href="/buscar" className={iconBtn} aria-label="Buscar">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px] sm:h-5 sm:w-5">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
      </Link>
      <Link href="/wishlist" className={iconBtn} aria-label="Favoritos">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px] sm:h-5 sm:w-5">
          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
        </svg>
      </Link>
      <AccountMenu />
      <CartTrigger />
    </div>
  )
}

/**
 * Logo destacado: isotipo + nombre + eslogan. Tamaño grande arriba de todo y se
 * achica con `transform` al scrollear (no cambia el alto del header, así no hay
 * saltos de contenido). Las animaciones viven en globals.css (`.logo-*`).
 */
function useScrolled(threshold = 24) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () =>
      // Histéresis de 8 px para que no parpadee justo en el umbral.
      setScrolled((prev) =>
        prev ? window.scrollY > threshold - 8 : window.scrollY > threshold,
      )
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [threshold])
  return scrolled
}

function HeaderLogo({ scrolled }: { scrolled: boolean }) {
  return (
    <Link
      href="/"
      className="logo-link group flex shrink-0 origin-left items-center gap-3 transition-transform duration-300 ease-out md:gap-3.5"
      style={{ transform: scrolled ? 'scale(0.82)' : 'scale(1)' }}
      aria-label="Solística - Inicio"
    >
      <span className="logo-mark relative block h-[52px] w-[48px] transition-transform duration-500 ease-out group-hover:-rotate-6 group-hover:scale-105 xl:h-[62px] xl:w-[57px]">
        <Image
          src="/assets/branding/solistica-logo.webp"
          alt=""
          fill
          priority
          sizes="57px"
          draggable={false}
          className="logo-mark-img select-none bg-transparent object-contain"
        />
        <span className="logo-shine" aria-hidden="true" />
      </span>
      <span className="logo-text flex flex-col">
        <span className="font-serif text-[17px] font-medium uppercase leading-none tracking-[0.24em] text-[#38271D] md:text-[18px] xl:text-[22px]">
          Solística
        </span>
        <span
          className={`hidden xl:grid ${
            scrolled ? 'grid-rows-[0fr] opacity-0' : 'grid-rows-[1fr] opacity-100'
          } transition-[grid-template-rows,opacity] duration-300`}
        >
          <span className="overflow-hidden">
            <span className="mt-1.5 block whitespace-nowrap text-[9px] font-medium uppercase leading-none tracking-[0.2em] text-[#6B5646]">
              Rituales para el bienestar cotidiano
            </span>
          </span>
        </span>
      </span>
    </Link>
  )
}

export function Header() {
  const scrolled = useScrolled()
  return (
    <>
      {/* Barra superior */}
      <div className="w-full overflow-hidden bg-[#A15C38] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-center px-4 py-1.5 sm:justify-between">
          {topBarItems.map((item, index) => (
            <span
              key={item.label}
              className={`items-center justify-center gap-1.5 text-[10px] font-medium uppercase tracking-wide sm:text-[11px] ${
                index === 0 ? 'flex' : 'hidden sm:flex'
              }`}
            >
              {item.icon}
              <span className="whitespace-nowrap">{item.label}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Header principal */}
      <header className="sticky top-0 z-50 w-full border-b border-[#E5DDD1] bg-[#FBF7F1]/95 backdrop-blur-sm supports-backdrop-filter:bg-[#FBF7F1]/80">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 md:h-[88px] md:px-6">
          <HeaderLogo scrolled={scrolled} />

          <Suspense fallback={<HeaderNavDesktopFallback />}>
            <HeaderNavDesktop />
          </Suspense>

          <HeaderIcons />
        </div>

        {/* Navegación mobile: scroll horizontal */}
        <Suspense fallback={<HeaderNavMobileFallback />}>
          <HeaderNavMobile />
        </Suspense>
      </header>
    </>
  )
}

/**
 * Enlaces de navegación (desktop + mobile). Recibe pathname/categoría por
 * props para que el fallback estático del Suspense reutilice el mismo
 * render sin hooks (el resaltado activo se hidrata en cliente).
 */
function NavLinks({
  pathname,
  currentCategory,
  mobile,
}: {
  pathname: string
  currentCategory: string
  mobile: boolean
}) {
  const onCatalog = pathname.startsWith('/catalogo')
  return (
    <>
      {navLinks.map((link) => {
        const active =
          link.category === null
            ? pathname === '/'
            : onCatalog && currentCategory === link.category
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? 'page' : undefined}
            className={
              mobile
                ? `flex min-h-[44px] shrink-0 items-center gap-1 whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.14em] ${
                    active
                      ? 'text-[#A15C38] underline decoration-[#C45A37] decoration-1 underline-offset-4'
                      : link.accent
                        ? 'text-[#C45A37]'
                        : 'text-[#38271D]'
                  }`
                : `flex items-center gap-1 whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors hover:text-[#C45A37] ${
                    active
                      ? 'text-[#A15C38] underline decoration-[#C45A37] decoration-1 underline-offset-[6px]'
                      : link.accent
                        ? 'text-[#C45A37]'
                        : 'text-[#38271D]'
                  }`
            }
          >
            {link.accent ? giftIcon : null}
            {link.label}
          </Link>
        )
      })}
    </>
  )
}

const DESKTOP_NAV_CLS =
  'hidden min-w-0 flex-1 items-center justify-center gap-5 lg:flex lg:gap-7'
const MOBILE_NAV_CLS =
  'flex items-center gap-5 overflow-x-auto border-t border-[#E5DDD1]/60 px-4 [-ms-overflow-style:none] scrollbar-none lg:hidden [&::-webkit-scrollbar]:hidden'

function HeaderNavDesktop() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  return (
    <nav className={DESKTOP_NAV_CLS} aria-label="Navegación principal">
      <NavLinks
        pathname={pathname}
        currentCategory={searchParams.get('category') ?? ''}
        mobile={false}
      />
    </nav>
  )
}

function HeaderNavDesktopFallback() {
  return (
    <nav className={DESKTOP_NAV_CLS} aria-label="Navegación principal" aria-hidden="true">
      <NavLinks pathname="" currentCategory="" mobile={false} />
    </nav>
  )
}

function HeaderNavMobile() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  return (
    <nav className={MOBILE_NAV_CLS} aria-label="Navegación principal móvil">
      <NavLinks
        pathname={pathname}
        currentCategory={searchParams.get('category') ?? ''}
        mobile
      />
      <span className="w-px shrink-0" aria-hidden="true" />
    </nav>
  )
}

function HeaderNavMobileFallback() {
  return (
    <nav className={MOBILE_NAV_CLS} aria-label="Navegación principal móvil" aria-hidden="true">
      <NavLinks pathname="" currentCategory="" mobile />
      <span className="w-px shrink-0" aria-hidden="true" />
    </nav>
  )
}
