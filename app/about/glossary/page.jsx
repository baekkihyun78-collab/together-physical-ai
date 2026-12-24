import PageHead from "@/components/PageHead";
import Glossary from "@/components/Glossary";
export const metadata = { title: "용어집" };
export default function Page() { return (<><PageHead title="용어집">로봇 이야기에 자주 나오는 말을 쉬운 우리말로 풀었습니다.</PageHead><div className="wrap block0"><Glossary /></div></>); }
