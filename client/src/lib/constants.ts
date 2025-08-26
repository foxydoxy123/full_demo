export const SECTOR_INFO = {
  property: {
    name: "Property Development",
    description: "Invest in residential and commercial real estate projects across Pakistan",
    icon: "🏗️",
  },
  it: {
    name: "Information Technology",
    description: "Support Pakistan's growing tech sector with innovative software and hardware projects",
    icon: "💻",
  },
  agriculture: {
    name: "Agriculture",
    description: "Modernize Pakistan's agricultural sector with sustainable farming initiatives",
    icon: "🌾",
  },
  energy: {
    name: "Energy",
    description: "Power Pakistan's future with renewable and traditional energy projects",
    icon: "⚡",
  },
  textile: {
    name: "Textile",
    description: "Strengthen Pakistan's textile industry with modern manufacturing facilities",
    icon: "🧵",
  },
  tourism: {
    name: "Tourism & Hospitality",
    description: "Develop Pakistan's tourism potential with hotels, resorts, and cultural attractions",
    icon: "🏨",
  },
} as const;

export const formatCurrency = (amount: string | number) => {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (num >= 1000000000) {
    return `PKR ${(num / 1000000000).toFixed(1)}B`;
  } else if (num >= 1000000) {
    return `PKR ${(num / 1000000).toFixed(0)}M`;
  } else if (num >= 1000) {
    return `PKR ${(num / 1000).toFixed(0)}K`;
  }
  return `PKR ${num.toFixed(0)}`;
};