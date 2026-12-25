import { useEffect, useRef, useState } from "react"

export const ShowreelCard = () => {
  const [hovered, setHovered] = useState(false)
  const [videoReady, setVideoReady] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)

  const showVideo = hovered && videoReady

  useEffect(() => {
    const el = videoRef.current
    if (!el) return
    if (hovered) {
      // ClientRouter で差し替えられた <video> はエラー状態になっているので読み込み直す
      if (el.error) el.load()
      el.play().catch(() => {})
    } else {
      el.pause()
      el.currentTime = 0
      setVideoReady(false)
    }
  }, [hovered])

  return (
    <div>
      <div
        className="work-thumb showreel-thumb"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <img
          src="https://img.youtube.com/vi/10331qcWriU/maxresdefault.jpg"
          alt="Showreel 2024"
          style={{ opacity: showVideo ? 0 : 1 }}
        />
        <video
          ref={videoRef}
          src="https://pub-cc5a3f2a83ec4ac48898b31a8e6bd165.r2.dev/videos/REEL2024.webm"
          muted
          loop
          playsInline
          preload="none"
          onCanPlayThrough={() => setVideoReady(true)}
          style={{ opacity: showVideo ? 1 : 0 }}
        />
      </div>
      <div className="showreel-caption">
        <h2>Showreel 2024</h2>
        <a
          href="https://www.youtube.com/watch?v=10331qcWriU"
          target="_blank"
          rel="noopener noreferrer"
          className="button"
        >
          YouTube で見る
        </a>
      </div>
    </div>
  )
}
