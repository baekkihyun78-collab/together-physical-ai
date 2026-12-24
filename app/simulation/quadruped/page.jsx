import Link from "next/link";
import PageHead from "@/components/PageHead";
import QuadLab from "@/components/QuadLab";
export const metadata = { title: "4족 보행로봇 시뮬레이션" };
export default function Page() {
  return (<><PageHead title="4족 보행로봇 시뮬레이션">걷는 법을 전혀 모르는 로봇이 강화학습으로 걷기를 배웁니다. 녹화가 아니라 지금 이 브라우저에서 실제로 학습합니다.</PageHead>
    <div className="wrap article"><section className="wide"><QuadLab /></section>
      <section><h2>무슨 일이 일어나고 있나요</h2><ol className="points num"><li><b>조금씩 다르게 해 보기.</b> 지금의 움직임을 살짝 바꾼 32가지 방법으로 걸어 봅니다.</li><li><b>점수 매기기.</b> 앞으로 가면 점수를 얻고, 비틀거리거나 옆으로 새거나 넘어지면 잃습니다.</li><li><b>좋은 쪽으로 옮기기.</b> 점수가 높았던 방법들의 방향으로 움직임을 조금 고칩니다. 여기까지가 한 회차입니다.</li></ol><p>‘어떻게 걸어라’라고 알려 준 사람은 없습니다. 알려 준 것은 점수를 매기는 기준뿐입니다.</p></section>
      <section><h2>이렇게 해 보세요</h2><ul className="points"><li><b>과거로 돌아가기.</b> ‘되돌려 보기’ 막대로 1회차와 마지막 회차를 비교해 보세요.</li><li><b>밀어 보기.</b> 학습이 덜 된 로봇과 다 된 로봇을 옆에서 밀어 보세요.</li><li><b>새로 배우게 하기.</b> ‘처음부터’를 누를 때마다 다른 걸음걸이가 나옵니다.</li></ul></section>
      <section><details><summary>실제 연구와 다른 점</summary><p>브라우저에서 빨리 학습하도록 물리를 단순하게 했습니다. 몸통은 하나의 단단한 물체로, 다리는 무게가 없는 것으로 계산합니다. 걸음의 박자(1초에 2.2번)도 미리 알려 줍니다. 학습 방법은 ARS(증강 무작위 탐색)이고, 정책은 숫자 156개짜리 작은 식입니다. 실제 로봇은 더 정교한 물리와 큰 신경망을 쓰고, 주로 PPO 같은 방법으로 학습합니다.</p></details></section>
      <p className="next">다리의 구조가 궁금하다면 <Link href="/technology/quadruped">4족 보행로봇 기술 설명</Link>을 읽어 보세요.</p></div></>);
}
