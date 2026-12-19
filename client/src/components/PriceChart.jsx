import { Area, AreaChart, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

const formatMoney = (value) => `₹${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(Number(value) || 0)}`;

export default function PriceChart({ history }) {
  if (!history?.length) return <div className="chart-empty">No price history is available yet.</div>;
  const data = history.map((entry) => ({ date: new Date(entry.date || entry.recordedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" }), price: entry.price }));
  return <div className="chart-wrap"><ResponsiveContainer width="100%" height={260}><AreaChart data={data} margin={{ top: 16, right: 6, left: 4, bottom: 0 }}>
    <defs><linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#10B981" stopOpacity={0.28} /><stop offset="95%" stopColor="#10B981" stopOpacity={0} /></linearGradient></defs>
    <CartesianGrid stroke="#202a26" vertical={true} strokeDasharray="0" />
    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: "#9ca3af", fontSize: 12 }} minTickGap={28} />
    <YAxis axisLine={false} tickLine={false} tick={{ fill: "#9ca3af", fontSize: 12 }} tickFormatter={(value) => `₹${Number(value).toLocaleString("en-IN")}`} width={72} />
    <Tooltip formatter={(value) => [formatMoney(value), "Price"]} labelStyle={{ color: "#f3f4f6" }} contentStyle={{ background: "#101615", border: "1px solid #202a26", borderRadius: 12, boxShadow: "0 12px 32px #0008" }} />
    <Area type="monotone" dataKey="price" stroke="#10B981" strokeWidth={3} fill="url(#priceFill)" activeDot={{ r: 5, fill: "#f3f4f6", stroke: "#10B981", strokeWidth: 3 }} dot={false} />
  </AreaChart></ResponsiveContainer></div>;
}
