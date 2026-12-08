import { Area, AreaChart, Cell, LabelList, Pie, PieChart, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { inr } from './ui.jsx';

export function Donut({ data, nameKey, valueKey, colors, center, size = 150 }) {
  return (
    <div className="donut" style={{ width: size, height: size }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey={valueKey} nameKey={nameKey} innerRadius="66%" outerRadius="100%"
            paddingAngle={2} startAngle={90} endAngle={-270} stroke="none">
            {data.map((_, i) => <Cell key={i} fill={colors[i % colors.length]} />)}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="donut-c">{center}</div>
    </div>
  );
}

export function SalaryArea({ data, height = 150 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 24, right: 30, left: 30, bottom: 0 }}>
        <defs>
          <linearGradient id="sal" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8b5cf6" stopOpacity="0.35" />
            <stop offset="1" stopColor="#8b5cf6" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <XAxis dataKey="band" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
        <YAxis hide domain={[0, 14]} />
        <Area type="monotone" dataKey="avg" stroke="#7c3aed" strokeWidth={2} fill="url(#sal)"
          dot={{ r: 4, fill: '#fff', stroke: '#7c3aed', strokeWidth: 2 }}>
          <LabelList dataKey="avg" position="top" formatter={inr} fontSize={12} fontWeight={600} />
        </Area>
      </AreaChart>
    </ResponsiveContainer>
  );
}
