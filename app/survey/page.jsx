import Pending from "@/components/Pending";
import PageHead from "@/components/PageHead";
import SurveyForm from "@/components/SurveyForm";
import { configured } from "@/lib/supabase";
export const metadata = { title: "설문 참여" };
export default function Page() {
  if (!configured) return <Pending title="설문 참여" text="설문을 준비하고 있습니다. 문을 열면 이 페이지에서 바로 참여할 수 있습니다." href="/simulation/quadruped" label="걷기를 배우는 로봇 보러 가기" />;
  return <><PageHead title="설문 참여">사이트를 둘러본 느낌을 들려주세요. 익명으로 받으며 1분이면 끝납니다.</PageHead><div className="wrap block0"><SurveyForm /></div></>;
}
