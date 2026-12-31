import gsap from "gsap"

/**
 * 髪のひと房ずつにばねを付け、頭の動きに遅れてついてくるようにする。
 * ポインターが触れると、その房が押しのけられて戻る。
 * GSAP が使う transform とぶつからないよう、CSS の translate に書き込む。
 */
type Puff = { el: SVGGraphicsElement; cx: number; cy: number; x: number; y: number; vx: number; vy: number; k: number }

const MAX = 9
const REACH = 34

export const setupHair = (
  svg: SVGSVGElement,
  { head, body, pivot, isVisible }: { head: Element; body: Element; pivot: [number, number]; isVisible: () => boolean },
  signal: AbortSignal,
) => {
  const puffs: Puff[] = [...svg.querySelectorAll<SVGGraphicsElement>("[data-puff]")].map((el, i) => {
    const box = el.getBBox()
    return {
      el,
      cx: box.x + box.width / 2,
      cy: box.y + box.height / 2,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      // 房ごとに固さを変えて、揺れがそろわないようにする
      k: 150 + ((i * 47) % 90),
    }
  })

  let lastRotation = Number(gsap.getProperty(head, "rotation"))
  let lastY = Number(gsap.getProperty(body, "y"))
  let pointer: { x: number; y: number } | null = null

  const clamp = gsap.utils.clamp(-MAX, MAX)

  const tick = (_time: number, delta: number) => {
    if (!isVisible()) return
    const dt = Math.min(delta / 1000, 1 / 30)
    const rotation = Number(gsap.getProperty(head, "rotation"))
    const y = Number(gsap.getProperty(body, "y"))
    const turn = ((rotation - lastRotation) * Math.PI) / 180
    const rise = y - lastY
    lastRotation = rotation
    lastY = y

    const ctm = pointer && (head as SVGGraphicsElement).getScreenCTM()
    const local = ctm && pointer ? new DOMPoint(pointer.x, pointer.y).matrixTransform(ctm.inverse()) : null

    for (const p of puffs) {
      // 頭が動いた分だけ、その場に取り残される
      p.x += (p.cy - pivot[1]) * turn * 0.55
      p.y -= (p.cx - pivot[0]) * turn * 0.55 + rise * 0.3

      let fx = -p.k * p.x - 11 * p.vx
      let fy = -p.k * p.y - 11 * p.vy
      if (local) {
        const dx = p.cx - local.x
        const dy = p.cy - local.y
        const d = Math.hypot(dx, dy) || 1
        if (d < REACH) {
          const push = (1 - d / REACH) * 2600
          fx += (dx / d) * push
          fy += (dy / d) * push
        }
      }
      p.vx += fx * dt
      p.vy += fy * dt
      p.x = clamp(p.x + p.vx * dt)
      p.y = clamp(p.y + p.vy * dt)
      const still = Math.abs(p.x) + Math.abs(p.y) + Math.abs(p.vx) + Math.abs(p.vy) < 0.05
      const next = still ? "" : `${p.x.toFixed(2)}px ${p.y.toFixed(2)}px`
      if (p.el.style.translate !== next) p.el.style.translate = next
    }
  }

  gsap.ticker.add(tick)
  window.addEventListener("pointermove", (e) => { pointer = { x: e.clientX, y: e.clientY } }, { signal, passive: true })
  // 指を離したら押すのをやめる
  window.addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") pointer = null }, { signal, passive: true })
  window.addEventListener("pointercancel", () => { pointer = null }, { signal, passive: true })
  signal.addEventListener("abort", () => gsap.ticker.remove(tick))
}
