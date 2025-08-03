import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import Sidebar from "@/components/sidebar";
import TopNavigation from "@/components/top-navigation";
import NewsModal from "@/components/news-modal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Plus, Search, Edit, Eye, Trash2, Filter } from "lucide-react";

export default function NewsManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    status: '',
    category: '',
    search: ''
  });

  // Redirect to home if not authenticated
  const { data: articles, isLoading, error } = useQuery({
    queryKey: ["/api/articles", filters.status, filters.category],
    retry: false,
  });

  useEffect(() => {
    if (error && isUnauthorizedError(error as Error)) {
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
  }, [error, toast]);

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest('DELETE', `/api/articles/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/articles'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      toast({
        title: "نجح",
        description: "تم حذف الخبر بنجاح",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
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
      toast({
        title: "خطأ",
        description: "فشل في حذف الخبر",
        variant: "destructive",
      });
    },
  });

  const handleEdit = (article: any) => {
    setSelectedArticle(article);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    setDeleteId(id);
  };

  const confirmDelete = () => {
    if (deleteId) {
      deleteMutation.mutate(deleteId);
      setDeleteId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'published':
        return <Badge variant="default">منشور</Badge>;
      case 'draft':
        return <Badge variant="outline">مسودة</Badge>;
      case 'scheduled':
        return <Badge variant="secondary">مؤجل</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getCategoryLabel = (category: string) => {
    const categories: Record<string, string> = {
      'saudi-league': 'دوري روشن السعودي',
      'european': 'الدوريات الأوروبية',
      'national-teams': 'المنتخبات',
      'transfers': 'الانتقالات',
      'local-news': 'أخبار محلية',
      'international': 'أخبار دولية',
    };
    return categories[category] || category;
  };

  const filteredArticles = articles?.filter((article: any) => {
    const matchesSearch = !filters.search || 
      article.title?.toLowerCase().includes(filters.search.toLowerCase());
    const matchesStatus = !filters.status || article.status === filters.status;
    const matchesCategory = !filters.category || article.category === filters.category;
    
    return matchesSearch && matchesStatus && matchesCategory;
  }) || [];

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopNavigation title="إدارة الأخبار" />
        
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl">إدارة الأخبار والمقالات</CardTitle>
                <Button 
                  className="btn-primary"
                  onClick={() => {
                    setSelectedArticle(null);
                    setIsModalOpen(true);
                  }}
                >
                  <Plus className="w-4 h-4 ml-2" />
                  خبر جديد
                </Button>
              </div>
            </CardHeader>
            
            <CardContent>
              {/* Filters */}
              <div className="flex flex-wrap gap-4 mb-6" dir="rtl">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="البحث في الأخبار..."
                    value={filters.search}
                    onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                    className="pr-10"
                  />
                </div>
                
                <Select 
                  value={filters.status} 
                  onValueChange={(value) => setFilters(prev => ({ ...prev, status: value }))}
                >
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="جميع الحالات" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">جميع الحالات</SelectItem>
                    <SelectItem value="published">منشور</SelectItem>
                    <SelectItem value="draft">مسودة</SelectItem>
                    <SelectItem value="scheduled">مؤجل</SelectItem>
                  </SelectContent>
                </Select>
                
                <Select 
                  value={filters.category} 
                  onValueChange={(value) => setFilters(prev => ({ ...prev, category: value }))}
                >
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="جميع التصنيفات" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">جميع التصنيفات</SelectItem>
                    <SelectItem value="saudi-league">دوري روشن السعودي</SelectItem>
                    <SelectItem value="european">الدوريات الأوروبية</SelectItem>
                    <SelectItem value="national-teams">المنتخبات</SelectItem>
                    <SelectItem value="transfers">الانتقالات</SelectItem>
                    <SelectItem value="local-news">أخبار محلية</SelectItem>
                    <SelectItem value="international">أخبار دولية</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Articles Table */}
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
                    {isLoading ? (
                      [...Array(5)].map((_, i) => (
                        <tr key={i} className="border-b border-border">
                          <td className="py-4 px-4">
                            <div className="flex items-center space-x-3 space-x-reverse">
                              <Skeleton className="w-12 h-8 rounded" />
                              <div className="space-y-1">
                                <Skeleton className="h-4 w-48" />
                                <Skeleton className="h-3 w-32" />
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4"><Skeleton className="h-6 w-16" /></td>
                          <td className="py-4 px-4"><Skeleton className="h-6 w-16" /></td>
                          <td className="py-4 px-4"><Skeleton className="h-4 w-12" /></td>
                          <td className="py-4 px-4"><Skeleton className="h-4 w-20" /></td>
                          <td className="py-4 px-4"><Skeleton className="h-8 w-24" /></td>
                        </tr>
                      ))
                    ) : filteredArticles.length > 0 ? (
                      filteredArticles.map((article: any) => (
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
                                <p className="font-medium text-foreground line-clamp-2">{article.title}</p>
                                <p className="text-sm text-muted-foreground">
                                  {article.author?.firstName && `بواسطة: ${article.author.firstName} ${article.author.lastName || ''}`}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <Badge variant="secondary">{getCategoryLabel(article.category)}</Badge>
                          </td>
                          <td className="py-4 px-4">
                            {getStatusBadge(article.status)}
                          </td>
                          <td className="py-4 px-4 text-foreground">{article.viewCount || 0}</td>
                          <td className="py-4 px-4 text-foreground">
                            {article.publishedAt ? new Date(article.publishedAt).toLocaleDateString('ar-SA') : 
                             article.createdAt ? new Date(article.createdAt).toLocaleDateString('ar-SA') : '-'}
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center space-x-2 space-x-reverse">
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => handleEdit(article)}
                                className="hover:bg-primary/10 hover:text-primary"
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm"
                                className="hover:bg-secondary/10 hover:text-secondary"
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => handleDelete(article.id)}
                                className="hover:bg-destructive/10 hover:text-destructive"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-muted-foreground">
                          <div className="flex flex-col items-center">
                            <Filter className="w-12 h-12 text-muted-foreground mb-4" />
                            <p className="text-lg font-medium">لا توجد أخبار</p>
                            <p className="text-sm">لم يتم العثور على أخبار تطابق معايير البحث</p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {filteredArticles.length > 0 && (
                <div className="flex items-center justify-between mt-6" dir="rtl">
                  <p className="text-sm text-muted-foreground">
                    عرض {Math.min(filteredArticles.length, 10)} من أصل {filteredArticles.length} خبر
                  </p>
                  <div className="flex items-center space-x-2 space-x-reverse">
                    <Button variant="outline" size="sm">السابق</Button>
                    <Button variant="default" size="sm">1</Button>
                    <Button variant="outline" size="sm">التالي</Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      </div>

      {/* News Modal */}
      <NewsModal 
        open={isModalOpen}
        onOpenChange={(open) => {
          setIsModalOpen(open);
          if (!open) setSelectedArticle(null);
        }}
        article={selectedArticle}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle>تأكيد الحذف</AlertDialogTitle>
            <AlertDialogDescription>
              هل أنت متأكد من حذف هذا الخبر؟ لا يمكن التراجع عن هذا الإجراء.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>إلغاء</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="btn-destructive">
              حذف
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
