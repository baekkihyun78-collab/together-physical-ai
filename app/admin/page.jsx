import Pending from "@/components/Pending";
import PageHead from "@/components/PageHead";
import AdminPanel from "@/components/AdminPanel";
import { configured } from "@/lib/supabase";
export const metadata = { title: "관리자", robots: { index: false, follow: false } };
export default function Page() {
  if (!configured) return <Pending title="관리자" text="관리자 기능을 준비하고 있습니다. 데이터베이스를 연결하면 이 페이지에서 설문 결과를 볼 수 있습니다." href="/" label="첫 화면으로" />;
  return <><PageHead title="관리자" /><div className="wrap block0"><AdminPanel /></div></>;
}
