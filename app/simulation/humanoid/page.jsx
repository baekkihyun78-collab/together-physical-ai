import Link from "next/link";
import PageHead from "@/components/PageHead";
import PickLab from "@/components/PickLab";
export const metadata = { title: "휴머노이드 로봇 시뮬레이션" };
export default function Page() {
  return (<><PageHead title="휴머노이드 로봇 시뮬레이션">채팅창에 할 일을 적으면 두 팔 로봇이 물건을 집어 옮깁니다. 왼쪽과 오른쪽은 화면에서 보는 방향입니다.</PageHead>
    <div className="wrap article"><section className="wide"><PickLab /></section>
      <section><h2>말이 움직임이 되기까지</h2><ol className="points num"><li><b>문장 이해하기.</b> 무엇을, 어디로 옮기라는 말인지 알아냅니다.</li><li><b>계획 세우기.</b> 할 일을 순서대로 나눕니다. 로봇의 대답 아래에 계획이 보입니다.</li><li><b>팔 고르기.</b> 가까운 팔을 씁니다. 한 팔로 닿지 않으면 가운데에 내려놓고 다른 팔이 이어받습니다.</li><li><b>움직이기.</b> 손이 지나갈 길을 만들고 역기구학으로 팔꿈치 위치를 구합니다.</li></ol></section>
      <section><h2>실제 로봇은 한 걸음 더 나아갑니다</h2><p>이 시뮬레이션은 물건의 위치를 미리 알고 있습니다. 실제 로봇은 카메라로 물건을 찾아야 하고, 미끄러지거나 놓치면 다시 시도해야 합니다. VLA 모델은 화면과 말을 함께 보고 계획부터 손끝 움직임까지 한 번에 정합니다. 그 능력은 주로 <Link href="/technology/humanoid">사람의 원격 조종 시범</Link>에서 배웁니다.</p></section></div></>);
}
