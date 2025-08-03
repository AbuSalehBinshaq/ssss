import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import Sidebar from "@/components/sidebar";
import TopNavigation from "@/components/top-navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Plus, Edit, Trash2, Upload, X, Users } from "lucide-react";

const teamSchema = z.object({
  name: z.string().min(1, "اسم الفريق مطلوب"),
  nameEn: z.string().optional(),
  city: z.string().optional(),
  stadium: z.string().optional(),
  coach: z.string().optional(),
  foundedYear: z.number().optional(),
  description: z.string().optional(),
  logoUrl: z.string().optional(),
});

type TeamFormData = z.infer<typeof teamSchema>;

export default function TeamsManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>('');

  // Redirect to home if not authenticated
  const { data: teams, isLoading, error } = useQuery({
    queryKey: ["/api/teams"],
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

  const form = useForm<TeamFormData>({
    resolver: zodResolver(teamSchema),
    defaultValues: {
      name: '',
      nameEn: '',
      city: '',
      stadium: '',
      coach: '',
      foundedYear: undefined,
      description: '',
      logoUrl: '',
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: TeamFormData) => {
      const url = selectedTeam ? `/api/teams/${selectedTeam.id}` : '/api/teams';
      const method = selectedTeam ? 'PUT' : 'POST';
      return apiRequest(method, url, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/teams'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      toast({
        title: "نجح",
        description: selectedTeam ? "تم تحديث الفريق بنجاح" : "تم إضافة الفريق بنجاح",
      });
      setIsModalOpen(false);
      setSelectedTeam(null);
      setLogoPreview('');
      form.reset();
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
        description: "فشل في حفظ الفريق",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest('DELETE', `/api/teams/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/teams'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      toast({
        title: "نجح",
        description: "تم حذف الفريق بنجاح",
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
        description: "فشل في حذف الفريق",
        variant: "destructive",
      });
    },
  });

  const handleEdit = (team: any) => {
    setSelectedTeam(team);
    setLogoPreview(team.logoUrl || '');
    form.reset({
      name: team.name || '',
      nameEn: team.nameEn || '',
      city: team.city || '',
      stadium: team.stadium || '',
      coach: team.coach || '',
      foundedYear: team.foundedYear || undefined,
      description: team.description || '',
      logoUrl: team.logoUrl || '',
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

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const logoUrl = e.target?.result as string;
        setLogoPreview(logoUrl);
        form.setValue('logoUrl', logoUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = (data: TeamFormData) => {
    createMutation.mutate(data);
  };

  const openModal = () => {
    setSelectedTeam(null);
    setLogoPreview('');
    form.reset();
    setIsModalOpen(true);
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopNavigation title="إدارة الفرق" />
        
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl">إدارة فرق دوري روشن السعودي</CardTitle>
                <Button className="btn-primary" onClick={openModal}>
                  <Plus className="w-4 h-4 ml-2" />
                  إضافة فريق جديد
                </Button>
              </div>
            </CardHeader>
            
            <CardContent>
              {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[...Array(6)].map((_, i) => (
                    <Card key={i}>
                      <CardContent className="p-6">
                        <div className="text-center">
                          <Skeleton className="w-20 h-20 rounded-full mx-auto mb-4" />
                          <Skeleton className="h-6 w-32 mx-auto mb-2" />
                          <Skeleton className="h-4 w-24 mx-auto mb-2" />
                          <Skeleton className="h-4 w-28 mx-auto mb-4" />
                          <div className="flex justify-center space-x-2 space-x-reverse">
                            <Skeleton className="h-8 w-16" />
                            <Skeleton className="h-8 w-16" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : teams && teams.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {teams.map((team: any) => (
                    <Card key={team.id} className="hover:shadow-lg transition-shadow">
                      <CardContent className="p-6">
                        <div className="text-center">
                          {team.logoUrl ? (
                            <img 
                              src={team.logoUrl} 
                              alt={`شعار ${team.name}`} 
                              className="w-20 h-20 mx-auto rounded-full object-cover mb-4"
                            />
                          ) : (
                            <div className="w-20 h-20 mx-auto rounded-full bg-primary/10 flex items-center justify-center mb-4">
                              <Users className="w-10 h-10 text-primary" />
                            </div>
                          )}
                          
                          <h3 className="text-lg font-bold text-foreground mb-1">{team.name}</h3>
                          {team.city && (
                            <p className="text-sm text-muted-foreground mb-1">المدينة: {team.city}</p>
                          )}
                          {team.stadium && (
                            <p className="text-sm text-muted-foreground mb-1">الملعب: {team.stadium}</p>
                          )}
                          {team.coach && (
                            <p className="text-sm text-muted-foreground mb-1">المدرب: {team.coach}</p>
                          )}
                          {team.foundedYear && (
                            <p className="text-sm text-muted-foreground mb-4">التأسيس: {team.foundedYear}</p>
                          )}
                          
                          <div className="flex justify-center space-x-2 space-x-reverse">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleEdit(team)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleDelete(team.id)}
                              className="hover:bg-destructive/10 hover:text-destructive hover:border-destructive"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-foreground mb-2">لا توجد فرق مسجلة</h3>
                  <p className="text-muted-foreground mb-4">ابدأ بإضافة فريق جديد للدوري السعودي</p>
                  <Button className="btn-primary" onClick={openModal}>
                    <Plus className="w-4 h-4 ml-2" />
                    إضافة أول فريق
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      </div>

      {/* Team Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-2xl" dir="rtl">
          <DialogHeader>
            <DialogTitle>
              {selectedTeam ? 'تعديل الفريق' : 'إضافة فريق جديد'}
            </DialogTitle>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Logo Upload */}
              <div className="text-center">
                <FormLabel>شعار الفريق</FormLabel>
                <div className="mt-2">
                  {logoPreview ? (
                    <div className="relative inline-block">
                      <img
                        src={logoPreview}
                        alt="معاينة الشعار"
                        className="w-24 h-24 rounded-full object-cover mx-auto"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="absolute top-0 right-0 w-6 h-6 p-0 rounded-full"
                        onClick={() => {
                          setLogoPreview('');
                          form.setValue('logoUrl', '');
                        }}
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                  ) : (
                    <div className="w-24 h-24 mx-auto rounded-full bg-primary/10 flex items-center justify-center mb-4">
                      <Users className="w-12 h-12 text-primary" />
                    </div>
                  )}
                  
                  <div className="mt-4">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                      id="logo-upload"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => document.getElementById('logo-upload')?.click()}
                    >
                      <Upload className="w-4 h-4 ml-2" />
                      اختيار شعار
                    </Button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>اسم الفريق *</FormLabel>
                      <FormControl>
                        <Input placeholder="اسم الفريق" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="nameEn"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الاسم بالإنجليزية</FormLabel>
                      <FormControl>
                        <Input placeholder="Team Name in English" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="city"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>المدينة</FormLabel>
                      <FormControl>
                        <Input placeholder="مدينة الفريق" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="stadium"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الملعب</FormLabel>
                      <FormControl>
                        <Input placeholder="ملعب الفريق" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="coach"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>المدرب</FormLabel>
                      <FormControl>
                        <Input placeholder="مدرب الفريق" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="foundedYear"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>سنة التأسيس</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          placeholder="سنة التأسيس" 
                          {...field}
                          onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>وصف الفريق</FormLabel>
                    <FormControl>
                      <Input placeholder="نبذة عن الفريق..." {...field} />
                    </FormControl>
                    <FormMessage />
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
                  {createMutation.isPending ? 'جاري الحفظ...' : selectedTeam ? 'تحديث الفريق' : 'إضافة الفريق'}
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
              هل أنت متأكد من حذف هذا الفريق؟ سيتم حذف جميع البيانات المرتبطة به. لا يمكن التراجع عن هذا الإجراء.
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
