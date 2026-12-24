import PageHead from "@/components/PageHead";
import Video from "@/components/Video";
import { DroneDemo, SwarmDemo } from "@/components/DroneDemos";
export const metadata = { title: "드론" };
export default function Page() {
  return (<><PageHead title="드론">날개도 꼬리도 없이 프로펠러 네 개의 빠르기만 바꿔 하늘을 납니다. 가만히 떠 있는 것조차 쉬지 않고 계산한 결과입니다.</PageHead>
    <div className="wrap article">
      <section className="wide"><h2>자세제어: 기울이면 움직인다</h2><p>드론은 옆으로 미는 장치가 없습니다. 몸을 기울여 프로펠러의 힘을 비스듬히 보내는 방법으로 이동합니다.</p><DroneDemo /></section>
      <section><h2>1초에 수백 번 균형을 고칩니다</h2><p>드론은 그대로 두면 바로 뒤집히는 불안정한 기계입니다. 관성센서(IMU)가 기울기와 회전 속도를 재면, 제어기가 원하는 자세와 비교해 프로펠러 빠르기를 고칩니다. 가장 널리 쓰는 방법은 PID 제어입니다.</p><ul className="points"><li><b>P, 지금의 차이.</b> 많이 기울었으면 많이 되돌립니다.</li><li><b>I, 쌓인 차이.</b> 바람 때문에 계속 밀리면 그만큼 힘을 더합니다.</li><li><b>D, 변하는 빠르기.</b> 너무 빨리 돌아오면 미리 힘을 빼 출렁임을 막습니다.</li></ul></section>
      <section className="wide"><h2>군집비행: 드론쇼는 어떻게 할까요</h2><p>그림을 드론 수만큼의 점으로 나누고, 드론마다 맡을 자리를 정합니다. 전체 이동 거리가 짧고 길이 겹치지 않도록 짝을 지은 뒤, 시간표처럼 정해진 경로를 동시에 따라갑니다. 아래에서 모양을 골라 보세요.</p><SwarmDemo /></section>
      <section><h2>수백 대가 부딪히지 않는 까닭</h2><ul className="points"><li><b>센티미터 단위 위치.</b> 일반 GPS는 몇 미터씩 틀립니다. 지상 기준국이 오차를 알려 주는 RTK 방식으로 정확도를 센티미터 수준까지 올립니다.</li><li><b>똑같은 시계.</b> 모든 드론이 위성 시각에 맞춰 같은 순간에 출발합니다.</li><li><b>안전 간격과 비상 규칙.</b> 이륙 전에 경로가 겹치지 않는지 확인하고, 정해진 구역을 벗어나면 스스로 내려옵니다.</li></ul></section>
      <section className="wide"><Video name="droneShow" note="드론쇼 제작사가 움직임을 디자인하는 과정을 소개합니다." /></section>
      <section><h2>자율비행: 조종사 없이 길 찾기</h2><ul className="points"><li><b>내 위치 알기.</b> 실외에서는 위성 신호를, 실내나 다리 밑에서는 카메라와 관성센서를 함께 써서 위치를 추정합니다.</li><li><b>장애물 피하기.</b> 여러 방향의 카메라로 주변의 거리 지도를 만들고 빈 공간으로 길을 냅니다.</li><li><b>임무 나누기.</b> 점검할 지점을 정해 주면 순서와 경로를 스스로 짜고, 배터리가 부족하면 돌아옵니다.</li></ul></section>
    </div></>);
}
