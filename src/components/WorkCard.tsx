import { useEffect, useRef } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import type { Work } from "@/lib/works"
import { useCardVideo } from "@/lib/useCardVideo"
import { WEBM_AV1_TYPE } from "@/lib/video"

gsap.registerPlugin(ScrollTrigger)

type Props = {
  works: Work[]
  enableViewTransition?: boolean
  // true のときは、ブラウザの戻る・進むで来たときもカードを登場させる
  alwaysReveal?: boolean
  // true のときは、3列で小さく並べて説明文を省く
  dense?: boolean
  // true のときは、右の列を下げて互い違いに並べる
  stagger?: boolean
}

const WorkCardItem = ({
  work,
  enableViewTransition = true,
  showDescription = true,
}: {
  work: Work
  enableViewTransition?: boolean
  showDescription?: boolean
}) => {
  const { cardRef, videoRef, showVideo, hoverProps, videoProps } = useCardVideo<HTMLAnchorElement>(
    Boolean(work.backgroundMovie),
  )

  return (
    <a
      ref={cardRef}
      href={`/works/${work.slug}`}
      className="work-card"
      {...hoverProps}
    >
      <div className="work-thumb">
        {work.eyecatch && (
          <img
            src={work.thumbnail ?? work.eyecatch}
            alt={work.title}
            style={{
              ...(enableViewTransition ? { viewTransitionName: `work-image-${work.slug}` } : {}),
              objectPosition: work.focus,
              opacity: showVideo ? 0 : 1,
            }}
            loading="lazy"
            decoding="async"
          />
        )}
        {work.backgroundMovie && (
          <video
            ref={videoRef}
            muted
            loop
            playsInline
            preload="none"
            {...videoProps}
            style={{ opacity: showVideo ? 1 : 0 }}
          >
            <source src={work.backgroundMovie} type={WEBM_AV1_TYPE} />
            {work.backgroundMovieMp4 && <source src={work.backgroundMovieMp4} type="video/mp4" />}
          </video>
        )}
      </div>
      <h3 className="work-title">{work.title}</h3>
      {showDescription && work.description && <p className="work-desc">{work.description}</p>}
      <p className="work-meta">
        {work.category && <span>{work.category}</span>}
        <span>{work.year}</span>
      </p>
    </a>
  )
}

export const WorkGrid = ({ works, enableViewTransition = true, alwaysReveal = false, dense = false, stagger = false }: Props) => {
  const gridRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!gridRef.current) return

    const cards = gridRef.current.querySelectorAll(".work-card")

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    // 詳細ページから戻ってきたときは、画像が元のカードへ戻る View Transition を優先して登場させない
    const skip = !alwaysReveal && document.documentElement.dataset.nav === "traverse"

    if (reduceMotion || skip) {
      gsap.set(cards, { opacity: 1, clearProps: "transform,filter" })
    } else {
      // ヒーローの文字と同じく、ブラーが晴れながら下から浮かび上がる
      gsap.fromTo(
        cards,
        { y: 24, opacity: 0, filter: "blur(10px)" },
        {
          y: 0,
          opacity: 1,
          filter: "blur(0px)",
          duration: 1,
          stagger: 0.12,
          ease: "power3.out",
          clearProps: "transform,filter",
          scrollTrigger: {
            trigger: gridRef.current,
            start: "top 85%",
          },
        },
      )
    }

    return () => ScrollTrigger.getAll().forEach((t) => t.kill())
  }, [works, alwaysReveal])

  return (
    <div ref={gridRef} className="work-grid" data-always-reveal={alwaysReveal || undefined} data-dense={dense || undefined} data-stagger={stagger || undefined}>
      {works.map((work) => (
        <WorkCardItem
          key={work.slug}
          work={work}
          enableViewTransition={enableViewTransition}
          showDescription={!dense}
        />
      ))}
    </div>
  )
}
