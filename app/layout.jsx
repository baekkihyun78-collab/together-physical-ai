import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "@fontsource/do-hyeon/400.css";
import "./globals.css";
import { SITE } from "@/content/site";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: SITE.name, template: `%s | ${SITE.name}` },
  description: SITE.description,
  openGraph: { title: SITE.name, description: SITE.description, locale: "ko_KR", type: "website", images: ["/og.png"] },
  twitter: { card: "summary_large_image" },
};
export const viewport = { themeColor: "#141e38", colorScheme: "dark" };

export default function Layout({ children }) {
  return (
    <html lang="ko">
      <body>
        <a className="skip" href="#main">본문으로 건너뛰기</a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
