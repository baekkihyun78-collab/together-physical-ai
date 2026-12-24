import Link from "next/link";
import { SITE, NAV, ADMIN } from "@/content/site";
export default function Footer() {
  return (
    <footer className="foot">
      <div className="wrap">
        <p className="foot-name">{SITE.name}</p>
        <nav aria-label="전체 메뉴">
          {NAV.map((n) => (
            <div key={n.label}>
              <Link href={n.href}>{n.label}</Link>
              {n.children && <ul>{n.children.map((c) => <li key={c.href}><Link href={c.href}>{c.label}</Link></li>)}</ul>}
            </div>
          ))}
        </nav>
        <p className="small">© 2026 {SITE.name} <Link href={ADMIN.href}>{ADMIN.label}</Link></p>
      </div>
    </footer>
  );
}
