/* Trust & Recognition — homepage section: ISO/IEC 27001:2022 certification (animated 3D shield) + RaapNexus listings on software platforms. */
import { lazy, Suspense, useRef, useState, type ReactNode } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowUpRight, ShieldCheck } from 'lucide-react'
import { EASE } from '../lib/motion'
import { useNearView } from '../components/ui/useNearView'
import { Boundary, isMobile, webglSupported } from '../lib/webgl'

const SecurityCore = lazy(() => import('../three/trust/SecurityCoreScene'))

/* ───────────────────────── content (nothing invented) ───────────────────────── */

type Platform = { id: string; name: string; url: string; logo?: string; brand?: string; img?: string; imgOnly?: boolean }
const BASE = import.meta.env.BASE_URL
/** Listing URLs supplied by RaapNexus. Official vector marks (simple-icons) exist for G2 and Product Hunt only; the other three use a plain name treatment, not an imitation logo. */
const PLATFORMS: Platform[] = [
  { id: 'g2', name: 'G2', url: 'https://www.g2.com/products/raapnexus/reviews', logo: `${BASE}assets/platforms/g2.svg`, brand: '#FF492C' },
  { id: 'capterra', name: 'Capterra', url: 'https://www.capterra.com/p/10292467/RaapNexus/', img: `${BASE}assets/platforms/capterra.png` },
  { id: 'software-advice', name: 'Software Advice', url: 'https://www.softwareadvice.com/product/799786-RaapNexus/', img: `${BASE}assets/platforms/softwareadvice.png`, imgOnly: true },
  { id: 'getapp', name: 'GetApp', url: 'https://www.getapp.com/all-software/a/raapnexus/', img: `${BASE}assets/platforms/getapp.png` },
  { id: 'product-hunt', name: 'Product Hunt', url: 'https://www.producthunt.com/products/raapnexus', logo: `${BASE}assets/platforms/producthunt.svg`, brand: '#DA552F' },
]

const CSS = `
@keyframes tr-drift{0%,100%{transform:translate3d(-6%,-3%,0) rotate(0deg)}50%{transform:translate3d(6%,4%,0) rotate(12deg)}}
@keyframes tr-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
@keyframes tr-spin{to{transform:rotate(360deg)}}
@keyframes tr-pulse{0%,100%{opacity:.35}50%{opacity:1}}
@keyframes tr-ping{0%{transform:scale(.62);opacity:.55}100%{transform:scale(1.02);opacity:0}}
@keyframes tr-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@keyframes tr-shine{0%{transform:translateX(-130%) skewX(-18deg)}100%{transform:translateX(330%) skewX(-18deg)}}
@keyframes tr-flow{to{stroke-dashoffset:-28}}
@keyframes tr-hub{0%{transform:scale(.9);opacity:.6}100%{transform:scale(1.7);opacity:0}}
@keyframes tr-aurora{0%,100%{transform:translate3d(-8%,0,0) scale(1)}50%{transform:translate3d(8%,-6%,0) scale(1.15)}}
.tr-aurora{animation:tr-aurora 16s ease-in-out infinite}
.tr-tile{--x:50%;--y:0%}
@keyframes tr-breathe{0%,100%{opacity:.5}50%{opacity:.85}}
.tr-drift{animation:tr-drift 22s ease-in-out infinite}
.tr-float{animation:tr-float 7s ease-in-out infinite}
.tr-spin{animation:tr-spin 48s linear infinite}
.tr-spin-r{animation:tr-spin 70s linear infinite reverse}
.tr-pulse{animation:tr-pulse 3.2s ease-in-out infinite}
.tr-radar{animation:tr-spin 7s linear infinite}
.tr-ping{animation:tr-ping 4.8s cubic-bezier(.22,1,.36,1) infinite}
.tr-bob{animation:tr-bob 5s ease-in-out infinite}
.tr-chip:hover .tr-shineb,.tr-chip:focus-visible .tr-shineb{animation:tr-shine .9s ease-out}
.tr-flow{animation:tr-flow 1.6s linear infinite}
.tr-hub{animation:tr-hub 2.8s ease-out infinite}
.tr-breathe{animation:tr-breathe 5s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.tr-drift,.tr-float,.tr-spin,.tr-spin-r,.tr-pulse,.tr-radar,.tr-ping,.tr-breathe,.tr-bob,.tr-shineb,.tr-flow,.tr-hub,.tr-aurora{animation:none!important}}
`

/* ───────────────────────── shared pieces ───────────────────────── */

/** Masked word-by-word headline reveal. The (untransformed) wrapper is what scroll-observes, so clipped words still trigger it. */
function Words({ text, className = '', delay = 0 }: { text: string; className?: string; delay?: number }) {
  const calm = !!useReducedMotion()
  const parent = { hidden: {}, show: { transition: { delayChildren: delay, staggerChildren: 0.08 } } }
  const word = { hidden: { y: '110%', opacity: 0 }, show: { y: 0, opacity: 1, transition: { duration: 0.9, ease: EASE } } }
  return (
    <motion.span className={`inline ${className}`} variants={parent} initial={calm ? 'show' : 'hidden'} whileInView="show" viewport={{ once: true, margin: '-40px' }}>
      {text.split(' ').map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-bottom">
          <motion.span className="inline-block" variants={word}>{w}&nbsp;</motion.span>
        </span>
      ))}
    </motion.span>
  )
}

const fade = (delay = 0) => ({ initial: { opacity: 0, y: 22 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' }, transition: { duration: 0.9, ease: EASE, delay } })

const RING_TEXT = 'ISO/IEC 27001:2022  •  INFORMATION SECURITY MANAGEMENT  •  ISO/IEC 27001:2022  •  INFORMATION SECURITY MANAGEMENT  •  '

function Medallion({ calm }: { calm: boolean }) {
  return (
    <>
        {/* protective radar sweep */}
        <div className="tr-radar absolute inset-[24%] rounded-full opacity-90 [background:conic-gradient(from_0deg,transparent_0deg_286deg,rgba(125,211,252,.4)_360deg)] [mask-image:radial-gradient(circle,transparent_0,#000_30%)]" />
        {/* medallion */}
        <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full drop-shadow-[0_24px_40px_rgba(8,47,120,.55)]">
          <defs>
            <radialGradient id="trm" cx=".35" cy=".3" r=".9"><stop offset="0" stopColor="#3b6fe0" stopOpacity=".85" /><stop offset=".55" stopColor="#16286f" stopOpacity=".92" /><stop offset="1" stopColor="#0a1544" /></radialGradient>
            <linearGradient id="trm2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#bae6fd" /><stop offset="1" stopColor="#3b82f6" /></linearGradient>
          </defs>
          <circle cx="200" cy="200" r="104" fill="url(#trm)" stroke="url(#trm2)" strokeWidth="2.2" />
          <circle cx="200" cy="200" r="92" fill="none" stroke="#bae6fd" strokeOpacity=".28" strokeWidth=".9" />
          <ellipse cx="170" cy="150" rx="60" ry="26" fill="rgba(255,255,255,.09)" transform="rotate(-24 170 150)" />
          <path d="M200 148 244 165v36c0 31-19 52-44 64-25-12-44-33-44-64v-36Z" fill="rgba(125,211,252,.12)" stroke="url(#trm2)" strokeWidth="2.4" strokeLinejoin="round" />
          <motion.path d="m180 203 15 15 29-33" fill="none" stroke="#e0f2fe" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" initial={calm ? false : { pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.1, ease: EASE, delay: 0.6 }} />
        </svg>
    </>
  )
}

/** Security-inspired emblem: rotating inscription ring, protective radar sweep and a glass medallion with a shield and a drawn check. No document, no certificate details. */
function IsoEmblem({ size = 'w-[min(72vw,340px)]' }: { size?: string }) {
  const calm = !!useReducedMotion()
  const { ref, near, inView } = useNearView<HTMLDivElement>()
  const [webgl] = useState(webglSupported)
  const [mobile] = useState(isMobile)
  const use3d = webgl && near && !calm
  return (
    <div ref={ref} role="img" aria-label="ISO/IEC 27001:2022 Certified" className={`relative mx-auto aspect-square ${size}`}>
      <div aria-hidden className="tr-breathe absolute inset-[6%] rounded-full bg-[radial-gradient(circle,rgba(40,56,145,.85),rgba(14,116,190,.22)_55%,transparent_72%)] blur-2xl" />
      <div aria-hidden className="absolute inset-x-[18%] -bottom-[3%] h-[6%] rounded-[50%] bg-[radial-gradient(ellipse,rgba(56,189,248,.35),transparent_70%)] blur-md" />
      {/* expanding protection pulses */}
      {[0, 1.6, 3.2].map((d) => <span key={d} aria-hidden className="tr-ping absolute inset-[13%] rounded-full border border-sky-300/50" style={{ animationDelay: `${d}s` }} />)}
      <div className={`absolute inset-0 ${calm ? '' : 'tr-float'}`} aria-hidden>
        {/* inscription ring */}
        <div className="tr-spin absolute inset-0">
          <svg viewBox="0 0 400 400" className="h-full w-full">
            <defs><path id="tr-ring" d="M200 32a168 168 0 1 1-.01 0Z" /></defs>
            <circle cx="200" cy="200" r="190" fill="none" stroke="#5ec8ff" strokeOpacity=".3" strokeWidth="1" />
            <circle cx="200" cy="200" r="146" fill="none" stroke="#5ec8ff" strokeOpacity=".22" strokeWidth="1" />
            <text fill="#bae6fd" fillOpacity=".85" fontSize="12.5" fontWeight="700" letterSpacing="3" fontFamily="Manrope, Inter, sans-serif"><textPath href="#tr-ring" textLength="1046" lengthAdjust="spacing">{RING_TEXT}</textPath></text>
            {Array.from({ length: 60 }, (_, k) => <line key={k} x1="200" y1="6" x2="200" y2={k % 5 ? 11 : 17} stroke="#7dd3fc" strokeOpacity={k % 5 ? 0.35 : 0.7} strokeWidth="1.2" transform={`rotate(${k * 6} 200 200)`} />)}
          </svg>
        </div>
        {/* counter-rotating node ring */}
        <div className="tr-spin-r absolute inset-[16%]"><svg viewBox="0 0 400 400" className="h-full w-full"><circle cx="200" cy="200" r="190" fill="none" stroke="#3b82f6" strokeOpacity=".5" strokeWidth="1.2" strokeDasharray="3 10" /><circle cx="200" cy="10" r="5" fill="#38bdf8" /><circle cx="390" cy="200" r="3.5" fill="#7dd3fc" /><circle cx="35" cy="335" r="3.5" fill="#60a5fa" /></svg></div>
        {use3d ? (
          <div className="absolute inset-x-[2%] -bottom-[9%] top-[2%]"><Boundary fallback={<Medallion calm={calm} />}><Suspense fallback={<Medallion calm={calm} />}><SecurityCore reduced={calm} mobile={mobile} active={inView} /></Suspense></Boundary></div>
        ) : <Medallion calm={calm} />}
        {[[10, 30, 2.5], [88, 24, 3], [6, 72, 2], [92, 70, 2.5]].map(([l, t, sz], k) => <span key={k} className="tr-pulse absolute rounded-full bg-sky-300" style={{ left: `${l}%`, top: `${t}%`, width: sz * 2, height: sz * 2, animationDelay: `${k * 0.7}s` }} />)}
      </div>
    </div>
  )
}

/* ───────────────────────── platform strip ───────────────────────── */

/* ───────────────────────── bento ───────────────────────── */

const SPAN = ['lg:col-span-7', 'lg:col-span-5', 'lg:col-span-4', 'lg:col-span-4', 'lg:col-span-4']

/** Glass tile with a cursor-following spotlight; the whole tile is the link. */
function Spot({ children, className = '' }: { children: ReactNode; className?: string }) {
  const move = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`)
  }
  return <div onPointerMove={move} className={`tr-tile group relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-white/[.07] to-white/[.015] backdrop-blur-md ${className}`}>{children}</div>
}

function PlatformTile({ p, i }: { p: Platform; i: number }) {
  return (
    <motion.li
      initial={{ opacity: 0, y: 30, scale: 0.94, filter: 'blur(6px)' }} whileInView={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.8, ease: EASE, delay: 0.15 + i * 0.1 }}
      className={`min-w-0 ${SPAN[i]} ${i === 4 ? 'col-span-2 lg:col-span-4' : ''}`}
    >
      <Spot className="h-full">
        <a href={p.url} target="_blank" rel="noopener noreferrer" aria-label={`${p.name} listing (opens in a new tab)`}
          className="relative flex h-full min-h-[116px] flex-col items-center justify-center gap-3 px-3 py-6 text-center outline-none transition-transform duration-500 focus-visible:ring-2 focus-visible:ring-sky-300 active:scale-[.98] lg:min-h-[168px]">
          <span aria-hidden className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 [background:radial-gradient(220px_circle_at_var(--x)_var(--y),rgba(56,189,248,.22),transparent_70%)]" />
          <span aria-hidden className="pointer-events-none absolute inset-0 rounded-3xl opacity-0 ring-1 ring-inset ring-sky-300/60 transition-opacity duration-300 group-hover:opacity-100" />
          <span className="relative flex flex-wrap items-center justify-center gap-x-3 gap-y-1 transition-transform duration-500 group-hover:scale-110">
            {p.logo && <span aria-hidden className="h-9 w-9 shrink-0 sm:h-10 sm:w-10" style={{ background: p.brand, WebkitMask: `url(${p.logo}) center/contain no-repeat`, mask: `url(${p.logo}) center/contain no-repeat` }} />}
            {p.img && <img src={p.img} alt="" aria-hidden width={p.imgOnly ? 168 : 40} height={p.imgOnly ? 30 : 40} loading="lazy" decoding="async" className={p.imgOnly ? 'h-8 w-auto rounded-md sm:h-9' : 'h-10 w-auto shrink-0 sm:h-11'} />}
            {!p.imgOnly && <span className="font-display text-xl font-extrabold tracking-tight text-white sm:text-2xl lg:text-[22px]">{p.name}</span>}
          </span>
          <span className="relative flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 transition-colors duration-300 group-hover:text-sky-300">
            View listing <ArrowUpRight size={13} aria-hidden className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </a>
      </Spot>
    </motion.li>
  )
}

/* ───────────────────────── section ───────────────────────── */

export default function TrustRecognition() {
  const ref = useRef<HTMLElement>(null)
  const calm = !!useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const yA = useTransform(scrollYProgress, [0, 1], ['-6%', '10%'])
  return (
    <section ref={ref} id="trust" aria-labelledby="tr-h" className="relative isolate overflow-hidden bg-[#040a1c] px-4 py-14 sm:px-8 sm:py-20">
      <style>{CSS}</style>
      <motion.div aria-hidden style={calm ? undefined : { y: yA }} className="absolute -top-[10%] left-[-10%] -z-10 h-[80%] w-[75%]"><div className="tr-aurora h-full w-full bg-[radial-gradient(ellipse_at_center,rgba(40,56,145,.55),transparent_68%)]" /></motion.div>
      <div aria-hidden className="absolute -bottom-[15%] right-[-10%] -z-10 h-[65%] w-[60%]"><div className="tr-aurora h-full w-full bg-[radial-gradient(ellipse_at_center,rgba(14,165,233,.22),transparent_66%)] [animation-delay:-8s]" /></div>
      <div aria-hidden className="absolute inset-0 -z-10 opacity-[.06] [background-image:linear-gradient(#7dd3fc_1px,transparent_1px),linear-gradient(90deg,#7dd3fc_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_80%_70%_at_50%_50%,#000,transparent)]" />

      <div className="mx-auto max-w-[1120px]">
        <h2 id="tr-h" className="text-balance text-center font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
          <Words text="Certified secure." />{' '}
          <Words text="Listed where buyers look." delay={0.25} className="bg-gradient-to-r from-sky-200 via-sky-300 to-blue-500 bg-clip-text text-transparent" />
        </h2>

        <div className="mt-10 grid gap-4 lg:grid-cols-12 lg:gap-5">
          {/* ISO tile */}
          <motion.div initial={{ opacity: 0, y: 36, scale: 0.96 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 1, ease: EASE }} className="lg:col-span-5 lg:row-span-2">
            <Spot className="h-full">
              <div aria-hidden className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 [background:radial-gradient(340px_circle_at_var(--x)_var(--y),rgba(56,189,248,.14),transparent_70%)]" />
              <div aria-hidden className="pointer-events-none absolute inset-x-[12%] -top-px h-px bg-gradient-to-r from-transparent via-sky-300/80 to-transparent" />
              <div className="relative flex h-full flex-col items-center px-5 pb-8 pt-6 text-center">
                <IsoEmblem size="w-[min(72vw,300px)]" />
                <h3 className="mt-2 font-display text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl">
                  <span className="bg-gradient-to-r from-sky-200 via-sky-300 to-blue-500 bg-clip-text text-transparent">ISO/IEC 27001:2022</span> Certified
                </h3>
                <p className="mt-3 flex max-w-sm items-start gap-2.5 text-left text-base leading-relaxed text-slate-300">
                  <ShieldCheck size={20} aria-hidden className="mt-0.5 shrink-0 text-sky-300" />
                  <span>The organisation behind RaapNexus is ISO/IEC 27001:2022 certified.</span>
                </p>
              </div>
            </Spot>
          </motion.div>

          {/* platforms */}
          <div className="lg:col-span-7 lg:row-span-2 lg:flex lg:flex-col">
            <motion.p {...fade(0.1)} className="mb-3 flex items-center justify-center gap-3 text-xs font-bold uppercase tracking-[0.28em] text-sky-300 lg:justify-start">
              <span aria-hidden className="h-px w-8 bg-gradient-to-r from-transparent to-sky-300/70" />Find RaapNexus on software platforms
            </motion.p>
            <ul className="grid flex-1 grid-cols-2 gap-3 lg:grid-cols-12 lg:gap-5 lg:[grid-auto-rows:1fr]">
              {PLATFORMS.map((p, i) => <PlatformTile key={p.id} p={p} i={i} />)}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
