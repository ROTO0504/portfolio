import gsap from "gsap"

/** フッターの髪のふち。画面に入ると順にふくらみ、ポインターが近づいた房がぴょこっと持ち上がる */
export const setupCurls = (signal: AbortSignal) => {
  const svg = document.querySelector<SVGSVGElement>("[data-curls]")
  if (!svg || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
  const circles = [...svg.querySelectorAll("circle")]
  const lifted = new Set<SVGCircleElement>()
  let ready = false

  gsap.set(circles, { y: 130 })
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      gsap.to(circles, {
        y: 0,
        duration: 1.1,
        ease: "elastic.out(1, 0.6)",
        stagger: { each: 0.05, from: "center" },
        onComplete: () => { ready = true },
      })
    },
    // 画面の下からの距離で決めると、スクロールできない短いページで始まらない。髪そのものが見えたかで決める。
    // スマホでは左右が画面からはみ出し、全部見えても 3〜4 割なので、小さい値にする
    { threshold: 0.1 },
  )
  observer.observe(svg)

  window.addEventListener(
    "pointermove",
    (e) => {
      if (!ready || e.pointerType !== "mouse") return
      const rect = svg.getBoundingClientRect()
      const near = e.clientY > rect.top - 60 && e.clientY < rect.bottom + 40
      const x = ((e.clientX - rect.left) / rect.width) * 1500
      for (const c of circles) {
        const hit = near && Math.abs(c.cx.baseVal.value - x) < 95
        if (hit === lifted.has(c)) continue
        if (hit) lifted.add(c)
        else lifted.delete(c)
        gsap.to(c, { y: hit ? -22 : 0, duration: hit ? 0.35 : 0.9, ease: hit ? "back.out(3)" : "elastic.out(1, 0.4)", overwrite: true })
      }
    },
    { signal, passive: true },
  )
  signal.addEventListener("abort", () => {
    observer.disconnect()
    gsap.killTweensOf(circles)
  })
}
