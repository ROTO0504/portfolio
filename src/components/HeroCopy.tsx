import { useEffect, useRef } from "react"
import gsap from "gsap"

export const HeroCopy = () => {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = ref.current
    if (!root) return
    const lines = root.querySelectorAll("[data-hero-line]")

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(lines, { opacity: 1 })
      return
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        lines,
        { y: 24, opacity: 0, filter: "blur(10px)" },
        {
          y: 0,
          opacity: 1,
          filter: "blur(0px)",
          duration: 1,
          stagger: 0.12,
          ease: "power3.out",
          clearProps: "transform,filter",
        },
      )
    }, root)

    return () => ctx.revert()
  }, [])

  return (
    <div ref={ref} className="hero-copy">
      <h1 className="hero-title" aria-label="映像で培った表現力を、Webに。">
        <span data-hero-line aria-hidden="true">映像で培った</span>
        <span data-hero-line aria-hidden="true">表現力を、</span>
        <span data-hero-line aria-hidden="true">Webに。</span>
      </h1>
      <p data-hero-line className="hero-lead">
        フロントエンドからバックエンド、インフラまで。モーショングラフィックス・映像制作の経験を活かして、Webをつくっています。
      </p>
    </div>
  )
}
