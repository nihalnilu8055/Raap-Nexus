/**
 * The ™ mark. RaapNexus is an unregistered trademark, so this is always ™ and never ®. It is purely typographic (superscript, inherits the colour of the
 * wordmark next to it) and aria-hidden, so the brand name is read once and unchanged by assistive technology.
 */
export default function Tm({ className = '' }: { className?: string }) {
  return <sup aria-hidden="true" className={`ms-[.05em] align-baseline text-[.8em] font-semibold normal-case leading-[0] tracking-normal opacity-90 ${className}`}>™</sup>
}
