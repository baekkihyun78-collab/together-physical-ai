import Link from "next/link";
import PageHead from "@/components/PageHead";
import Video from "@/components/Video";
export const metadata = { title: "오프닝 영상" };
export default function Page() {
  return (<><PageHead title="오프닝 영상">지금 로봇이 어디까지 왔는지 세 편의 영상으로 먼저 만나 보세요.</PageHead>
    <div className="wrap stack">
      <Video big name="unitree" note="2026년 중국 설 특집 방송 ‘춘완’ 무대입니다. 수십 대의 로봇이 서로 부딪히지 않고 빠른 무술 동작을 맞춥니다. 몸을 다루는 능력을 보여 줍니다." />
      <Video big name="helix" note="사람의 말을 듣고 처음 보는 물건들을 두 로봇이 나눠 정리합니다. 보고, 이해하고, 행동하는 일을 하나로 묶은 VLA 모델이 두 로봇을 함께 움직입니다." />
      <Video big name="atlas" note="현대자동차그룹의 미국 공장에서 아틀라스가 작업을 처음부터 끝까지 이어서 해냅니다. 연구실을 나와 일터로 가는 로봇의 모습입니다." />
      <p className="next">로봇은 어떻게 이런 일을 할까요? <Link href="/about/concept">개념과 원리에서 이어집니다</Link></p>
    </div></>);
}
