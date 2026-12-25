import { useCardVideo } from "@/lib/useCardVideo"
import { WEBM_AV1_TYPE } from "@/lib/video"

type BoothItem = {
  id: string
  title: string
  description: string
  imageUrl: string
  boothUrl: string
  backgroundMovie?: string
  backgroundMovieMp4?: string
}

const boothItems: BoothItem[] = [
  {
    id: "fx-console",
    title: "FX Console - ローマ字対応",
    description:
      "After Effectsの「FX Console」プラグインの設定ファイル。ローマ字でエフェクトを検索できるようになります。",
    imageUrl: "/booth-fxconsole.jpg",
    boothUrl: "https://booth.pm/ja/items/6176975",
    backgroundMovie: "https://pub-cc5a3f2a83ec4ac48898b31a8e6bd165.r2.dev/videos/FXConsole.webm",
    backgroundMovieMp4: "https://pub-cc5a3f2a83ec4ac48898b31a8e6bd165.r2.dev/videos/FXConsole.mp4",
  },
]

const BoothCardItem = ({ item }: { item: BoothItem }) => {
  const { cardRef, videoRef, showVideo, hoverProps, videoProps } = useCardVideo<HTMLDivElement>(
    Boolean(item.backgroundMovie),
  )

  return (
    <div ref={cardRef} className="booth-card" {...hoverProps}>
      <a href={`/downloads/${item.id}`} className="booth-link work-thumb" aria-label={`${item.title} の詳細`}>
        <img
          src={item.imageUrl}
          alt=""
          style={{ viewTransitionName: `booth-image-${item.id}`, opacity: showVideo ? 0 : 1 }}
          loading="lazy"
        />
        {item.backgroundMovie && (
          <video
            ref={videoRef}
            muted
            loop
            playsInline
            preload="none"
            {...videoProps}
            style={{ opacity: showVideo ? 1 : 0 }}
          >
            <source src={item.backgroundMovie} type={WEBM_AV1_TYPE} />
            {item.backgroundMovieMp4 && <source src={item.backgroundMovieMp4} type="video/mp4" />}
          </video>
        )}
      </a>
      <div>
        <h3 className="booth-title">
          <a href={`/downloads/${item.id}`}>{item.title}</a>
        </h3>
        <p className="booth-desc">{item.description}</p>
        <a href={item.boothUrl} target="_blank" rel="noopener noreferrer" className="button">
          BOOTH で入手
        </a>
      </div>
    </div>
  )
}

export const BoothList = () => (
  <div className="booth-list">
    {boothItems.map((item) => (
      <BoothCardItem key={item.id} item={item} />
    ))}
  </div>
)
