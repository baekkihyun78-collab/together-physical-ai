"use client";
import { useState } from "react";
import { VIDEOS } from "@/content/videos";
// 눌렀을 때만 유튜브 재생기를 불러옵니다.
export default function Video({ name, note, big }) {
  const v = VIDEOS[name];
  const [play, setPlay] = useState(false);
  return (
    <figure className={big ? "video big" : "video"}>
      <div className="frame">
        {play ? (
          <iframe src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0`} title={v.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
        ) : (
          <button onClick={() => setPlay(true)} aria-label={`${v.title} 재생`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt="" loading="lazy" />
            <span className="play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></span>
          </button>
        )}
      </div>
      <figcaption><b>{v.title}</b>{note && <span>{note}</span>}<a href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener">출처: {v.by}, 유튜브에서 보기</a></figcaption>
    </figure>
  );
}
