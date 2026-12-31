import Pending from "@/components/Pending";
import SurveyForm from "@/components/SurveyForm";
import css from "@/components/survey.module.css";
import { configured } from "@/lib/supabase";
export const metadata = { title: "로봇 교육 사전 설문", description: "로봇과 AI를 얼마나 접해 보셨는지 알려 주세요. 약 3분이면 끝납니다." };
export default function Page() {
  if (!configured) return <Pending title="설문 참여" text="설문을 준비하고 있습니다. 문을 열면 이 페이지에서 바로 참여할 수 있습니다." href="/simulation/quadruped" label="걷기를 배우는 로봇 보러 가기" />;
  return <div className={`wrap ${css.root}`}><SurveyForm /></div>;
}
