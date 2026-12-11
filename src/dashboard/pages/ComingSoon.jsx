import { useLocation } from "react-router-dom";
export default function ComingSoon() {
  const name = useLocation().pathname.split("/").pop();
  return (
    <div className="dash-card p-10 text-center">
      <h2 className="text-xl font-bold capitalize">{name}</h2>
      <p className="mt-2 text-slate-500">This page is built in a later step.</p>
    </div>
  );
}
