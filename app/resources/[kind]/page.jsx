import { notFound } from "next/navigation";
import PageHead from "@/components/PageHead";
import ResourceList from "@/components/ResourceList";
import { RESOURCES, KINDS } from "@/content/resources";
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(KINDS).map((kind) => ({ kind }));
export async function generateMetadata({ params }) { return { title: KINDS[(await params).kind]?.title }; }
export default async function Page({ params }) {
  const { kind } = await params, k = KINDS[kind];
  if (!k) notFound();
  const group = (r) => (r.cat === "community" ? "학회와 저널" : r.cat === "paper" ? (r.topic === "생성형 AI" ? "생성형 AI 논문" : "로봇공학 논문") : r.cat === "course" ? (r.tags.includes("국내") ? "국내" : "해외") : null);
  const order = ["국내", "해외", "로봇공학 논문", "생성형 AI 논문", "학회와 저널"];
  const items = RESOURCES.filter((r) => k.cats.includes(r.cat)).map((r) => ({ ...r, group: group(r) })).sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group));
  return (<><PageHead title={k.title}>{k.lead}</PageHead><div className="wrap block0"><ResourceList items={items} /></div></>);
}
