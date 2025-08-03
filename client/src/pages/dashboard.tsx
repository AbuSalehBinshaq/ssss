import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Sidebar from "@/components/sidebar";
import TopNavigation from "@/components/top-navigation";
import StatsCards from "@/components/stats-cards";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Plus, 
  CalendarPlus, 
  UserPlus, 
  Eye, 
  Edit, 
  Trash2,
  ChevronLeft,
  BarChart3,
  TrendingUp
} from "lucide-react";

export default function Dashboard() {
  const { toast } = useToast();

  // Redirect to home if not authenticated
  const { data: stats, isLoading: statsLoading, error: statsError } = useQuery({
    queryKey: ["/api/dashboard/stats"],
    retry: false,
  });

  const { data: articles, isLoading: articlesLoading } = useQuery({
    queryKey: ["/api/articles"],
    retry: false,
  });

  const { data: teams, isLoading: teamsLoading } = useQuery({
    queryKey: ["/api/teams"],
    retry: false,
  });

  useEffect(() => {
    if (statsError && isUnauthorizedError(statsError as Error)) {
      toast({
        title: "غير مصرح",
        description: "تم تسجيل خروجك. جاري إعادة تسجيل الدخول...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [statsError, toast]);

  if (statsLoading) {
    return (
      <div className="flex h-screen bg-gray-50">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <TopNavigation title="لوحة التحكم الرئيسية" />
          <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[...Array(4)].map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <Skeleton className="h-20 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          </main>
        </div>
      </div>
    );
  }

  const quickActions = [
    {
      title: "إضافة خبر جديد",
      description: "انشر آخر الأخبار الرياضية",
      icon: Plus,
      iconBg: "bg-primary/10",
      iconColor: "text-primary",
      href: "/news"
    },
    {
      title: "إضافة مباراة",
      description: "جدولة مباراة جديدة",
      icon: CalendarPlus,
      iconBg: "bg-secondary/10",
      iconColor: "text-secondary",
      href: "/matches"
    },
    {
      title: "إضافة لاعب",
      description: "تسجيل لاعب جديد",
      icon: UserPlus,
      iconBg: "bg-success/10",
      iconColor: "text-success",
      href: "/players"
    }
  ];

  const recentActivities = [
    {
      title: "تم إضافة خبر جديد",
      description: '"الهلال يتوج بطلاً للدوري السعودي"',
      time: "منذ 5 دقائق - بواسطة أحمد محمد",
      icon: Plus,
      iconBg: "bg-primary/10",
      iconColor: "text-primary"
    },
    {
      title: "تم إضافة لاعب جديد",
      description: "محمد الشهراني - نادي الهلال",
      time: "منذ 15 دقيقة - بواسطة خالد العتيبي",
      icon: UserPlus,
      iconBg: "bg-success/10",
      iconColor: "text-success"
    },
    {
      title: "تم تحديث نتيجة مباراة",
      description: "الهلال 2-1 النصر",
      time: "منذ 30 دقيقة - بواسطة سالم الدوسري",
      icon: Edit,
      iconBg: "bg-warning/10",
      iconColor: "text-warning"
    }
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopNavigation title="لوحة التحكم الرئيسية" />
        
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6">
          {/* Stats Cards */}
          {stats && <StatsCards stats={stats} />}

          {/* Main Dashboard Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* News Management Section */}
            <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-border">
              <div className="p-6 border-b border-border">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-foreground">إدارة الأخبار</h2>
                  <Button className="btn-primary">
                    <Plus className="w-4 h-4 ml-2" />
                    خبر جديد
                  </Button>
                </div>
              </div>
              
              <div className="p-6">
                {/* News Filters */}
                <div className="flex flex-wrap gap-3 mb-6">
                  <select className="px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary">
                    <option>جميع التصنيفات</option>
                    <option>دوري روشن السعودي</option>
                    <option>الدوريات الأوروبية</option>
                    <option>المنتخبات</option>
                    <option>انتقالات</option>
                  </select>
                  
                  <select className="px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary">
                    <option>جميع الحالات</option>
                    <option>منشور</option>
                    <option>مسودة</option>
                    <option>مؤجل</option>
                  </select>
                  
                  <input 
                    type="date" 
                    className="px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                
                {/* News Table */}
                <div className="overflow-x-auto" dir="rtl">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-right py-3 px-4 font-medium text-muted-foreground">عنوان الخبر</th>
                        <th className="text-right py-3 px-4 font-medium text-muted-foreground">التصنيف</th>
                        <th className="text-right py-3 px-4 font-medium text-muted-foreground">الحالة</th>
                        <th className="text-right py-3 px-4 font-medium text-muted-foreground">المشاهدات</th>
                        <th className="text-right py-3 px-4 font-medium text-muted-foreground">تاريخ النشر</th>
                        <th className="text-right py-3 px-4 font-medium text-muted-foreground">الإجراءات</th>
                      </tr>
                    </thead>
                    <tbody>
                      {articlesLoading ? (
                        [...Array(3)].map((_, i) => (
                          <tr key={i} className="border-b border-border">
                            <td className="py-4 px-4">
                              <Skeleton className="h-8 w-full" />
                            </td>
                            <td className="py-4 px-4">
                              <Skeleton className="h-6 w-16" />
                            </td>
                            <td className="py-4 px-4">
                              <Skeleton className="h-6 w-16" />
                            </td>
                            <td className="py-4 px-4">
                              <Skeleton className="h-4 w-12" />
                            </td>
                            <td className="py-4 px-4">
                              <Skeleton className="h-4 w-20" />
                            </td>
                            <td className="py-4 px-4">
                              <Skeleton className="h-8 w-24" />
                            </td>
                          </tr>
                        ))
                      ) : articles && articles.length > 0 ? (
                        articles.slice(0, 5).map((article: any) => (
                          <tr key={article.id} className="border-b border-border hover:bg-accent/50">
                            <td className="py-4 px-4">
                              <div className="flex items-center space-x-3 space-x-reverse">
                                {article.featuredImageUrl && (
                                  <img 
                                    src={article.featuredImageUrl} 
                                    alt="صورة الخبر" 
                                    className="w-12 h-8 object-cover rounded"
                                  />
                                )}
                                <div>
                                  <p className="font-medium text-foreground">{article.title}</p>
                                  <p className="text-sm text-muted-foreground">بواسطة: {article.author?.firstName}</p>
                                </div>
                              </div>
                            </td>
                            <td className="py-4 px-4">
                              <Badge variant="secondary">{article.category}</Badge>
                            </td>
                            <td className="py-4 px-4">
                              <Badge variant={article.status === 'published' ? 'default' : 'outline'}>
                                {article.status === 'published' ? 'منشور' : article.status === 'draft' ? 'مسودة' : 'مؤجل'}
                              </Badge>
                            </td>
                            <td className="py-4 px-4 text-foreground">{article.viewCount || 0}</td>
                            <td className="py-4 px-4 text-foreground">
                              {article.publishedAt ? new Date(article.publishedAt).toLocaleDateString('ar-SA') : '-'}
                            </td>
                            <td className="py-4 px-4">
                              <div className="flex items-center space-x-2 space-x-reverse">
                                <Button variant="ghost" size="sm">
                                  <Edit className="w-4 h-4" />
                                </Button>
                                <Button variant="ghost" size="sm">
                                  <Eye className="w-4 h-4" />
                                </Button>
                                <Button variant="ghost" size="sm">
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-muted-foreground">
                            لا توجد أخبار حاليا
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                
                {/* Pagination */}
                <div className="flex items-center justify-between mt-6">
                  <p className="text-sm text-muted-foreground">
                    عرض 1-5 من أصل {articles?.length || 0} خبر
                  </p>
                  <div className="flex items-center space-x-2 space-x-reverse">
                    <Button variant="outline" size="sm">السابق</Button>
                    <Button variant="default" size="sm">1</Button>
                    <Button variant="outline" size="sm">2</Button>
                    <Button variant="outline" size="sm">3</Button>
                    <Button variant="outline" size="sm">التالي</Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions & Activity */}
            <div className="space-y-6">
              {/* Quick Actions */}
              <Card>
                <CardHeader>
                  <CardTitle>إجراءات سريعة</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {quickActions.map((action, index) => {
                    const Icon = action.icon;
                    
                    return (
                      <Button
                        key={index}
                        variant="ghost"
                        className="w-full justify-between p-4 h-auto"
                        onClick={() => window.location.href = action.href}
                      >
                        <div className="flex items-center space-x-3 space-x-reverse">
                          <div className={`w-10 h-10 ${action.iconBg} rounded-lg flex items-center justify-center`}>
                            <Icon className={`w-5 h-5 ${action.iconColor}`} />
                          </div>
                          <div className="text-right">
                            <p className="font-medium text-foreground">{action.title}</p>
                            <p className="text-sm text-muted-foreground">{action.description}</p>
                          </div>
                        </div>
                        <ChevronLeft className="w-4 h-4 text-muted-foreground" />
                      </Button>
                    );
                  })}
                </CardContent>
              </Card>

              {/* Saudi League Teams */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>فرق دوري روشن السعودي</CardTitle>
                    <span className="text-sm text-muted-foreground">{teams?.length || 0} فريق</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4">
                    {teamsLoading ? (
                      [...Array(6)].map((_, i) => (
                        <div key={i} className="text-center">
                          <Skeleton className="w-12 h-12 rounded-full mx-auto" />
                          <Skeleton className="h-3 w-16 mx-auto mt-2" />
                        </div>
                      ))
                    ) : teams ? (
                      teams.slice(0, 6).map((team: any) => (
                        <div key={team.id} className="text-center">
                          {team.logoUrl ? (
                            <img 
                              src={team.logoUrl} 
                              alt={`شعار ${team.name}`} 
                              className="w-12 h-12 mx-auto rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-12 h-12 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
                              <span className="text-primary font-bold text-sm">
                                {team.name?.charAt(0) || 'ف'}
                              </span>
                            </div>
                          )}
                          <p className="text-xs mt-2 text-foreground">{team.name}</p>
                        </div>
                      ))
                    ) : (
                      <div className="col-span-3 text-center text-muted-foreground">
                        لا توجد فرق مسجلة
                      </div>
                    )}
                  </div>
                  
                  <Button 
                    variant="outline" 
                    className="w-full mt-4"
                    onClick={() => window.location.href = '/teams'}
                  >
                    عرض جميع الفرق
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Analytics and Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Analytics Chart */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>إحصائيات المشاهدات</CardTitle>
                  <select className="text-sm border border-border rounded px-3 py-1 focus:outline-none focus:ring-2 focus:ring-primary">
                    <option>آخر 7 أيام</option>
                    <option>آخر 30 يوم</option>
                    <option>آخر 3 أشهر</option>
                  </select>
                </div>
              </CardHeader>
              <CardContent>
                {/* Placeholder for chart */}
                <div className="h-64 bg-accent/50 rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <BarChart3 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">رسم بياني لإحصائيات المشاهدات</p>
                    <p className="text-sm text-muted-foreground mt-2">سيتم عرض الرسم البياني هنا</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-4 mt-6">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-primary">1,247</p>
                    <p className="text-xs text-muted-foreground">متوسط يومي</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-secondary">3,891</p>
                    <p className="text-xs text-muted-foreground">أعلى مشاهدات</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-success">+23%</p>
                    <p className="text-xs text-muted-foreground">نمو شهري</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>النشاط الأخير</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentActivities.map((activity, index) => {
                    const Icon = activity.icon;
                    
                    return (
                      <div key={index} className="flex items-center space-x-4 space-x-reverse pb-4 border-b border-border last:border-b-0">
                        <div className={`w-10 h-10 ${activity.iconBg} rounded-full flex items-center justify-center flex-shrink-0`}>
                          <Icon className={`w-4 h-4 ${activity.iconColor}`} />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-foreground">{activity.title}</p>
                          <p className="text-xs text-muted-foreground">{activity.description}</p>
                          <p className="text-xs text-muted-foreground">{activity.time}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
                
                <Button variant="outline" className="w-full mt-4">
                  عرض جميع الأنشطة
                </Button>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
