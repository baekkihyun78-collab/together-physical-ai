import PageHead from "@/components/PageHead";
import Video from "@/components/Video";
import CarDemo from "@/components/CarDemo";
export const metadata = { title: "자율주행 자동차" };
export default function Page() {
  return (<><PageHead title="자율주행 자동차">도로를 보고, 다른 차의 다음 움직임을 짐작하고, 핸들과 페달을 조작합니다. 가장 널리 달리고 있는 피지컬 AI입니다.</PageHead>
    <div className="wrap article">
      <section className="wide"><h2>자동차의 눈, 네 가지 센서</h2><p>센서마다 잘하는 일이 다릅니다. 여러 회사가 이들을 섞어 서로의 약점을 메웁니다.</p><CarDemo /></section>
      <section><h2>테슬라는 카메라를 선택했습니다</h2><p>웨이모 같은 회사는 카메라, 레이더, 라이다를 함께 씁니다. 테슬라는 다른 길을 갑니다. 차 둘레에 단 여러 대의 카메라를 중심으로 주변을 파악합니다. 2021년부터 레이더를, 2022년부터 초음파 센서를 차례로 줄였습니다. 사람도 눈으로 보고 운전하니 카메라와 충분히 똑똑한 신경망이면 된다는 생각입니다.</p><p>센서가 적으면 값이 싸고 많은 차에 달기 쉽습니다. 반면 어둠이나 역광처럼 카메라가 약한 상황을 다른 센서가 메워 주지 못한다는 지적도 있습니다. 어느 쪽이 옳은지는 아직 업계에서 의견이 갈립니다.</p></section>
      <section><h2>카메라 화면이 운전이 되기까지</h2><ol className="points num"><li><b>합치기.</b> 여러 카메라의 화면을 모아 위에서 내려다본 하나의 공간으로 바꿉니다.</li><li><b>빈 곳 찾기.</b> 공간을 작은 칸으로 나누고, 칸마다 무언가 있는지 없는지를 예측합니다. 처음 보는 물체라도 ‘무언가 있다’는 것은 알 수 있습니다.</li><li><b>예측하기.</b> 옆 차가 끼어들지, 보행자가 건널지 다음 몇 초를 짐작합니다.</li><li><b>운전하기.</b> 부드럽고 안전한 길을 골라 핸들, 가속, 제동으로 옮깁니다.</li></ol><p>예전에는 단계마다 사람이 규칙을 짰습니다. 최근에는 카메라 화면부터 운전 조작까지를 하나의 신경망이 통째로 배우는 ‘엔드투엔드’ 방식이 늘고 있습니다. 테슬라도 2023년 말 공개한 12번째 버전부터 이 방식으로 옮겼습니다.</p></section>
      <section className="wide"><Video name="tesla" note="제조사가 만든 소개 영상입니다. 이름에 붙은 ‘Supervised’는 운전자가 계속 지켜봐야 한다는 뜻입니다." /></section>
      <section><h2>자율주행에도 단계가 있습니다</h2><div className="scroll"><table><thead><tr><th>단계</th><th>누가 운전하나요</th><th>예</th></tr></thead><tbody><tr><th scope="row">2단계</th><td>차가 돕고, 사람이 항상 지켜봅니다.</td><td>차선 유지와 앞차 간격 유지</td></tr><tr><th scope="row">3단계</th><td>정해진 조건에서는 차가 맡고, 요청하면 사람이 이어받습니다.</td><td>고속도로 정체 구간 주행</td></tr><tr><th scope="row">4단계</th><td>정해진 지역에서는 사람 없이 달립니다.</td><td>일부 도시의 로보택시</td></tr><tr><th scope="row">5단계</th><td>어디서나 사람 없이 달립니다.</td><td>아직 없습니다</td></tr></tbody></table></div></section>
      <p className="small">참고: <a href="https://spectrum.ieee.org/tesla-places-big-bet-vision-only-self-driving" target="_blank" rel="noopener">IEEE Spectrum, 테슬라의 카메라 중심 자율주행</a></p>
    </div></>);
}
