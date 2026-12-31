import gsap from "gsap"
import { setupHair } from "@/lib/hair"

/**
 * still:  ふだんは止まっていて、リンクに触れるとまばたきする（ヘッダー）
 * watch:  ポインターを目で追う。放っておくとうとうとし、つつくと反応する（トップ）
 * peek:   画面に入ると下からひょっこり出てきて、ポインターを目で追う（フッター）
 * runrun: 目を閉じて左右に揺れる（Contact）
 * look:   きょろきょろする（404）
 */
export type CharacterMotion = "still" | "watch" | "peek" | "runrun" | "look"

type Eye = "open" | "lid" | "closed"

// 放っておかれてから、うとうとし始めるまでの秒数
const IDLE_SECONDS = 9

const setup = (svg: SVGSVGElement, signal: AbortSignal) => {
  const motion = svg.dataset.character as CharacterMotion
  const body = svg.querySelector('[data-part="body"]')
  const head = svg.querySelector('[data-part="head"]')
  const eyes = svg.querySelector('[data-part="eyes"]')
  const left = svg.querySelector<SVGElement>('[data-side="left"]')
  const right = svg.querySelector<SVGElement>('[data-side="right"]')
  if (!body || !head || !eyes || !left || !right) return

  const setEyes = (l: Eye, r: Eye = l) => {
    left.dataset.eye = l
    right.dataset.eye = r
  }

  gsap.set(body, { svgOrigin: "100 195" })
  gsap.set(head, { svgOrigin: "92 160" })

  let visible = false
  // つつかれたときの反応など、ほかの動きに割り込ませたくないものが動いている間は true
  let busy = false
  let current: gsap.core.Timeline | null = null
  const timers = new Set<gsap.core.Tween>()

  const later = (seconds: number, fn: () => void) => {
    const timer = gsap.delayedCall(seconds, () => {
      timers.delete(timer)
      fn()
    })
    timers.add(timer)
    return timer
  }

  const play = (build: (tl: gsap.core.Timeline) => void) => {
    current?.kill()
    gsap.killTweensOf([body, head, eyes])
    busy = true
    setEyes("open")
    current = gsap.timeline({
      onComplete: () => {
        busy = false
        setEyes("open")
      },
    })
    build(current)
    current.to(body, { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 0.2 }, ">")
    current.to(head, { rotation: 0, duration: 0.3 }, "<")
    current.to(eyes, { x: 0, y: 0, duration: 0.3 }, "<")
  }

  const blink = () => {
    if (busy) return
    setEyes("closed")
    later(0.12, () => {
      if (!busy) setEyes("open")
    })
  }

  const blinkLoop = () => {
    later(gsap.utils.random(2.2, 5), () => {
      if (visible) blink()
      blinkLoop()
    })
  }

  const lookAt = (x: number, y: number) => {
    if (busy) return
    gsap.to(eyes, { x: x * 9, y: y * 6, duration: 0.5, ease: "power3.out", overwrite: "auto" })
    gsap.to(head, { rotation: x * 4, duration: 0.8, ease: "power3.out", overwrite: "auto" })
  }

  const wink = () =>
    play((tl) => {
      tl.to(head, { rotation: 5, duration: 0.25, ease: "back.out(3)" })
        // 右に傾く間は体を左に寄せ、髪が画面の右端で切れないようにする（ぐるぐる、うとうとも同じ）
        .to(body, { x: -5, duration: 0.25 }, 0)
        .call(() => setEyes("open", "closed"), [], 0.05)
        .to(head, { rotation: 5, duration: 0.6 })
        .call(() => setEyes("open"))
        .to(head, { rotation: -5, duration: 0.3, ease: "back.out(3)" })
        .call(() => setEyes("closed", "open"), [], ">-0.2")
        .to(head, { rotation: -5, duration: 0.5 })
    })

  const jump = () =>
    play((tl) => {
      // 高く跳ぶと、髪がヘッダーに切られ、スマホでは上の文に重なる。高さを抑え、踏み込みを深くして勢いを出す
      tl.to(body, { scaleY: 0.78, scaleX: 1.08, duration: 0.16, ease: "power2.out" })
        // うとうとから起きるときは傾いたまま横に広がるので、踏み込みながら頭を起こす
        .to(head, { rotation: 0, duration: 0.12, ease: "power2.out" }, 0)
        .to(body, { x: 0, y: -12, scaleY: 1, scaleX: 0.98, duration: 0.26, ease: "power2.out" })
        .to(head, { rotation: -5, duration: 0.26 }, "<")
        .to(eyes, { y: -5, duration: 0.2 }, "<")
        .to(body, { y: 0, scaleY: 1, scaleX: 1, duration: 0.24, ease: "power2.in" })
        .to(body, { scaleY: 0.92, scaleX: 1.03, duration: 0.08 })
        .to(body, { scaleY: 1, scaleX: 1, duration: 0.5, ease: "elastic.out(1, 0.5)" })
        .call(() => setEyes("closed"))
        .call(() => setEyes("open"), [], "+=0.12")
        .to(body, { duration: 0.3 })
    })

  const stare = () =>
    play((tl) => {
      tl.call(() => setEyes("lid"), [], 0.01)
        .to(head, { rotation: 2, duration: 0.8 })
        // 大きくしすぎると、髪がヘッダーと画面の右端に切られ、スマホでは上の文に重なる。少し左に寄せて右を空ける
        .to(body, { x: -6, scaleX: 1.07, scaleY: 1.07, duration: 0.2, ease: "back.out(2)" })
        .to(body, { duration: 1.3 })
    })

  const swirl = () =>
    play((tl) => {
      const angle = { t: 0 }
      tl.to(body, { x: -4, duration: 0.25 }, 0)
      tl.to(angle, {
        t: Math.PI * 4,
        duration: 1.8,
        ease: "sine.inOut",
        onUpdate: () => {
          gsap.set(eyes, { x: Math.sin(angle.t) * 8, y: (Math.cos(angle.t) - 1) * -4 })
          gsap.set(head, { rotation: Math.sin(angle.t) * 5 })
        },
      }, 0)
        .call(() => setEyes("lid"))
        .to(head, { duration: 0.6 })
        .call(() => setEyes("closed"))
        .to(head, { duration: 0.3 })
    })

  const doze = () =>
    play((tl) => {
      tl.call(() => setEyes("lid"), [], 0.01)
        .to(head, { rotation: 6, duration: 1.6, ease: "sine.in" })
        .to(eyes, { y: 4, duration: 1.6 }, "<")
        .to(body, { x: -7, duration: 1.6, ease: "sine.in" }, "<")
        .call(() => setEyes("closed"))
        .to(head, { rotation: 11, duration: 1.8, ease: "power1.in" })
        .to(body, { x: -15, duration: 1.8, ease: "power1.in" }, "<")
        .to(head, { rotation: 9, duration: 1.2, yoyo: true, repeat: 3, ease: "sine.inOut" })
        .call(() => setEyes("open"))
        .to(head, { rotation: -3, duration: 0.18, ease: "power3.out" })
        .to(eyes, { y: -3, duration: 0.18 }, "<")
        .to(body, { x: 0, duration: 0.5, ease: "power2.out" }, "<")
        .to(head, { duration: 0.6 })
    })

  // 髪がぽこぽこ生え、線が引かれ、最後に目が開く
  const intro = () => {
    const lines = [...svg.querySelectorAll<SVGPathElement>(".line")]
    current?.kill()
    busy = true
    setEyes("closed")
    current = gsap.timeline({
      onComplete: () => {
        busy = false
        gsap.set(lines, { clearProps: "strokeDasharray,strokeDashoffset,opacity" })
      },
    })
    for (const line of lines) {
      const length = line.getTotalLength()
      gsap.set(line, { strokeDasharray: length + 10, strokeDashoffset: length + 10, opacity: 0 })
    }
    current
      .from(svg.querySelectorAll("[data-puff]"), {
        scale: 0,
        transformOrigin: "50% 50%",
        duration: 0.6,
        ease: "back.out(2)",
        stagger: { each: 0.045, from: "random" },
      })
      .from(svg.querySelector("[data-lump]"), { opacity: 0, duration: 0.2 }, 0.3)
      .set(lines, { opacity: 1, stagger: 0.12 }, 0.35)
      .to(lines, { strokeDashoffset: 0, duration: 0.75, ease: "power2.out", stagger: 0.12 }, 0.35)
      .from(svg.querySelector("[data-ear]"), { scale: 0, transformOrigin: "50% 50%", duration: 0.4, ease: "back.out(2)" }, 0.6)
      .from(eyes, { opacity: 0, duration: 0.15 }, 0.9)
      .call(() => setEyes("open"), [], 1.35)
      .to(body, { y: -10, duration: 0.16, ease: "power2.out" }, 1.35)
      .to(body, { y: 0, duration: 0.6, ease: "bounce.out" }, 1.51)
    svg.setAttribute("data-ready", "")
  }

  // 画面の外にいる間は動かさない
  let onEnter: (() => void) | undefined
  const observer = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting
      if (visible) current?.play()
      else current?.pause()
      if (visible && onEnter) {
        onEnter()
        onEnter = undefined
      }
    },
    { threshold: motion === "peek" ? 0.35 : 0 },
  )
  observer.observe(svg)

  if (motion !== "still") {
    setupHair(svg, { head, body, pivot: [92, 160], isVisible: () => visible }, signal)
  }

  const followPointer = (onMove?: () => void) => {
    const follow = (e: PointerEvent) => {
      onMove?.()
      if (!visible || busy) return
      const rect = svg.getBoundingClientRect()
      const clamp = gsap.utils.clamp(-1, 1)
      lookAt(
        clamp((e.clientX - (rect.left + rect.width * 0.65)) / (window.innerWidth * 0.4)),
        clamp((e.clientY - (rect.top + rect.height * 0.55)) / (window.innerHeight * 0.5)),
      )
    }
    window.addEventListener("pointermove", follow, { signal, passive: true })
    window.addEventListener("pointerdown", follow, { signal, passive: true })
    // ポインターのない端末では、ときどき自分から視線を動かす
    if (window.matchMedia("(hover: none)").matches) {
      const glance = () => {
        later(gsap.utils.random(1.6, 3.4), () => {
          if (visible) lookAt(gsap.utils.random(-1, 0.8), gsap.utils.random(-0.6, 0.6))
          glance()
        })
      }
      glance()
    }
  }

  if (motion === "still") {
    svg.closest("a")?.addEventListener("pointerenter", blink, { signal })
  }

  if (motion === "watch") {
    let idle: gsap.core.Tween
    let dozing = false
    const resetIdle = () => {
      idle?.kill()
      idle = later(IDLE_SECONDS, () => {
        if (visible && !busy) {
          dozing = true
          doze()
        }
        resetIdle()
      })
    }
    const reactions = [jump, wink, stare, swirl]
    let next = 0

    followPointer(() => {
      resetIdle()
      if (dozing && busy) {
        dozing = false
        jump()
      }
    })
    svg.closest("button")?.addEventListener(
      "click",
      () => {
        dozing = false
        resetIdle()
        reactions[next++ % reactions.length]()
      },
      { signal },
    )
    blinkLoop()
    resetIdle()
    if (svg.hasAttribute("data-intro") && document.documentElement.dataset.nav !== "traverse") intro()
  }

  if (motion === "peek") {
    gsap.set(body, { y: 90 })
    onEnter = () => {
      busy = true
      current = gsap.timeline({ onComplete: () => { busy = false } })
      current
        .to(body, { y: 42, duration: 0.5, ease: "back.out(1.6)" })
        .to(eyes, { x: -8, duration: 0.3 }, "+=0.15")
        .to(eyes, { x: 6, duration: 0.3 }, "+=0.3")
        .to(body, { y: 0, duration: 0.6, ease: "back.out(1.8)" }, "+=0.25")
        .to(eyes, { x: 0, duration: 0.3 }, "<")
    }
    followPointer()
    blinkLoop()
  }

  if (motion === "runrun") {
    setEyes("closed")
    busy = true
    current = gsap.timeline({ repeat: -1 })
    current
      .fromTo(head, { rotation: 6 }, { rotation: -6, duration: 0.6, ease: "sine.inOut", yoyo: true, repeat: 7 })
      .fromTo(body, { y: 0 }, { y: -7, duration: 0.3, ease: "sine.out", yoyo: true, repeat: 15 }, 0)
      .call(() => setEyes("open"), [], 2.4)
      .call(() => setEyes("closed"), [], 3.6)
  }

  if (motion === "look") {
    busy = true
    current = gsap.timeline({ repeat: -1, repeatDelay: 0.6 })
    current
      .to(eyes, { x: -11, duration: 0.25, ease: "power3.out" })
      .to(head, { rotation: -5, duration: 0.4, ease: "power3.out" }, "<")
      .call(() => setEyes("closed"), [], "+=0.6")
      .call(() => setEyes("open"), [], "+=0.12")
      .to(eyes, { x: 9, y: -4, duration: 0.3, ease: "power3.out" })
      .to(head, { rotation: 5, duration: 0.45, ease: "power3.out" }, "<")
      .to(eyes, { x: 0, y: 0, duration: 0.3 }, "+=0.8")
      .to(head, { rotation: 0, duration: 0.4 }, "<")
      .call(() => setEyes("lid"))
      .call(() => setEyes("open"), [], "+=0.9")
  }

  signal.addEventListener("abort", () => {
    observer.disconnect()
    current?.kill()
    timers.forEach((t) => t.kill())
    gsap.killTweensOf([body, head, eyes])
  })
}

export const setupCharacters = (signal: AbortSignal) => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
  document.querySelectorAll<SVGSVGElement>("[data-character]").forEach((svg) => setup(svg, signal))
}
