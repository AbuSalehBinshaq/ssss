import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import Sidebar from "@/components/sidebar";
import TopNavigation from "@/components/top-navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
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
import { Plus, Edit, Trash2, Shield, User, Search, Filter } from "lucide-react";

const userSchema = z.object({
  email: z.string().email("البريد الإلكتروني غير صحيح").optional(),
  firstName: z.string().min(1, "الاسم الأول مطلوب").optional(),
  lastName: z.string().optional(),
  role: z.enum(['admin', 'editor']),
  isActive: z.boolean().default(true),
});

type UserFormData = z.infer<typeof userSchema>;

export default function UsersManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    role: '',
    status: '',
    search: ''
  });

  // Mock users data since we don't have a users API endpoint yet
  const mockUsers = [
    {
      id: '1',
      firstName: 'أحمد',
      lastName: 'محمد',
      email: 'ahmed@example.com',
      role: 'admin',
      isActive: true,
      createdAt: '2024-01-15T10:00:00Z',
      profileImageUrl: null
    },
    {
      id: '2',
      firstName: 'خالد',
      lastName: 'العتيبي',
      email: 'khalid@example.com',
      role: 'editor',
      isActive: true,
      createdAt: '2024-01-10T14:30:00Z',
      profileImageUrl: null
    },
    {
      id: '3',
      firstName: 'سالم',
      lastName: 'الدوسري',
      email: 'salem@example.com',
      role: 'editor',
      isActive: false,
      createdAt: '2024-01-05T09:15:00Z',
      profileImageUrl: null
    }
  ];

  // Redirect to home if not authenticated
  useEffect(() => {
    if (currentUser && currentUser.role !== 'admin') {
      toast({
        title: "غير مصرح",
        description: "ليس لديك صلاحية للوصول لإدارة المستخدمين",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/";
      }, 1000);
      return;
    }
  }, [currentUser, toast]);

  const form = useForm<UserFormData>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      email: '',
      firstName: '',
      lastName: '',
      role: 'editor',
      isActive: true,
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: UserFormData) => {
      // In a real implementation, this would call the users API
      await new Promise(resolve => setTimeout(resolve, 1000));
      return data;
    },
    onSuccess: () => {
      toast({
        title: "نجح",
        description: selectedUser ? "تم تحديث المستخدم بنجاح" : "تم إضافة المستخدم بنجاح",
      });
      setIsModalOpen(false);
      setSelectedUser(null);
      form.reset();
    },
    onError: (error) => {
      toast({
        title: "خطأ",
        description: "فشل في حفظ المستخدم",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      // In a real implementation, this would call the users API
      await new Promise(resolve => setTimeout(resolve, 500));
      return id;
    },
    onSuccess: () => {
      toast({
        title: "نجح",
        description: "تم حذف المستخدم بنجاح",
      });
    },
    onError: (error) => {
      toast({
        title: "خطأ",
        description: "فشل في حذف المستخدم",
        variant: "destructive",
      });
    },
  });

  const toggleUserStatus = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      // In a real implementation, this would call the users API
      await new Promise(resolve => setTimeout(resolve, 500));
      return { id, isActive };
    },
    onSuccess: () => {
      toast({
        title: "نجح",
        description: "تم تحديث حالة المستخدم بنجاح",
      });
    },
    onError: (error) => {
      toast({
        title: "خطأ",
        description: "فشل في تحديث حالة المستخدم",
        variant: "destructive",
      });
    },
  });

  const handleEdit = (user: any) => {
    setSelectedUser(user);
    form.reset({
      email: user.email || '',
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      role: user.role || 'editor',
      isActive: user.isActive ?? true,
    });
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

  const handleToggleStatus = (id: string, currentStatus: boolean) => {
    toggleUserStatus.mutate({ id, isActive: !currentStatus });
  };

  const onSubmit = (data: UserFormData) => {
    createMutation.mutate(data);
  };

  const openModal = () => {
    setSelectedUser(null);
    form.reset();
    setIsModalOpen(true);
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin':
        return <Badge variant="destructive">مدير النظام</Badge>;
      case 'editor':
        return <Badge variant="secondary">محرر المحتوى</Badge>;
      default:
        return <Badge variant="outline">{role}</Badge>;
    }
  };

  const getStatusBadge = (isActive: boolean) => {
    return isActive ? 
      <Badge variant="default">نشط</Badge> : 
      <Badge variant="outline">معطل</Badge>;
  };

  const filteredUsers = mockUsers.filter((user: any) => {
    const matchesSearch = !filters.search || 
      user.firstName?.toLowerCase().includes(filters.search.toLowerCase()) ||
      user.lastName?.toLowerCase().includes(filters.search.toLowerCase()) ||
      user.email?.toLowerCase().includes(filters.search.toLowerCase());
    const matchesRole = !filters.role || user.role === filters.role;
    const matchesStatus = !filters.status || 
      (filters.status === 'active' && user.isActive) ||
      (filters.status === 'inactive' && !user.isActive);
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  if (currentUser && currentUser.role !== 'admin') {
    return (
      <div className="flex h-screen bg-gray-50">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <TopNavigation title="إدارة المستخدمين" />
          <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6">
            <Card>
              <CardContent className="p-12 text-center">
                <Shield className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">غير مصرح بالوصول</h3>
                <p className="text-muted-foreground">تحتاج إلى صلاحيات مدير النظام للوصول لهذه الصفحة</p>
              </CardContent>
            </Card>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopNavigation title="إدارة المستخدمين" />
        
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl">إدارة المستخدمين والصلاحيات</CardTitle>
                <Button className="btn-primary" onClick={openModal}>
                  <Plus className="w-4 h-4 ml-2" />
                  إضافة مستخدم جديد
                </Button>
              </div>
            </CardHeader>
            
            <CardContent>
              {/* Filters */}
              <div className="flex flex-wrap gap-4 mb-6" dir="rtl">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="البحث في المستخدمين..."
                    value={filters.search}
                    onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                    className="pr-10"
                  />
                </div>
                
                <Select 
                  value={filters.role} 
                  onValueChange={(value) => setFilters(prev => ({ ...prev, role: value }))}
                >
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="جميع الأدوار" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">جميع الأدوار</SelectItem>
                    <SelectItem value="admin">مدير النظام</SelectItem>
                    <SelectItem value="editor">محرر المحتوى</SelectItem>
                  </SelectContent>
                </Select>
                
                <Select 
                  value={filters.status} 
                  onValueChange={(value) => setFilters(prev => ({ ...prev, status: value }))}
                >
                  <SelectTrigger className="w-[120px]">
                    <SelectValue placeholder="جميع الحالات" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">جميع الحالات</SelectItem>
                    <SelectItem value="active">نشط</SelectItem>
                    <SelectItem value="inactive">معطل</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Users Table */}
              <div className="overflow-x-auto" dir="rtl">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-right py-3 px-4 font-medium text-muted-foreground">المستخدم</th>
                      <th className="text-right py-3 px-4 font-medium text-muted-foreground">البريد الإلكتروني</th>
                      <th className="text-right py-3 px-4 font-medium text-muted-foreground">الدور</th>
                      <th className="text-right py-3 px-4 font-medium text-muted-foreground">الحالة</th>
                      <th className="text-right py-3 px-4 font-medium text-muted-foreground">تاريخ الانضمام</th>
                      <th className="text-right py-3 px-4 font-medium text-muted-foreground">الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.length > 0 ? (
                      filteredUsers.map((user: any) => (
                        <tr key={user.id} className="border-b border-border hover:bg-accent/50">
                          <td className="py-4 px-4">
                            <div className="flex items-center space-x-3 space-x-reverse">
                              {user.profileImageUrl ? (
                                <img 
                                  src={user.profileImageUrl} 
                                  alt="صورة المستخدم" 
                                  className="w-10 h-10 rounded-full object-cover"
                                />
                              ) : (
                                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                                  <User className="w-5 h-5 text-primary" />
                                </div>
                              )}
                              <div>
                                <p className="font-medium text-foreground">
                                  {user.firstName} {user.lastName}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                  {user.id === currentUser?.id && "(أنت)"}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4 text-foreground">{user.email}</td>
                          <td className="py-4 px-4">
                            {getRoleBadge(user.role)}
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center space-x-2 space-x-reverse">
                              {getStatusBadge(user.isActive)}
                              <Switch
                                checked={user.isActive}
                                onCheckedChange={() => handleToggleStatus(user.id, user.isActive)}
                                disabled={user.id === currentUser?.id || toggleUserStatus.isPending}
                              />
                            </div>
                          </td>
                          <td className="py-4 px-4 text-foreground">
                            {new Date(user.createdAt).toLocaleDateString('ar-SA')}
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center space-x-2 space-x-reverse">
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => handleEdit(user)}
                                className="hover:bg-primary/10 hover:text-primary"
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => handleDelete(user.id)}
                                disabled={user.id === currentUser?.id}
                                className="hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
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
                            <p className="text-lg font-medium">لا توجد مستخدمين</p>
                            <p className="text-sm">لم يتم العثور على مستخدمين يطابقون معايير البحث</p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {filteredUsers.length > 0 && (
                <div className="flex items-center justify-between mt-6" dir="rtl">
                  <p className="text-sm text-muted-foreground">
                    عرض {filteredUsers.length} من أصل {mockUsers.length} مستخدم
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

      {/* User Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-2xl" dir="rtl">
          <DialogHeader>
            <DialogTitle>
              {selectedUser ? 'تعديل المستخدم' : 'إضافة مستخدم جديد'}
            </DialogTitle>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الاسم الأول</FormLabel>
                      <FormControl>
                        <Input placeholder="الاسم الأول" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="lastName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الاسم الأخير</FormLabel>
                      <FormControl>
                        <Input placeholder="الاسم الأخير" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>البريد الإلكتروني</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="البريد الإلكتروني" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الدور</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر الدور" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="admin">مدير النظام</SelectItem>
                          <SelectItem value="editor">محرر المحتوى</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="isActive"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">تفعيل المستخدم</FormLabel>
                      <p className="text-sm text-muted-foreground">
                        السماح للمستخدم بتسجيل الدخول واستخدام النظام
                      </p>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <div className="flex items-center justify-end space-x-3 space-x-reverse pt-6 border-t border-border">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
                >
                  إلغاء
                </Button>
                <Button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="btn-primary"
                >
                  {createMutation.isPending ? 'جاري الحفظ...' : selectedUser ? 'تحديث المستخدم' : 'إضافة المستخدم'}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle>تأكيد الحذف</AlertDialogTitle>
            <AlertDialogDescription>
              هل أنت متأكد من حذف هذا المستخدم؟ سيتم حذف جميع البيانات المرتبطة به. لا يمكن التراجع عن هذا الإجراء.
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
