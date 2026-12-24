import Link from "next/link";
import HeroArm from "@/components/HeroArm";
import Video from "@/components/Video";
import { NAV } from "@/content/site";

const SIMS = [
  ["/simulation/robot-arm", "arm", "로봇팔의 손끝을 끌어 보세요", "여섯 관절이 몇 도씩 돌아야 하는지 바로 계산해 따라옵니다."],
  ["/simulation/quadruped", "quad", "걷는 법을 스스로 배우는 로봇", "넘어지기만 하던 4족 로봇이 수천 번 시도 끝에 걷는 과정을 지켜보세요."],
  ["/simulation/humanoid", "pick", "말로 시키면 움직이는 두 팔", "‘빨간 블록을 오른쪽 접시에 놓아 줘’라고 적으면 로봇이 옮깁니다."],
];
export default function Home() {
  const tech = NAV.find((n) => n.base === "/technology").children;
  return (<>
    <section className="hero">
      <HeroArm />
      <div className="wrap">
        <h1>함께하는<br />피지컬 AI</h1>
        <p>화면 속에 있던 AI가 몸을 얻었습니다. 보고, 생각하고, 움직이는 로봇을 직접 만나 보세요.</p>
        <div className="btns"><Link className="btn main" href="/about/concept">피지컬 AI 알아보기</Link><Link className="btn" href="/simulation/robot-arm">로봇 움직여 보기</Link></div>
      </div>
    </section>
    <section className="chain" aria-label="피지컬 AI가 일하는 순서">
      <div className="sky"><h2>보기</h2><p>카메라와 센서로 주변에 무엇이 있는지, 내 몸이 어떤 자세인지 알아챕니다.</p></div>
      <div className="yellow"><h2>생각하기</h2><p>해야 할 일을 이해하고 어떤 순서로, 어떤 길로 움직일지 정합니다.</p></div>
      <div className="coral"><h2>움직이기</h2><p>모터로 힘을 내어 실제로 행동합니다. 그리고 결과를 다시 봅니다.</p></div>
    </section>
    <section className="wrap block">
      <h2>직접 움직여 보기</h2>
      <div className="sims">{SIMS.map(([h, s, t, d]) => (
        <Link key={h} href={h}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={`/stills/${s}.jpg`} alt="" width="960" height="720" loading="lazy" /><b>{t}</b><span>{d}</span></Link>))}
      </div>
    </section>
    <section className="wrap block split">
      <div><h2>지금 로봇은 여기까지 왔습니다</h2><p>무대에서 쿵푸를 하고, 처음 보는 물건을 둘이서 나눠 정리하고, 공장에서 일합니다.</p><Link className="btn" href="/about">오프닝 영상 3편 보기</Link></div>
      <Video name="helix" />
    </section>
    <section className="wrap block">
      <h2>어떤 기술로 움직일까요</h2>
      <ul className="rows">{tech.map((c, i) => <li key={c.href}><Link href={c.href}><b>{c.label}</b><span>{["손끝을 원하는 곳으로 보내는 계산", "프로펠러 네 개로 균형 잡기와 군집비행", "카메라로 길을 읽고 운전하는 방법", "다리 하나에 모터 세 개, 모두 열두 개", "두 발로 걷기, 배우기, 그리고 손"][i]}</span></Link></li>)}</ul>
    </section>
    <section className="band yellow"><div className="wrap"><h2>로봇과 함께 사는 세상, 어떻게 생각하세요?</h2><Link className="btn dark" href="/survey">설문 참여</Link></div></section>
  </>);
}
