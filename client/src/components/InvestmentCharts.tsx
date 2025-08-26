import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from "recharts";
import { SECTOR_INFO } from "@/lib/constants";

interface InvestmentChartsProps {
  sectorData: Record<string, number>;
  growthData?: Array<{ month: string; investment: number }>;
}

const COLORS = {
  property: '#2196F3',
  it: '#9C27B0', 
  agriculture: '#4CAF50',
  energy: '#FF9800',
  textile: '#F44336'
};

const DEFAULT_GROWTH_DATA = [
  { month: 'Jan', investment: 200 },
  { month: 'Feb', investment: 350 },
  { month: 'Mar', investment: 280 },
  { month: 'Apr', investment: 450 },
  { month: 'May', investment: 380 },
  { month: 'Jun', investment: 520 }
];

export default function InvestmentCharts({ sectorData, growthData = DEFAULT_GROWTH_DATA }: InvestmentChartsProps) {
  const pieData = Object.entries(sectorData).map(([sector, value]) => ({
    name: SECTOR_INFO[sector as keyof typeof SECTOR_INFO]?.name || sector,
    value: value / 1000000, // Convert to millions for display
    color: COLORS[sector as keyof typeof COLORS] || '#666'
  }));

  return (
    <div className="grid md:grid-cols-2 gap-12">
      <Card className="bg-white border border-gray-200 shadow-lg" data-testid="sector-chart">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-pak-green">
            Sector-wise Investment Distribution
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: number) => [`PKR ${value.toFixed(0)}M`, "Investment"]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white border border-gray-200 shadow-lg" data-testid="growth-chart">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-pak-green">
            Monthly Investment Growth
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={growthData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip 
                  formatter={(value: number) => [`PKR ${value}M`, "Investment"]}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="investment" 
                  stroke="var(--pak-green)"
                  strokeWidth={3}
                  dot={{ fill: "var(--pak-green)", strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, stroke: "var(--pak-green)", strokeWidth: 2 }}
                  name="Investment (PKR Million)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
