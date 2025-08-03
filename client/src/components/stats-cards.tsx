import { Card, CardContent } from "@/components/ui/card";
import { Newspaper, Eye, Users, User } from "lucide-react";

interface StatsCardsProps {
  stats: {
    totalNews: number;
    dailyViews: number;
    totalTeams: number;
    activePlayers: number;
  };
}

export default function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    {
      title: "إجمالي الأخبار",
      value: stats.totalNews.toLocaleString('ar-SA'),
      change: "+12% من الشهر الماضي",
      changeType: "increase",
      icon: Newspaper,
      iconBg: "bg-primary/10",
      iconColor: "text-primary"
    },
    {
      title: "المشاهدات اليومية",
      value: stats.dailyViews.toLocaleString('ar-SA'),
      change: "+8% من أمس",
      changeType: "increase",
      icon: Eye,
      iconBg: "bg-secondary/10",
      iconColor: "text-secondary"
    },
    {
      title: "الفرق المسجلة",
      value: stats.totalTeams.toString(),
      change: "دوري روشن السعودي",
      changeType: "neutral",
      icon: Users,
      iconBg: "bg-success/10",
      iconColor: "text-success"
    },
    {
      title: "اللاعبين النشطين",
      value: stats.activePlayers.toLocaleString('ar-SA'),
      change: "+3 انضمامات جديدة",
      changeType: "increase",
      icon: User,
      iconBg: "bg-warning/10",
      iconColor: "text-warning"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8" dir="rtl">
      {cards.map((card, index) => {
        const Icon = card.icon;
        
        return (
          <Card key={index} className="card-stats">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{card.title}</p>
                  <p className="text-2xl font-bold text-foreground">{card.value}</p>
                  <p className={`text-xs ${
                    card.changeType === 'increase' ? 'text-success' : 
                    card.changeType === 'decrease' ? 'text-destructive' : 
                    'text-muted-foreground'
                  }`}>
                    {card.change}
                  </p>
                </div>
                <div className={`w-12 h-12 ${card.iconBg} rounded-lg flex items-center justify-center`}>
                  <Icon className={`w-6 h-6 ${card.iconColor}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
