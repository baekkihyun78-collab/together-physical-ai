import css from "./survey.module.css";

/** 소개·안내 화면에 쓰는 로봇팔 그림 */
export default function Robot({ wave = false }) {
  return (
    <svg className={wave ? `${css.robot} ${css.wave}` : css.robot} viewBox="0 0 320 240" aria-hidden="true">
      <ellipse cx="160" cy="222" rx="120" ry="8" fill="#1f2529" opacity=".14" />
      <rect x="64" y="196" width="112" height="24" rx="6" fill="#2b3338" />
      <path d="M84 196l10-34h52l10 34z" fill="#3a444a" />
      <path d="M132 162h14l10 34h-14z" fill="#2b3338" />
      <g className={css.arm}>
        <path d="M104 152L84 74l30-8 24 82z" fill="#f07a2b" />
        <path d="M114 66l-10 3 24 81 10-2z" fill="#c9571a" />
        <circle cx="120" cy="152" r="22" fill="#2b3338" /><circle cx="120" cy="152" r="9" fill="#aeb8bd" />
        <path d="M94 54l110-14 4 28-106 22z" fill="#f07a2b" />
        <path d="M100 80l107-20 1 8-106 22z" fill="#c9571a" />
        <circle cx="99" cy="70" r="20" fill="#2b3338" /><circle cx="99" cy="70" r="8" fill="#aeb8bd" />
        <g className={css.hand}>
          <path d="M200 44h26v78h-26z" fill="#f07a2b" /><path d="M218 44h8v78h-8z" fill="#c9571a" />
          <circle cx="212" cy="54" r="17" fill="#2b3338" /><circle cx="212" cy="54" r="6" fill="#aeb8bd" />
          <path d="M190 120h46v12h-46z" fill="#2b3338" />
          <path d="M190 132h9v26l9 10-6 6-12-14zM236 132h-9v26l-9 10 6 6 12-14z" fill="#59656c" />
        </g>
      </g>
      <g><path d="M196 180h36v36h-36z" fill="#7fc4d6" /><path d="M232 180l12-9v36l-12 9z" fill="#4d97ab" /><path d="M196 180l12-9h36l-12 9z" fill="#b5e1ec" /></g>
    </svg>
  );
}
