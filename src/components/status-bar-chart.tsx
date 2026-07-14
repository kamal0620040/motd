import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts";

interface MetricItem {
  label?: string;
  status?: string;
  count: number;
}

interface StatusBarChartProps {
  title: string;
  subtitle?: string;
  data: MetricItem[];
  color?: string;
}

export function StatusBarChart({ 
  title, 
  subtitle, 
  data, 
  color = "#3b82f6"
}: StatusBarChartProps) {
  
  // Find max value to configure the Y-Axis dynamically
  const maxCount = Math.max(...data.map((d) => d.count), 1);

  // Safely extract the naming field (checks 'label' first, then falls back to 'status')
  const dataKeySelector = (item: MetricItem) => item.label || item.status || "";

  // Transform data slightly to unify keys for Recharts internal processing
  const formattedData = data.map((item) => ({
    name: dataKeySelector(item),
    count: item.count,
  }));

  return (
    <div className="w-full max-w-2xl rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mb-6">
        <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
          {title}
        </h3>
        {subtitle && (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            {subtitle}
          </p>
        )}
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={formattedData}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            <CartesianGrid 
              vertical={false} 
              stroke="#e4e4e7" 
              strokeDasharray="0" 
              className="dark:stroke-zinc-800"
            />
            
            <XAxis
              dataKey="name"
              axisLine={{ stroke: "#e4e4e7" }}
              tickLine={false}
              tick={{ fill: "#52525b", fontSize: 14, className: "capitalize" }}
              className="dark:axisLine-zinc-800"
            />
            
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#71717a", fontSize: 14 }}
              domain={[0, maxCount + 1]}
              allowDecimals={false}
            />
            
            <Bar
              dataKey="count"
              fill={color}
              barSize={48}
              radius={[8, 8, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}