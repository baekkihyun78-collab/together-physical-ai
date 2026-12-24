"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SITE, NAV, ADMIN } from "@/content/site";

export const Mark = () => (
  <svg className="mark" viewBox="0 0 64 64" aria-hidden="true"><path d="M14 50 25 20 50 34" fill="none" stroke="#f3f6ff" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" /><circle cx="14" cy="50" r="8" fill="#7cc8ff" /><circle cx="25" cy="20" r="8" fill="#ffd24a" /><circle cx="50" cy="34" r="8" fill="#ff8562" /></svg>
);

export default function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [closed, setClosed] = useState(false); // 하위 메뉴를 고른 뒤 펼침 메뉴를 닫기 위한 상태
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const esc = (e) => { if (e.key === "Escape") { setOpen(false); setClosed(true); } };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);
  const on = (n) => path === n.href || path.startsWith((n.base || n.href) + "/") || path === n.base;
  return (
    <header className="top">
      <div className="top-in">
        <Link href="/" className="brand"><Mark />{SITE.name}</Link>
        <button className="burger" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>{open ? "닫기" : "메뉴"}</button>
        <nav id="menu" className={open ? "menu open" : "menu"} aria-label="주 메뉴">
          <ul>
            {NAV.map((n) => (
              <li key={n.label} className={closed ? "shut" : ""} onMouseEnter={() => setClosed(false)} onFocus={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setClosed(false); }}>
                <Link href={n.href} className={on(n) ? "on" : ""} onClick={(e) => { setOpen(false); setClosed(true); e.currentTarget.blur(); }}>{n.label}</Link>
                {n.children && (
                  <ul className="sub">
                    {n.children.map((c) => <li key={c.href}><Link href={c.href} aria-current={path === c.href ? "page" : undefined} onClick={(e) => { setOpen(false); setClosed(true); e.currentTarget.blur(); }}>{c.label}</Link></li>)}
                  </ul>
                )}
              </li>
            ))}
            <li className="admin"><Link href={ADMIN.href} onClick={() => setOpen(false)}>{ADMIN.label}</Link></li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
