import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Trophy, 
  Users, 
  Calendar, 
  TrendingUp, 
  Globe, 
  Star,
  ArrowRight,
  Shield,
  Zap,
  BarChart3
} from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50" dir="rtl">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3 space-x-reverse">
              <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center">
                <Trophy className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">دوري روشن السعودي</h1>
                <p className="text-sm text-gray-600">منصة إدارة المحتوى الرياضي</p>
              </div>
            </div>
            <Button 
              onClick={() => window.location.href = '/api/login'}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              تسجيل الدخول
              <ArrowRight className="mr-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center">
          <Badge variant="secondary" className="mb-6 text-sm">
            <Star className="mr-1 h-3 w-3" />
            منصة إدارة المحتوى الرياضي المتقدمة
          </Badge>
          
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            لوحة تحكم إدارة 
            <span className="text-green-600 block">الدوري السعودي</span>
          </h1>
          
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
            منصة شاملة لإدارة المحتوى الرياضي تتيح لك إدارة الأخبار، الفرق، اللاعبين، المباريات، 
            والانتقالات بسهولة مع إحصائيات متقدمة ولوحة تحكم تفاعلية
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Button 
              size="lg" 
              onClick={() => window.location.href = '/api/login'}
              className="bg-green-600 hover:bg-green-700 text-white px-8 py-3"
            >
              <Shield className="mr-2 h-5 w-5" />
              البدء الآن
            </Button>
            <Button 
              variant="outline" 
              size="lg"
              className="px-8 py-3"
            >
              <BarChart3 className="mr-2 h-5 w-5" />
              عرض الميزات
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-2xl mx-auto">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">18</div>
              <div className="text-sm text-gray-600">فريق</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">306</div>
              <div className="text-sm text-gray-600">لاعب</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">34</div>
              <div className="text-sm text-gray-600">جولة</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">∞</div>
              <div className="text-sm text-gray-600">إمكانيات</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">ميزات متقدمة لإدارة المحتوى</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              كل ما تحتاجه لإدارة المحتوى الرياضي بطريقة احترافية ومنظمة
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                  <Globe className="h-6 w-6 text-green-600" />
                </div>
                <CardTitle>إدارة الأخبار</CardTitle>
                <CardDescription>
                  إنشاء وتحرير الأخبار الرياضية بمحرر نصوص متقدم مع دعم الصور والفيديو
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                  <Users className="h-6 w-6 text-blue-600" />
                </div>
                <CardTitle>إدارة الفرق واللاعبين</CardTitle>
                <CardDescription>
                  متابعة بيانات الفرق والعبين مع الإحصائيات التفصيلية والصور الرسمية
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                  <Calendar className="h-6 w-6 text-purple-600" />
                </div>
                <CardTitle>جدولة المباريات</CardTitle>
                <CardDescription>
                  إدارة جدول المباريات مع النتائج والأحداث المباشرة
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                  <TrendingUp className="h-6 w-6 text-orange-600" />
                </div>
                <CardTitle>الإحصائيات المتقدمة</CardTitle>
                <CardDescription>
                  تقارير شاملة وإحصائيات تفاعلية لتحليل الأداء
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-4">
                  <Zap className="h-6 w-6 text-red-600" />
                </div>
                <CardTitle>الانتقالات</CardTitle>
                <CardDescription>
                  متابعة انتقالات اللاعبين بين الأندية مع التفاصيل المالية
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
                  <Shield className="h-6 w-6 text-indigo-600" />
                </div>
                <CardTitle>نظام الصلاحيات</CardTitle>
                <CardDescription>
                  نظام أمان متقدم لإدارة صلاحيات المستخدمين والمحررين
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-green-600 to-green-700">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-white mb-6">
            ابدأ في إدارة المحتوى الرياضي اليوم
          </h2>
          <p className="text-green-100 text-lg mb-8 max-w-2xl mx-auto">
            انضم إلى منصة إدارة المحتوى الرياضي الأكثر تقدماً في المنطقة
          </p>
          <Button 
            size="lg" 
            onClick={() => window.location.href = '/api/login'}
            className="bg-white text-green-600 hover:bg-gray-100 px-8 py-3"
          >
            <Trophy className="mr-2 h-5 w-5" />
            تسجيل الدخول الآن
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-3 space-x-reverse mb-6">
              <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center">
                <Trophy className="h-4 w-4 text-white" />
              </div>
              <h3 className="text-xl font-bold">دوري روشن السعودي</h3>
            </div>
            <p className="text-gray-400 mb-6">
              منصة إدارة المحتوى الرياضي المتقدمة - جميع الحقوق محفوظة
            </p>
            <div className="text-sm text-gray-500">
              تم التطوير بـ React + Node.js + PostgreSQL
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}