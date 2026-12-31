import { useEffect, useRef } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

gsap.registerPlugin(ScrollTrigger)

type Props = {
  title: string
  as?: "h1" | "h2"
}

export const SectionTitle = ({ title, as: Tag = "h2" }: Props) => {
  const ref = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(el, { opacity: 1 })
      return
    }

    gsap.fromTo(
      el,
      { y: 20, opacity: 0, filter: "blur(4px)" },
      {
        y: 0,
        opacity: 1,
        filter: "blur(0px)",
        duration: 0.8,
        ease: "power3.out",
        clearProps: "transform,filter",
        scrollTrigger: { trigger: el, start: "top 90%" },
      },
    )
  }, [])

  return (
    <Tag ref={ref} className="section-title" style={{ opacity: 0 }}>
      {title}
    </Tag>
  )
}
