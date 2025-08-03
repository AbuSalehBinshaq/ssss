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
import { Badge } from "@/components/ui/badge";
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
import { Plus, Edit, Trash2, Upload, X, User, Search, Filter } from "lucide-react";

const playerSchema = z.object({
  name: z.string().min(1, "اسم اللاعب مطلوب"),
  nameEn: z.string().optional(),
  age: z.number().min(16, "العمر يجب أن يكون 16 سنة على الأقل").max(50, "العمر يجب أن يكون أقل من 50 سنة").optional(),
  position: z.string().optional(),
  jerseyNumber: z.number().min(1, "رقم القميص يجب أن يكون موجب").max(99, "رقم القميص يجب أن يكون أقل من 100").optional(),
  nationality: z.string().optional(),
  teamId: z.string().optional(),
  photoUrl: z.string().optional(),
  height: z.number().optional(),
  weight: z.number().optional(),
  marketValue: z.string().optional(),
});

type PlayerFormData = z.infer<typeof playerSchema>;

export default function PlayersManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string>('');
  const [filters, setFilters] = useState({
    teamId: '',
    position: '',
    search: ''
  });

  // Redirect to home if not authenticated
  const { data: players, isLoading: playersLoading, error } = useQuery({
    queryKey: ["/api/players", filters.teamId],
    retry: false,
  });

  const { data: teams, isLoading: teamsLoading } = useQuery({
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

  const form = useForm<PlayerFormData>({
    resolver: zodResolver(playerSchema),
    defaultValues: {
      name: '',
      nameEn: '',
      age: undefined,
      position: '',
      jerseyNumber: undefined,
      nationality: '',
      teamId: '',
      photoUrl: '',
      height: undefined,
      weight: undefined,
      marketValue: '',
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: PlayerFormData) => {
      const url = selectedPlayer ? `/api/players/${selectedPlayer.id}` : '/api/players';
      const method = selectedPlayer ? 'PUT' : 'POST';
      return apiRequest(method, url, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/players'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      toast({
        title: "نجح",
        description: selectedPlayer ? "تم تحديث اللاعب بنجاح" : "تم إضافة اللاعب بنجاح",
      });
      setIsModalOpen(false);
      setSelectedPlayer(null);
      setPhotoPreview('');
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
        description: "فشل في حفظ اللاعب",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest('DELETE', `/api/players/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/players'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      toast({
        title: "نجح",
        description: "تم حذف اللاعب بنجاح",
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
        description: "فشل في حذف اللاعب",
        variant: "destructive",
      });
    },
  });

  const handleEdit = (player: any) => {
    setSelectedPlayer(player);
    setPhotoPreview(player.photoUrl || '');
    form.reset({
      name: player.name || '',
      nameEn: player.nameEn || '',
      age: player.age || undefined,
      position: player.position || '',
      jerseyNumber: player.jerseyNumber || undefined,
      nationality: player.nationality || '',
      teamId: player.teamId || '',
      photoUrl: player.photoUrl || '',
      height: player.height || undefined,
      weight: player.weight || undefined,
      marketValue: player.marketValue || '',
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

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const photoUrl = e.target?.result as string;
        setPhotoPreview(photoUrl);
        form.setValue('photoUrl', photoUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = (data: PlayerFormData) => {
    createMutation.mutate(data);
  };

  const openModal = () => {
    setSelectedPlayer(null);
    setPhotoPreview('');
    form.reset();
    setIsModalOpen(true);
  };

  const getTeamName = (teamId: string) => {
    return teams?.find((team: any) => team.id === teamId)?.name || 'غير محدد';
  };

  const positions = [
    { value: 'goalkeeper', label: 'حارس مرمى' },
    { value: 'defender', label: 'مدافع' },
    { value: 'midfielder', label: 'وسط ميدان' },
    { value: 'forward', label: 'مهاجم' },
  ];

  const filteredPlayers = players?.filter((player: any) => {
    const matchesSearch = !filters.search || 
      player.name?.toLowerCase().includes(filters.search.toLowerCase());
    const matchesTeam = !filters.teamId || player.teamId === filters.teamId;
    const matchesPosition = !filters.position || player.position === filters.position;
    
    return matchesSearch && matchesTeam && matchesPosition;
  }) || [];

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopNavigation title="إدارة اللاعبين" />
        
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl">إدارة لاعبي دوري روشن السعودي</CardTitle>
                <Button className="btn-primary" onClick={openModal}>
                  <Plus className="w-4 h-4 ml-2" />
                  إضافة لاعب جديد
                </Button>
              </div>
            </CardHeader>
            
            <CardContent>
              {/* Filters */}
              <div className="flex flex-wrap gap-4 mb-6" dir="rtl">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="البحث في اللاعبين..."
                    value={filters.search}
                    onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                    className="pr-10"
                  />
                </div>
                
                <Select 
                  value={filters.teamId} 
                  onValueChange={(value) => setFilters(prev => ({ ...prev, teamId: value }))}
                >
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="جميع الفرق" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">جميع الفرق</SelectItem>
                    {teams?.map((team: any) => (
                      <SelectItem key={team.id} value={team.id}>
                        {team.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                
                <Select 
                  value={filters.position} 
                  onValueChange={(value) => setFilters(prev => ({ ...prev, position: value }))}
                >
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="جميع المراكز" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">جميع المراكز</SelectItem>
                    {positions.map((position) => (
                      <SelectItem key={position.value} value={position.value}>
                        {position.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Players Grid */}
              {playersLoading || teamsLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {[...Array(8)].map((_, i) => (
                    <Card key={i}>
                      <CardContent className="p-4">
                        <div className="text-center">
                          <Skeleton className="w-16 h-16 rounded-full mx-auto mb-3" />
                          <Skeleton className="h-5 w-32 mx-auto mb-2" />
                          <Skeleton className="h-4 w-24 mx-auto mb-1" />
                          <Skeleton className="h-4 w-20 mx-auto mb-3" />
                          <div className="flex justify-center space-x-2 space-x-reverse">
                            <Skeleton className="h-8 w-16" />
                            <Skeleton className="h-8 w-16" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : filteredPlayers.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredPlayers.map((player: any) => (
                    <Card key={player.id} className="hover:shadow-lg transition-shadow">
                      <CardContent className="p-4">
                        <div className="text-center">
                          {player.photoUrl ? (
                            <img 
                              src={player.photoUrl} 
                              alt={`صورة ${player.name}`} 
                              className="w-16 h-16 mx-auto rounded-full object-cover mb-3"
                            />
                          ) : (
                            <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center mb-3">
                              <User className="w-8 h-8 text-primary" />
                            </div>
                          )}
                          
                          <h3 className="font-bold text-foreground mb-1">{player.name}</h3>
                          {player.position && (
                            <Badge variant="secondary" className="mb-1">
                              {positions.find(p => p.value === player.position)?.label || player.position}
                            </Badge>
                          )}
                          
                          <div className="text-sm text-muted-foreground space-y-1 mb-3">
                            {player.jerseyNumber && (
                              <p>رقم القميص: {player.jerseyNumber}</p>
                            )}
                            {player.age && (
                              <p>العمر: {player.age} سنة</p>
                            )}
                            {player.teamId && (
                              <p>الفريق: {getTeamName(player.teamId)}</p>
                            )}
                            {player.nationality && (
                              <p>الجنسية: {player.nationality}</p>
                            )}
                          </div>
                          
                          <div className="flex justify-center space-x-2 space-x-reverse">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleEdit(player)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleDelete(player.id)}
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
                  <User className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-foreground mb-2">لا توجد لاعبين مسجلين</h3>
                  <p className="text-muted-foreground mb-4">ابدأ بإضافة لاعب جديد للدوري السعودي</p>
                  <Button className="btn-primary" onClick={openModal}>
                    <Plus className="w-4 h-4 ml-2" />
                    إضافة أول لاعب
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      </div>

      {/* Player Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-2xl" dir="rtl">
          <DialogHeader>
            <DialogTitle>
              {selectedPlayer ? 'تعديل اللاعب' : 'إضافة لاعب جديد'}
            </DialogTitle>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Photo Upload */}
              <div className="text-center">
                <FormLabel>صورة اللاعب</FormLabel>
                <div className="mt-2">
                  {photoPreview ? (
                    <div className="relative inline-block">
                      <img
                        src={photoPreview}
                        alt="معاينة الصورة"
                        className="w-24 h-24 rounded-full object-cover mx-auto"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="absolute top-0 right-0 w-6 h-6 p-0 rounded-full"
                        onClick={() => {
                          setPhotoPreview('');
                          form.setValue('photoUrl', '');
                        }}
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                  ) : (
                    <div className="w-24 h-24 mx-auto rounded-full bg-primary/10 flex items-center justify-center mb-4">
                      <User className="w-12 h-12 text-primary" />
                    </div>
                  )}
                  
                  <div className="mt-4">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                      id="photo-upload"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => document.getElementById('photo-upload')?.click()}
                    >
                      <Upload className="w-4 h-4 ml-2" />
                      اختيار صورة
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
                      <FormLabel>اسم اللاعب *</FormLabel>
                      <FormControl>
                        <Input placeholder="اسم اللاعب" {...field} />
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
                        <Input placeholder="Player Name in English" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="age"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>العمر</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          placeholder="عمر اللاعب" 
                          {...field}
                          onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="position"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>المركز</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر المركز" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {positions.map((position) => (
                            <SelectItem key={position.value} value={position.value}>
                              {position.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="jerseyNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>رقم القميص</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          placeholder="رقم القميص" 
                          {...field}
                          onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="nationality"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الجنسية</FormLabel>
                      <FormControl>
                        <Input placeholder="جنسية اللاعب" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="teamId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الفريق</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر الفريق" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {teams?.map((team: any) => (
                            <SelectItem key={team.id} value={team.id}>
                              {team.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="height"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الطول (سم)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          placeholder="الطول بالسنتيمتر" 
                          {...field}
                          onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="weight"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الوزن (كغ)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          placeholder="الوزن بالكيلوغرام" 
                          {...field}
                          onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="marketValue"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>القيمة السوقية</FormLabel>
                      <FormControl>
                        <Input placeholder="القيمة السوقية (مليون ريال)" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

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
                  {createMutation.isPending ? 'جاري الحفظ...' : selectedPlayer ? 'تحديث اللاعب' : 'إضافة اللاعب'}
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
              هل أنت متأكد من حذف هذا اللاعب؟ سيتم حذف جميع البيانات والإحصائيات المرتبطة به. لا يمكن التراجع عن هذا الإجراء.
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
