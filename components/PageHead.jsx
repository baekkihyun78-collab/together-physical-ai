"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV } from "@/content/site";
// 페이지 제목과, 같은 메뉴 안의 다른 페이지로 가는 탭
export default function PageHead({ title, children }) {
  const path = usePathname();
  const group = NAV.find((n) => n.children?.some((c) => c.href === path));
  return (
    <div className="head wrap">
      {group && (
        <nav className="tabs" aria-label={`${group.label} 하위 메뉴`}>
          {group.children.map((c) => <Link key={c.href} href={c.href} aria-current={c.href === path ? "page" : undefined}>{c.label}</Link>)}
        </nav>
      )}
      <h1>{title}</h1>
      {children && <p className="lead">{children}</p>}
    </div>
  );
}
