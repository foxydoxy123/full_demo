import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  icon: LucideIcon;
  value: number;
  label: string;
  prefix?: string;
  suffix?: string;
  color?: "green" | "blue" | "orange" | "purple";
  delay?: number;
}

export default function StatCard({
  icon: Icon,
  value,
  label,
  prefix = "",
  suffix = "",
  color = "green",
  delay = 0
}: StatCardProps) {
  const [animatedValue, setAnimatedValue] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      const duration = 2000;
      const increment = value / (duration / 16);
      let current = 0;

      const animate = () => {
        current += increment;
        if (current < value) {
          setAnimatedValue(Math.floor(current));
          requestAnimationFrame(animate);
        } else {
          setAnimatedValue(value);
        }
      };

      animate();
    }, delay);

    return () => clearTimeout(timer);
  }, [value, delay]);

  const getColorClasses = (color: string) => {
    switch (color) {
      case "blue":
        return "bg-blue-600";
      case "orange":
        return "bg-orange-500";
      case "purple":
        return "bg-purple-600";
      default:
        return "bg-pak-green";
    }
  };

  const formatValue = (num: number) => {
    if (suffix === "%" || num < 1000) return num.toString();
    if (num >= 1000000000) return `${(num / 1000000000).toFixed(1)}B`;
    if (num >= 1000000) return `${(num / 1000000).toFixed(0)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(0)}K`;
    return num.toString();
  };

  return (
    <Card className="bg-white shadow-sm hover:shadow-md transition-all duration-300 animate-fade-in" data-testid={`stat-card-${label.toLowerCase().replace(/\s+/g, '-')}`}>
      <CardContent className="p-8 text-center">
        <div className={`w-16 h-16 ${getColorClasses(color)} rounded-full flex items-center justify-center mx-auto mb-4`}>
          <Icon className="text-white text-2xl" size={24} />
        </div>
        <h3 className="text-3xl font-bold text-pak-green mb-2 animate-counter" data-testid={`stat-value-${label.toLowerCase().replace(/\s+/g, '-')}`}>
          {prefix}{formatValue(animatedValue)}{suffix}
        </h3>
        <p className="text-gray-600 font-medium" data-testid={`stat-label-${label.toLowerCase().replace(/\s+/g, '-')}`}>
          {label}
        </p>
      </CardContent>
    </Card>
  );
}
