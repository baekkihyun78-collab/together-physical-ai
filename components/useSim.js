"use client";
import { useEffect, useRef, useState } from "react";
// 3D 화면을 붙이고 떼는 공통 처리. 3D를 지원하지 않는 기기에서는 failed가 true가 됩니다.
export default function useSim(load, handlers) {
  const box = useRef(null), api = useRef(null), h = useRef(handlers);
  h.current = handlers;
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let dead = false;
    load().then((create) => {
      if (dead || !box.current) return;
      try {
        api.current = create(box.current, Object.fromEntries(Object.keys(handlers || {}).map((k) => [k, typeof handlers[k] === "function" ? (...a) => h.current[k](...a) : handlers[k]])));
        setReady(true);
      } catch (e) { console.warn(e); box.current?.replaceChildren(); setFailed(true); }
    }).catch(() => !dead && setFailed(true));
    return () => { dead = true; api.current?.dispose(); api.current = null; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return { box, api, failed, ready };
}
export function NoWebGL() {
  return <p className="nogl">이 기기에서는 3D 화면을 열 수 없습니다. 브라우저 설정에서 하드웨어 가속을 켜거나 다른 브라우저로 열어 보세요.</p>;
}
