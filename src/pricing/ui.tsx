// PRICING-PAGE (removable): part of the self-contained Pricing feature, see README-REMOVE.md
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Braces, CircleHelp, Network, RefreshCw, Ticket } from 'lucide-react'
import { Reveal } from '../components/ui/Reveal'
import { MARKS } from './logos'

export const usd = (n: number) => `$${n.toLocaleString('en-US')}`

export function Billing({ type, className = '' }: { type: 'monthly' | 'one-time'; className?: string }) {
  const m = type === 'monthly'
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 font-display text-[11px] font-bold uppercase tracking-[0.12em] ${m ? 'border-cyan-300/40 bg-cyan-400/10 text-cyan-200' : 'border-amber-300/40 bg-amber-400/10 text-amber-200'} ${className}`}>
      {m ? <RefreshCw size={12} aria-hidden /> : <Ticket size={12} aria-hidden />}{m ? 'Monthly subscription' : 'One-time'}
    </span>
  )
}
export const FreeBadge = ({ children = 'Free' }: { children?: ReactNode }) => (
  <span className="inline-flex items-center rounded-full border border-emerald-300/40 bg-emerald-400/10 px-2.5 py-1 font-display text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-200">{children}</span>
)

/** Brand mark on a neutral light plate, never cropped: the box is `h` tall and as wide as the mark's own aspect ratio allows (capped, contain). */
export function Mark({ k, name, h = 30, maxW = 96, className = '' }: { k: string; name: string; h?: number; maxW?: number; className?: string }) {
  const m = MARKS[k]
  if (!m && (k === 'rest' || k === 'odata')) { const I = k === 'rest' ? Braces : Network; return <span aria-hidden className={`grid place-items-center rounded-lg text-slate-700 ${className}`} style={{ height: h, width: h }}><I size={Math.round(h * 0.8)} strokeWidth={2.2} /></span> }
  if (!m) {
    const ini = name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase()
    return <span aria-hidden className={`grid place-items-center rounded-lg bg-slate-200 font-display text-[13px] font-extrabold text-slate-600 ${className}`} style={{ height: h, width: h }}>{ini}</span>
  }
  const w = Math.min(maxW, Math.round(h * m.ar))
  return <img src={m.src} alt={m.alt} loading="lazy" decoding="async" width={w} height={Math.round(w / m.ar)} draggable={false} className={`object-contain ${className}`} style={{ height: 'auto', maxHeight: h, width: w, maxWidth: '100%' }} />
}

export function Plate({ k, name, label = true, tone = 'light', tip }: { k: string; name: string; label?: boolean; tone?: 'light' | 'dark'; tip?: ReactNode }) {
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-2xl border border-white/10 bg-white/[.04] p-2.5 pe-3.5 transition-colors hover:border-sky-300/40 hover:bg-white/[.07]">
      <span className="plate grid h-12 w-[76px] shrink-0 place-items-center px-2"><Mark k={k} name={name} h={28} maxW={60} /></span>
      {label && <span className={`min-w-0 font-display text-sm font-bold leading-tight ${tone === 'dark' ? 'text-slate-900' : 'text-white'}`}>{name}{tip && <>{' '}{tip}</>}</span>}
    </div>
  )
}

/** Small (?) help button with a body-level tooltip (never clipped by overflow/transform parents). Hover on mouse, tap/click on touch, Enter/Space on keyboard; Esc or an outside press closes it. */
export function HelpTip({ label, children }: { label: string; children: ReactNode }) {
  const id = useId()
  const btn = useRef<HTMLButtonElement>(null), tip = useRef<HTMLDivElement>(null)
  const timer = useRef<number | undefined>(undefined), pinned = useRef(false), kind = useRef('mouse')
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState<{ left: number; top: number; arrow: number; above: boolean } | null>(null)
  const calm = !!useReducedMotion()
  const close = useCallback(() => { window.clearTimeout(timer.current); pinned.current = false; setOpen(false) }, [])
  const place = useCallback(() => {
    const b = btn.current, t = tip.current; if (!b || !t) return
    const r = b.getBoundingClientRect(), w = t.offsetWidth, h = t.offsetHeight, vw = document.documentElement.clientWidth, cx = r.left + r.width / 2
    const left = Math.max(12, Math.min(cx - w / 2, vw - w - 12))
    const above = r.top - h - 12 >= 8 || window.innerHeight - r.bottom - h - 12 < 8
    setPos({ left, top: above ? r.top - h - 10 : r.bottom + 10, arrow: Math.max(14, Math.min(cx - left, w - 14)), above })
  }, [])
  useLayoutEffect(() => { if (open) place() }, [open, place])
  useEffect(() => {
    if (!open) { setPos(null); return }
    const down = (e: PointerEvent) => { const n = e.target as Node; if (!btn.current?.contains(n) && !tip.current?.contains(n)) close() }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { close(); btn.current?.focus() } }
    window.addEventListener('scroll', place, true); window.addEventListener('resize', place)
    document.addEventListener('pointerdown', down); document.addEventListener('keydown', key)
    return () => { window.removeEventListener('scroll', place, true); window.removeEventListener('resize', place); document.removeEventListener('pointerdown', down); document.removeEventListener('keydown', key) }
  }, [open, place, close])
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const hold = () => window.clearTimeout(timer.current)
  const leave = (e: React.PointerEvent) => { if (e.pointerType !== 'mouse' || pinned.current) return; window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setOpen(false), 160) }
  const enter = (e: React.PointerEvent) => { if (e.pointerType !== 'mouse') return; hold(); setOpen(true) }
  return (
    <>
      <button ref={btn} type="button" aria-label={label} aria-expanded={open} aria-describedby={open ? id : undefined}
        onPointerDown={(e) => { kind.current = e.pointerType }} onPointerEnter={enter} onPointerLeave={leave}
        onClick={(e) => { e.stopPropagation(); if (kind.current === 'mouse' && e.detail > 0) { pinned.current = true; setOpen(true) } else { pinned.current = false; setOpen((o) => !o) }; kind.current = 'mouse' }}
        className="relative -my-1 ms-0.5 inline-grid h-6 w-6 shrink-0 translate-y-px place-items-center rounded-full align-middle text-slate-400 transition-colors before:absolute before:-inset-2.5 before:content-[''] hover:text-sky-300 focus:outline-none focus-visible:text-sky-300 focus-visible:ring-2 focus-visible:ring-sky-300 aria-expanded:text-sky-300">
        <CircleHelp size={17} strokeWidth={2} aria-hidden />
      </button>
      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {open && (
            <motion.div key="tip" ref={tip} id={id} role="tooltip" onPointerEnter={hold} onPointerLeave={leave}
              initial={calm ? { opacity: 0 } : { opacity: 0, y: pos?.above === false ? -6 : 6, scale: 0.97 }} animate={{ opacity: pos ? 1 : 0, y: 0, scale: 1 }} exit={calm ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.98 }} transition={{ duration: 0.16, ease: 'easeOut' }}
              style={{ position: 'fixed', left: pos?.left ?? 0, top: pos?.top ?? 0, width: 'min(288px, calc(100vw - 24px))', visibility: pos ? 'visible' : 'hidden', transformOrigin: pos?.above === false ? 'top' : 'bottom' }}
              className="z-[80] rounded-xl border border-sky-300/25 bg-[#0b1733]/[.97] px-4 py-3 text-start font-sans text-[13px] font-medium leading-relaxed text-slate-200 shadow-[0_18px_44px_-12px_rgba(2,8,28,.95)] backdrop-blur">
              <span aria-hidden className={`absolute h-2.5 w-2.5 rotate-45 border-sky-300/25 bg-[#0b1733] ${pos?.above === false ? '-top-[6px] border-l border-t' : '-bottom-[6px] border-b border-r'}`} style={{ left: (pos?.arrow ?? 20) - 5 }} />
              {children}
            </motion.div>
          )}
        </AnimatePresence>, document.body)}
    </>
  )
}

/** Pointer tilt (mouse only, off for reduced motion). */
export function Tilt({ children, className = '', max = 7 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const calm = !!useReducedMotion()
  const move = (e: React.PointerEvent) => {
    if (calm || e.pointerType !== 'mouse' || !ref.current) return
    const r = ref.current.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5
    ref.current.style.transform = `perspective(900px) rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg) translateZ(0)`
  }
  const leave = () => { if (ref.current) ref.current.style.transform = '' }
  return <div ref={ref} onPointerMove={move} onPointerLeave={leave} className={`tilt ${className}`}>{children}</div>
}

export function SectionHead({ eyebrow, title, text, align = 'center' }: { eyebrow: string; title: ReactNode; text?: ReactNode; align?: 'center' | 'left' }) {
  return (
    <Reveal className={`mx-auto max-w-3xl ${align === 'center' ? 'text-center' : ''}`}>
      <p className="font-display text-xs font-bold uppercase tracking-[0.22em] text-sky-300">{eyebrow}</p>
      <h2 className="mt-3 font-display text-3xl font-extrabold leading-tight tracking-tight text-white [text-wrap:balance] sm:text-4xl lg:text-[2.6rem]">{title}</h2>
      {text && <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">{text}</p>}
    </Reveal>
  )
}

export function Section({ id, children, className = '', tone = 'a' }: { id: string; children: ReactNode; className?: string; tone?: 'a' | 'b' }) {
  // className "fit" = a section that fills one screen on laptop/desktop (see pricing.css); every other section scrolls normally
  return (
    <section id={id} aria-labelledby={`${id}-h`} className={`relative scroll-mt-24 px-4 py-20 sm:px-6 sm:py-24 ${tone === 'b' ? 'bg-[#050d24]' : ''} ${className}`}>
      <div className="mx-auto max-w-[1200px]">{children}</div>
    </section>
  )
}
export { motion }
