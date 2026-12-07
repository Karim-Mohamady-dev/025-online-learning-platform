import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { en, ar } from './i18n'
import {
  ArrowRight,
  ArrowUp,
  BookOpen,
  CaretDown,
  Check,
  CheckCircle,
  Globe,
  List,
  MagnifyingGlass,
  Star,
  X,
} from '@phosphor-icons/react'

type Dict = typeof en
type Lang = 'en' | 'ar'
type Legal = 'privacy' | 'terms' | 'cookies' | null
type TopicKey = keyof typeof en.catalog.topics

const SLUG = '025-online-learning-platform'
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            el.classList.add('is-visible')
            io.disconnect()
          }
        })
      },
      { threshold: 0.08, rootMargin: '0px 0px -5% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} className={`reveal min-w-0 ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  )
}

function Logo({ tone = 'ink' }: { tone?: 'ink' | 'light' }) {
  return (
    <span className="flex items-center gap-2.5">
      <span
        aria-hidden="true"
        className={`grid h-9 w-9 place-items-center rounded-[6px] ${tone === 'light' ? 'bg-ochre/20' : 'bg-wine'}`}
      >
        <BookOpen size={17} weight="regular" className={tone === 'light' ? 'text-ochre' : 'text-paper'} />
      </span>
      <span className={`font-display text-[21px] tracking-[-0.02em] ${tone === 'light' ? 'text-paper' : 'text-ink'}`}>
        Taallam
      </span>
    </span>
  )
}

export default function App() {
  const [lang, setLang] = useState<Lang>('en')
  const [legal, setLegal] = useState<Legal>(null)
  const [cookie, setCookie] = useState<'accepted' | 'declined' | null>(null)
  const [menu, setMenu] = useState(false)
  const [query, setQuery] = useState('')
  const [cat, setCat] = useState('all')
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const [email, setEmail] = useState('')
  const [formState, setFormState] = useState<'idle' | 'error' | 'sent'>('idle')
  const [formError, setFormError] = useState('')

  const t: Dict = lang === 'en' ? en : ar
  const rtl = lang === 'ar'

  useEffect(() => {
    const savedLang = localStorage.getItem(`lang-${SLUG}`)
    if (savedLang === 'ar' || savedLang === 'en') setLang(savedLang)
    const savedCookie = localStorage.getItem(`cookie-${SLUG}`)
    if (savedCookie === 'accepted' || savedCookie === 'declined') setCookie(savedCookie)
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = rtl ? 'rtl' : 'ltr'
    document.title = t.meta.title
    const desc = document.querySelector('meta[name="description"]')
    if (desc) desc.setAttribute('content', t.meta.description)
    localStorage.setItem(`lang-${SLUG}`, lang)
  }, [lang, rtl, t])

  useEffect(() => {
    if (!legal) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLegal(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [legal])

  const chooseCookie = (value: 'accepted' | 'declined') => {
    localStorage.setItem(`cookie-${SLUG}`, value)
    setCookie(value)
  }

  const courses = useMemo(() => {
    const q = query.trim().toLowerCase()
    return t.catalog.courses.filter((c) => {
      const inCat = cat === 'all' || c.cat === cat
      const inQuery = !q || c.title.toLowerCase().includes(q) || c.instructor.toLowerCase().includes(q)
      return inCat && inQuery
    })
  }, [t, query, cat])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!email.trim()) {
      setFormState('error')
      setFormError(t.cta.errRequired)
      return
    }
    if (!EMAIL_RE.test(email.trim())) {
      setFormState('error')
      setFormError(t.cta.errEmail)
      return
    }
    setFormState('sent')
    setFormError('')
  }

  const topics: { id: string; label: string }[] = [
    { id: 'all', label: t.catalog.all },
    { id: 'data', label: t.catalog.topics.data },
    { id: 'programming', label: t.catalog.topics.programming },
    { id: 'design', label: t.catalog.topics.design },
    { id: 'business', label: t.catalog.topics.business },
  ]

  return (
    <div className="min-h-screen bg-paper text-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-3 focus:rounded focus:bg-wine focus:px-4 focus:py-2 focus:text-sm focus:text-paper"
      >
        {t.nav.skip}
      </a>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/92 backdrop-blur">
        <div className="mx-auto flex h-[68px] max-w-[1180px] items-center gap-6 px-5 sm:px-8">
          <a href="#top" className="focus-ring rounded-sm">
            <Logo />
          </a>
          <nav className="ms-auto hidden items-center gap-7 text-[13.5px] text-mute lg:flex">
            <a className="transition hover:text-ink" href="#paths">{t.nav.paths}</a>
            <a className="transition hover:text-ink" href="#courses">{t.nav.courses}</a>
            <a className="transition hover:text-ink" href="#pricing">{t.nav.pricing}</a>
            <a className="transition hover:text-ink" href="#faq">{t.nav.faq}</a>
          </nav>
          <div className="ms-auto flex items-center gap-2 lg:ms-0">
            <button
              type="button"
              onClick={() => setLang(rtl ? 'en' : 'ar')}
              className="focus-ring flex h-9 items-center gap-1.5 rounded-full border border-line px-3 text-[12.5px] font-medium text-mute transition hover:border-wine/40 hover:text-ink"
              aria-label={t.nav.language}
            >
              <Globe size={14} />
              {rtl ? 'English' : 'عربي'}
            </button>
            <a
              href="#courses"
              className="focus-ring hidden h-9 items-center gap-1.5 rounded-full bg-wine px-4 text-[13px] font-medium text-paper transition hover:bg-wine2 sm:flex"
            >
              {t.nav.cta}
              <ArrowRight size={14} className="rtl:rotate-180" />
            </a>
            <button
              type="button"
              onClick={() => setMenu((v) => !v)}
              aria-label={menu ? t.nav.close : t.nav.menu}
              className="focus-ring grid h-9 w-9 place-items-center rounded-full border border-line lg:hidden"
            >
              {menu ? <X size={16} /> : <List size={16} />}
            </button>
          </div>
        </div>
        {menu && (
          <div className="border-t border-line bg-paper px-5 py-4 lg:hidden">
            <div className="flex flex-col gap-3 text-[14px] text-mute">
              {[
                ['#paths', t.nav.paths],
                ['#courses', t.nav.courses],
                ['#pricing', t.nav.pricing],
                ['#faq', t.nav.faq],
              ].map(([href, label]) => (
                <a key={href} href={href} onClick={() => setMenu(false)} className="hover:text-ink">
                  {label}
                </a>
              ))}
              <a
                href="#courses"
                onClick={() => setMenu(false)}
                className="mt-1 inline-flex h-10 items-center justify-center rounded-full bg-wine px-4 text-[13.5px] font-medium text-paper"
              >
                {t.nav.cta}
              </a>
            </div>
          </div>
        )}
      </header>

      <main id="main">
        {/* Hero */}
        <section id="top" className="border-b border-line">
          <div className="mx-auto grid max-w-[1180px] gap-12 px-5 pb-16 pt-14 sm:px-8 sm:pt-20 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16 lg:pb-24">
            <div className="min-w-0">
              <p className="eyebrow">{t.hero.eyebrow}</p>
              <h1 className="display mt-5 max-w-[13ch] text-ink">{t.hero.title}</h1>
              <p className="mt-6 max-w-[46ch] text-[16.5px] leading-[1.65] text-mute">{t.hero.sub}</p>
              <div className="mt-9 flex flex-wrap items-center gap-4">
                <a
                  href="#courses"
                  className="focus-ring inline-flex h-12 items-center gap-2 rounded-full bg-wine px-6 text-[14.5px] font-medium text-paper transition hover:bg-wine2"
                >
                  {t.hero.cta}
                  <ArrowRight size={16} className="rtl:rotate-180" />
                </a>
                <a
                  href="#how"
                  className="focus-ring inline-flex items-center gap-1.5 text-[14.5px] font-medium text-wine underline decoration-wine/35 decoration-1 underline-offset-[5px] transition hover:decoration-wine"
                >
                  {t.hero.secondary}
                </a>
              </div>
              <p className="mt-10 border-t border-line pt-5 text-[12.5px] tracking-wide text-mute">{t.hero.proof}</p>
            </div>

            <Reveal className="lg:pt-4">
              <div className="paper-card relative rounded-[10px]">
                <div className="flex items-center justify-between border-b border-line px-5 py-3">
                  <span className="eyebrow text-mute">{t.hero.railLabel}</span>
                  <span className="rounded-full bg-sage px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-wider text-wine">
                    {rtl ? 'تجريبي' : 'Sample'}
                  </span>
                </div>
                <div className="px-5 pb-2 pt-4">
                  <p className="font-display text-[19px] leading-tight tracking-[-0.01em]">{t.hero.railTitle}</p>
                </div>
                <ul className="px-2 pb-1">
                  {t.hero.railItems.map((item, i) => (
                    <li key={i} className="flex items-start gap-3 px-3 py-[11px]">
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full border ${
                          item.done ? 'border-wine bg-wine text-paper' : 'border-ochre bg-transparent'
                        }`}
                      >
                        {item.done ? <Check size={11} weight="bold" /> : <span className="h-1 w-1 rounded-full bg-ochre" />}
                      </span>
                      <span className="min-w-0">
                        <span className={`block text-[13.5px] leading-snug ${item.done ? 'text-mute' : 'font-medium text-ink'}`}>
                          {item.name}
                        </span>
                        <span className="mt-0.5 block text-[11.5px] text-mute/80 tabular">{item.meta}</span>
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="border-t border-line px-5 py-4">
                  <div className="h-[5px] w-full overflow-hidden rounded-full bg-sage">
                    <div className="h-full w-[67%] rounded-full bg-wine" />
                  </div>
                  <p className="mt-2.5 text-[11.5px] text-mute">{t.hero.railFooter}</p>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Paths */}
        <section id="paths" className="border-b border-line bg-paper2">
          <div className="mx-auto max-w-[1180px] px-5 py-16 sm:px-8 sm:py-20">
            <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
              <div>
                <p className="eyebrow">{t.paths.label}</p>
                <h2 className="h-section mt-4">{t.paths.title}</h2>
              </div>
              <p className="max-w-[52ch] text-[15px] leading-[1.7] text-mute lg:pb-2">{t.paths.sub}</p>
            </div>
            <div className="mt-12 grid gap-px bg-line sm:grid-cols-3">
              {t.paths.items.map((p, i) => (
                <Reveal key={p.n} delay={i * 70} className="bg-paper2 p-6 sm:p-7">
                  <span className="num text-[13px] text-ochre">{p.n}</span>
                  <h3 className="mt-3 font-display text-[22px] leading-tight tracking-[-0.015em]">{p.name}</h3>
                  <p className="mt-2 text-[11.5px] font-medium uppercase tracking-[0.1em] text-wine">{p.level}</p>
                  <p className="mt-3 text-[13.5px] leading-[1.65] text-mute">{p.desc}</p>
                  <p className="mt-5 flex items-center gap-2 text-[12.5px] text-mute tabular">
                    <span>{p.lessons}</span>
                    <span className="h-1 w-1 rounded-full bg-line" />
                    <span>{p.weeks}</span>
                  </p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Catalog */}
        <section id="courses" className="border-b border-line">
          <div className="mx-auto max-w-[1180px] px-5 py-16 sm:px-8 sm:py-20">
            <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
              <div>
                <p className="eyebrow">{t.catalog.label}</p>
                <h2 className="h-section mt-4">{t.catalog.title}</h2>
              </div>
              <p className="max-w-[52ch] text-[15px] leading-[1.7] text-mute lg:pb-2">{t.catalog.sub}</p>
            </div>

            <div className="mt-9 flex flex-col gap-4 lg:flex-row lg:items-center">
              <label className="relative flex-1">
                <span className="sr-only">{t.catalog.searchPlaceholder}</span>
                <MagnifyingGlass
                  size={16}
                  className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-mute"
                />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.catalog.searchPlaceholder}
                  className="focus-ring h-12 w-full rounded-full border border-line bg-paper2 ps-11 pe-4 text-[14px] placeholder:text-mute/70"
                />
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <span className="sr-only">{t.catalog.filterLabel}</span>
                {topics.map((tp) => (
                  <button
                    key={tp.id}
                    type="button"
                    onClick={() => setCat(tp.id)}
                    aria-pressed={cat === tp.id}
                    className={`focus-ring h-9 rounded-full border px-3.5 text-[12.5px] font-medium transition ${
                      cat === tp.id
                        ? 'border-wine bg-wine text-paper'
                        : 'border-line bg-transparent text-mute hover:border-wine/40 hover:text-ink'
                    }`}
                  >
                    {tp.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-7 flex items-baseline justify-between border-b border-line pb-3">
              <p className="text-[12px] uppercase tracking-[0.14em] text-mute">
                {t.catalog.count.replace('{n}', String(courses.length))}
              </p>
              {(query || cat !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('')
                    setCat('all')
                  }}
                  className="focus-ring text-[12.5px] font-medium text-wine hover:underline"
                >
                  {t.catalog.clear}
                </button>
              )}
            </div>

            {courses.length === 0 ? (
              <div className="py-16 text-center">
                <h3 className="font-display text-[22px]">{t.catalog.emptyTitle}</h3>
                <p className="mx-auto mt-2 max-w-[44ch] text-[14px] text-mute">{t.catalog.emptyBody}</p>
              </div>
            ) : (
              <ul className="rule-list">
                {courses.map((c, i) => (
                  <li key={i} className="group">
                    <a
                      href="#courses"
                      className="grid grid-cols-[1fr_auto] items-center gap-4 py-5 transition sm:grid-cols-[minmax(0,1fr)_120px_120px_130px_auto]"
                    >
                      <div className="min-w-0">
                        <span className="font-display text-[19px] leading-tight tracking-[-0.01em] transition group-hover:text-wine">
                          {c.title}
                        </span>
                        <p className="mt-1 text-[12.5px] text-mute">
                          {c.instructor} · <span className="tabular">{c.meta}</span>
                        </p>
                      </div>
                      <span className="hidden text-[12.5px] uppercase tracking-[0.1em] text-wine sm:block">{c.level}</span>
                      <span className="hidden text-[13px] text-mute tabular sm:block">{c.price}</span>
                      <span className="hidden text-[12.5px] text-mute sm:block">
                        {t.catalog.topics[c.cat as TopicKey]}
                      </span>
                      <span className="flex items-center gap-1.5 text-[13px] font-medium text-wine">
                        <span className="hidden sm:inline">{t.catalog.view}</span>
                        <ArrowRight size={15} className="rtl:rotate-180" />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="border-b border-line bg-paper2">
          <div className="mx-auto max-w-[1180px] px-5 py-16 sm:px-8 sm:py-20">
            <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
              <div>
                <p className="eyebrow">{t.how.label}</p>
                <h2 className="h-section mt-4">{t.how.title}</h2>
              </div>
              <p className="max-w-[52ch] text-[15px] leading-[1.7] text-mute lg:pb-2">{t.how.sub}</p>
            </div>
            <div className="mt-12 grid gap-10 sm:grid-cols-3 sm:gap-8">
              {t.how.steps.map((s, i) => (
                <Reveal key={s.n} delay={i * 80}>
                  <div className="border-t border-wine/25 pt-5">
                    <div className="flex items-center gap-3">
                      <span className="num text-[26px] leading-none text-ochre">{s.n}</span>
                      <h3 className="font-display text-[19px] tracking-[-0.01em]">{s.t}</h3>
                    </div>
                    <p className="mt-3 text-[13.5px] leading-[1.7] text-mute">{s.d}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Instructor */}
        <section className="border-b border-line">
          <div className="mx-auto grid max-w-[1180px] items-center gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
            <Reveal>
              <div className="relative">
                <img
                  src="/photos/instructor.jpg"
                  alt={t.instructor.name}
                  className="aspect-[4/5] w-full rounded-[8px] border border-line object-cover"
                  loading="lazy"
                />
                <div className="absolute -bottom-4 start-4 rounded-[6px] bg-paper2 px-4 py-2.5 shadow-sm ring-1 ring-line">
                  <p className="font-display text-[15px] leading-none">{t.instructor.name}</p>
                  <p className="mt-1 text-[11px] text-mute">{t.instructor.role.split('·')[0]}</p>
                </div>
              </div>
            </Reveal>
            <div>
              <p className="eyebrow">{t.instructor.label}</p>
              <h2 className="h-section mt-4 max-w-[20ch]">{t.instructor.title}</h2>
              <blockquote className="serif-quote mt-6 max-w-[38ch] border-s-2 border-ochre ps-5 text-ink/90">
                “{t.instructor.quote}”
              </blockquote>
              <p className="mt-5 max-w-[52ch] text-[14px] leading-[1.7] text-mute">{t.instructor.bio}</p>
              <dl className="mt-8 grid max-w-md grid-cols-3 gap-4 border-t border-line pt-5">
                {[
                  [t.instructor.s1v, t.instructor.s1l],
                  [t.instructor.s2v, t.instructor.s2l],
                  [t.instructor.s3v, t.instructor.s3l],
                ].map(([v, l], i) => (
                  <div key={i}>
                    <dt className="font-display text-[22px] leading-none tabular">{v}</dt>
                    <dd className="mt-1.5 text-[11.5px] leading-tight text-mute">{l}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="border-b border-line bg-paper2">
          <div className="mx-auto max-w-[1180px] px-5 py-16 sm:px-8 sm:py-20">
            <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
              <div>
                <p className="eyebrow">{t.pricing.label}</p>
                <h2 className="h-section mt-4">{t.pricing.title}</h2>
              </div>
              <p className="max-w-[52ch] text-[15px] leading-[1.7] text-mute lg:pb-2">{t.pricing.sub}</p>
            </div>
            <div className="mt-12 grid gap-5 lg:grid-cols-3">
              {t.pricing.tiers.map((tier, i) => {
                const featured = Boolean(tier.badge)
                return (
                  <Reveal key={tier.name} delay={i * 70}>
                    <div
                      className={`flex h-full flex-col rounded-[8px] border p-6 ${
                        featured ? 'border-wine bg-wine text-paper shadow-[0_24px_60px_-40px_rgba(122,36,54,.9)]' : 'border-line bg-paper'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <h3 className={`text-[13px] font-semibold uppercase tracking-[0.14em] ${featured ? 'text-ochre' : 'text-wine'}`}>
                          {tier.name}
                        </h3>
                        {featured && (
                          <span className="flex items-center gap-1 rounded-full bg-ochre px-2 py-0.5 text-[10.5px] font-semibold text-wine2">
                            <Star size={10} weight="fill" />
                            {tier.badge}
                          </span>
                        )}
                      </div>
                      <p className="mt-5 font-display text-[34px] leading-none tracking-[-0.02em] tabular">{tier.price}</p>
                      <p className={`mt-1.5 text-[12.5px] ${featured ? 'text-paper/70' : 'text-mute'}`}>{tier.per}</p>
                      <p className={`mt-4 border-t pt-4 text-[13.5px] ${featured ? 'border-paper/20 text-paper/85' : 'border-line text-mute'}`}>
                        {tier.desc}
                      </p>
                      <ul className="mt-4 flex-1 space-y-2.5">
                        {tier.features.map((f) => (
                          <li key={f} className="flex items-start gap-2 text-[13.5px] leading-snug">
                            <Check
                              size={14}
                              weight="bold"
                              className={`mt-0.5 shrink-0 ${featured ? 'text-ochre' : 'text-wine'}`}
                            />
                            <span className={featured ? 'text-paper/90' : 'text-ink/85'}>{f}</span>
                          </li>
                        ))}
                      </ul>
                      <a
                        href="#cta"
                        className={`focus-ring mt-6 inline-flex h-11 items-center justify-center rounded-full text-[13.5px] font-medium transition ${
                          featured ? 'bg-ochre text-wine2 hover:bg-ochre/90' : 'border border-wine/25 text-wine hover:bg-wine hover:text-paper'
                        }`}
                      >
                        {t.pricing.cta}
                      </a>
                    </div>
                  </Reveal>
                )
              })}
            </div>
            <p className="mt-6 max-w-[70ch] text-[12px] text-mute">{t.pricing.note}</p>
          </div>
        </section>

        {/* Proof */}
        <section className="border-b border-line">
          <div className="mx-auto max-w-[1180px] px-5 py-16 sm:px-8 sm:py-20">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow">{t.proof.label}</p>
                <h2 className="h-section mt-4">{t.proof.title}</h2>
              </div>
              <p className="text-[11.5px] uppercase tracking-[0.12em] text-mute">{t.proof.note}</p>
            </div>
            <div className="mt-10 grid gap-8 sm:grid-cols-2">
              {t.proof.items.map((item, i) => (
                <Reveal key={item.name} delay={i * 80}>
                  <figure className="flex h-full gap-4 border-t border-line pt-6">
                    <img
                      src={i === 0 ? '/photos/learner-1.jpg' : '/photos/learner-2.jpg'}
                      alt={item.name}
                      className="h-14 w-14 shrink-0 rounded-full object-cover ring-1 ring-line"
                      loading="lazy"
                    />
                    <div>
                      <blockquote className="text-[15.5px] leading-[1.65] text-ink/90">“{item.text}”</blockquote>
                      <figcaption className="mt-3 text-[12.5px] text-mute">
                        <span className="font-medium text-ink">{item.name}</span> · {item.role}
                      </figcaption>
                    </div>
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="border-b border-line bg-paper2">
          <div className="mx-auto grid max-w-[1180px] gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[0.72fr_1.28fr] lg:gap-16">
            <div className="lg:sticky lg:top-24 lg:self-start">
              <p className="eyebrow">{t.faq.label}</p>
              <h2 className="h-section mt-4">{t.faq.title}</h2>
              <p className="mt-4 max-w-[34ch] text-[14px] leading-[1.7] text-mute">{t.faq.sub}</p>
            </div>
            <div className="rule-list">
              {t.faq.items.map((item, i) => {
                const open = openFaq === i
                return (
                  <div key={item.q} className="py-1">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? null : i)}
                      aria-expanded={open}
                      className="focus-ring flex w-full items-start justify-between gap-6 py-4 text-start"
                    >
                      <span className="flex gap-3">
                        <span className="num mt-0.5 text-[12px] text-ochre">{String(i + 1).padStart(2, '0')}</span>
                        <span className="text-[15px] font-medium leading-snug">{item.q}</span>
                      </span>
                      <CaretDown
                        size={15}
                        className={`mt-1 shrink-0 text-wine transition-transform ${open ? 'rotate-180' : ''}`}
                      />
                    </button>
                    <div className={`grid transition-all duration-300 ${open ? 'grid-rows-[1fr] pb-4' : 'grid-rows-[0fr]'}`}>
                      <div className="overflow-hidden">
                        <p className="ps-8 text-[13.5px] leading-[1.7] text-mute">{item.a}</p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section id="cta" className="bg-wine">
          <div className="mx-auto max-w-[1180px] px-5 py-16 sm:px-8 sm:py-20">
            <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
              <div>
                <p className="eyebrow text-ochre">{t.brand}</p>
                <h2 className="display mt-4 text-paper">{t.cta.title}</h2>
                <p className="mt-5 max-w-[46ch] text-[15px] leading-[1.7] text-paper/75">{t.cta.sub}</p>
              </div>
              <div className="rounded-[8px] bg-paper p-6 sm:p-7">
                {formState === 'sent' ? (
                  <div className="flex items-start gap-3">
                    <CheckCircle size={20} weight="fill" className="mt-0.5 shrink-0 text-wine" />
                    <p className="text-[14.5px] leading-relaxed text-ink">{t.cta.success}</p>
                  </div>
                ) : (
                  <form onSubmit={submit} noValidate>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-wine" htmlFor="cta-email">
                      {lang === 'en' ? 'Email address' : 'البريد الإلكتروني'}
                    </label>
                    <input
                      id="cta-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value)
                        if (formState === 'error') setFormState('idle')
                      }}
                      placeholder={t.cta.placeholder}
                      className="focus-ring mt-2 h-12 w-full rounded-[6px] border border-line bg-paper2 px-4 text-[14px] placeholder:text-mute/70"
                      aria-invalid={formState === 'error'}
                    />
                    {formState === 'error' && <p className="mt-2 text-[12px] text-wine">{formError}</p>}
                    <button
                      type="submit"
                      className="focus-ring mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-[6px] bg-wine text-[14px] font-medium text-paper transition hover:bg-wine2"
                    >
                      {t.cta.submit}
                      <ArrowRight size={15} className="rtl:rotate-180" />
                    </button>
                    <p className="mt-3 text-[11.5px] leading-relaxed text-mute">{t.cta.note}</p>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-ink text-paper">
          <div className="mx-auto max-w-[1180px] px-5 py-14 sm:px-8">
            <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
              <div>
                <Logo tone="light" />
                <p className="mt-4 max-w-[34ch] text-[13px] leading-[1.7] text-paper/60">{t.footer.about}</p>
              </div>
              {[
                { head: t.footer.product, links: [t.footer.courses, t.footer.paths, t.footer.pricing, t.footer.instructors] },
                { head: t.footer.company, links: [t.footer.aboutLink, t.footer.careers, t.footer.contact] },
                { head: t.footer.legal, links: [t.footer.privacy, t.footer.terms, t.footer.cookies] },
              ].map((col) => (
                <div key={col.head}>
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ochre">{col.head}</h3>
                  <ul className="mt-4 space-y-2.5">
                    {col.links.map((link) => {
                      const legalKey: Legal =
                        link === t.footer.privacy ? 'privacy' : link === t.footer.terms ? 'terms' : link === t.footer.cookies ? 'cookies' : null
                      return (
                        <li key={link}>
                          {legalKey ? (
                            <button
                              type="button"
                              onClick={() => setLegal(legalKey)}
                              className="focus-ring text-[13px] text-paper/65 transition hover:text-paper"
                            >
                              {link}
                            </button>
                          ) : (
                            <a href="#courses" className="text-[13px] text-paper/65 transition hover:text-paper">
                              {link}
                            </a>
                          )}
                        </li>
                      )
                    })}
                  </ul>
                </div>
              ))}
            </div>
            <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-paper/15 pt-6">
              <p className="text-[12px] text-paper/50">
                © 2026 {t.brand}. {t.footer.rights}
              </p>
              <a href="#top" className="focus-ring flex items-center gap-1.5 text-[12px] text-paper/60 transition hover:text-paper">
                {t.footer.top}
                <ArrowUp size={13} />
              </a>
            </div>
          </div>
        </footer>
      </main>

      {cookie === null && (
        <div className="fixed inset-x-3 bottom-3 z-40 sm:inset-x-auto sm:end-6 sm:bottom-6 sm:max-w-sm">
          <div className="paper-card rounded-[8px] p-4">
            <p className="text-[12.5px] leading-relaxed text-ink/80">{t.cookie.text}</p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => chooseCookie('accepted')}
                className="focus-ring h-9 flex-1 rounded-full bg-wine text-[12.5px] font-medium text-paper"
              >
                {t.cookie.accept}
              </button>
              <button
                type="button"
                onClick={() => chooseCookie('declined')}
                className="focus-ring h-9 flex-1 rounded-full border border-line text-[12.5px] font-medium text-mute"
              >
                {t.cookie.decline}
              </button>
            </div>
          </div>
        </div>
      )}

      {legal && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/45 p-0 sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          onClick={() => setLegal(null)}
        >
          <div
            className="max-h-[82vh] w-full max-w-lg overflow-y-auto rounded-t-[10px] bg-paper p-6 sm:rounded-[10px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h2 className="font-display text-[24px] tracking-[-0.02em]">
                {legal === 'privacy' ? t.legal.privacyTitle : legal === 'terms' ? t.legal.termsTitle : t.legal.cookiesTitle}
              </h2>
              <button
                type="button"
                onClick={() => setLegal(null)}
                aria-label={t.legal.close}
                className="focus-ring grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line text-mute"
              >
                <X size={15} />
              </button>
            </div>
            <p className="mt-4 text-[13.5px] leading-[1.75] text-mute">
              {legal === 'privacy' ? t.legal.privacyBody : legal === 'terms' ? t.legal.termsBody : t.legal.cookiesBody}
            </p>
            <button
              type="button"
              onClick={() => setLegal(null)}
              className="focus-ring mt-6 h-10 w-full rounded-full bg-wine text-[13px] font-medium text-paper"
            >
              {t.legal.close}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
