import Link from "next/link";
export default function Pending({ title, text, href, label }) {
  return <div className="wrap pending"><h1>{title}</h1><p className="lead">{text}</p><Link className="btn main" href={href}>{label}</Link></div>;
}
