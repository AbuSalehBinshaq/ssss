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
import { Plus, Edit, Trash2, Calendar, Clock, MapPin, Filter } from "lucide-react";

const matchSchema = z.object({
  teamHomeId: z.string().min(1, "الفريق المضيف مطلوب"),
  teamAwayId: z.string().min(1, "الفريق الضيف مطلوب"),
  dateTime: z.string().min(1, "تاريخ ووقت المباراة مطلوب"),
  stadium: z.string().optional(),
  league: z.string().default('Saudi Pro League'),
  status: z.enum(['scheduled', 'live', 'finished', 'cancelled']).default('scheduled'),
  scoreHome: z.number().min(0).default(0),
  scoreAway: z.number().min(0).default(0),
  attendance: z.number().optional(),
  referee: z.string().optional(),
});

type MatchFormData = z.infer<typeof matchSchema>;

export default function MatchesManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    status: '',
    league: ''
  });

  // Redirect to home if not authenticated
  const { data: matches, isLoading: matchesLoading, error } = useQuery({
    queryKey: ["/api/matches"],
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

  const form = useForm<MatchFormData>({
    resolver: zodResolver(matchSchema),
    defaultValues: {
      teamHomeId: '',
      teamAwayId: '',
      dateTime: '',
      stadium: '',
      league: 'Saudi Pro League',
      status: 'scheduled',
      scoreHome: 0,
      scoreAway: 0,
      attendance: undefined,
      referee: '',
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: MatchFormData) => {
      const url = selectedMatch ? `/api/matches/${selectedMatch.id}` : '/api/matches';
      const method = selectedMatch ? 'PUT' : 'POST';
      
      // Convert dateTime string to ISO format for API
      const formattedData = {
        ...data,
        dateTime: new Date(data.dateTime).toISOString(),
      };
      
      return apiRequest(method, url, formattedData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/matches'] });
      toast({
        title: "نجح",
        description: selectedMatch ? "تم تحديث المباراة بنجاح" : "تم إضافة المباراة بنجاح",
      });
      setIsModalOpen(false);
      setSelectedMatch(null);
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
        description: "فشل في حفظ المباراة",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest('DELETE', `/api/matches/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/matches'] });
      toast({
        title: "نجح",
        description: "تم حذف المباراة بنجاح",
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
        description: "فشل في حذف المباراة",
        variant: "destructive",
      });
    },
  });

  const handleEdit = (match: any) => {
    setSelectedMatch(match);
    
    // Format datetime for input
    const dateTime = new Date(match.dateTime);
    const formattedDateTime = dateTime.toISOString().slice(0, 16);
    
    form.reset({
      teamHomeId: match.teamHomeId || '',
      teamAwayId: match.teamAwayId || '',
      dateTime: formattedDateTime,
      stadium: match.stadium || '',
      league: match.league || 'Saudi Pro League',
      status: match.status || 'scheduled',
      scoreHome: match.scoreHome || 0,
      scoreAway: match.scoreAway || 0,
      attendance: match.attendance || undefined,
      referee: match.referee || '',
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

  const onSubmit = (data: MatchFormData) => {
    createMutation.mutate(data);
  };

  const openModal = () => {
    setSelectedMatch(null);
    form.reset();
    setIsModalOpen(true);
  };

  const getTeamName = (teamId: string) => {
    return teams?.find((team: any) => team.id === teamId)?.name || 'غير محدد';
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'scheduled':
        return <Badge variant="outline">مجدولة</Badge>;
      case 'live':
        return <Badge variant="destructive">مباشر</Badge>;
      case 'finished':
        return <Badge variant="default">انتهت</Badge>;
      case 'cancelled':
        return <Badge variant="secondary">ملغية</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const filteredMatches = matches?.filter((match: any) => {
    const matchesStatus = !filters.status || match.status === filters.status;
    const matchesLeague = !filters.league || match.league === filters.league;
    
    return matchesStatus && matchesLeague;
  }) || [];

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopNavigation title="إدارة المباريات" />
        
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl">إدارة مباريات دوري روشن السعودي</CardTitle>
                <Button className="btn-primary" onClick={openModal}>
                  <Plus className="w-4 h-4 ml-2" />
                  إضافة مباراة جديدة
                </Button>
              </div>
            </CardHeader>
            
            <CardContent>
              {/* Filters */}
              <div className="flex flex-wrap gap-4 mb-6" dir="rtl">
                <Select 
                  value={filters.status} 
                  onValueChange={(value) => setFilters(prev => ({ ...prev, status: value }))}
                >
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="جميع الحالات" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">جميع الحالات</SelectItem>
                    <SelectItem value="scheduled">مجدولة</SelectItem>
                    <SelectItem value="live">مباشر</SelectItem>
                    <SelectItem value="finished">انتهت</SelectItem>
                    <SelectItem value="cancelled">ملغية</SelectItem>
                  </SelectContent>
                </Select>
                
                <Select 
                  value={filters.league} 
                  onValueChange={(value) => setFilters(prev => ({ ...prev, league: value }))}
                >
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="جميع الدوريات" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">جميع الدوريات</SelectItem>
                    <SelectItem value="Saudi Pro League">دوري روشن السعودي</SelectItem>
                    <SelectItem value="King Cup">كأس الملك</SelectItem>
                    <SelectItem value="Super Cup">كأس السوبر</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Matches Grid */}
              {matchesLoading || teamsLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[...Array(6)].map((_, i) => (
                    <Card key={i}>
                      <CardContent className="p-6">
                        <Skeleton className="h-32 w-full" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : filteredMatches.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredMatches.map((match: any) => (
                    <Card key={match.id} className="hover:shadow-lg transition-shadow">
                      <CardContent className="p-6">
                        <div className="text-center mb-4">
                          {getStatusBadge(match.status)}
                        </div>
                        
                        {/* Teams and Score */}
                        <div className="flex items-center justify-between mb-4">
                          <div className="text-center flex-1">
                            <p className="font-bold text-foreground">{getTeamName(match.teamHomeId)}</p>
                            <p className="text-sm text-muted-foreground">مضيف</p>
                          </div>
                          
                          <div className="text-center mx-4">
                            {match.status === 'finished' || match.status === 'live' ? (
                              <div className="text-2xl font-bold text-foreground">
                                {match.scoreHome} - {match.scoreAway}
                              </div>
                            ) : (
                              <div className="text-lg text-muted-foreground">VS</div>
                            )}
                          </div>
                          
                          <div className="text-center flex-1">
                            <p className="font-bold text-foreground">{getTeamName(match.teamAwayId)}</p>
                            <p className="text-sm text-muted-foreground">ضيف</p>
                          </div>
                        </div>
                        
                        {/* Match Details */}
                        <div className="space-y-2 text-sm text-muted-foreground mb-4">
                          <div className="flex items-center justify-center">
                            <Calendar className="w-4 h-4 ml-2" />
                            {new Date(match.dateTime).toLocaleDateString('ar-SA')}
                          </div>
                          <div className="flex items-center justify-center">
                            <Clock className="w-4 h-4 ml-2" />
                            {new Date(match.dateTime).toLocaleTimeString('ar-SA', { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </div>
                          {match.stadium && (
                            <div className="flex items-center justify-center">
                              <MapPin className="w-4 h-4 ml-2" />
                              {match.stadium}
                            </div>
                          )}
                          <p className="text-center font-medium">{match.league}</p>
                        </div>
                        
                        {/* Action Buttons */}
                        <div className="flex justify-center space-x-2 space-x-reverse">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleEdit(match)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleDelete(match.id)}
                            className="hover:bg-destructive/10 hover:text-destructive hover:border-destructive"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Calendar className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-foreground mb-2">لا توجد مباريات مجدولة</h3>
                  <p className="text-muted-foreground mb-4">ابدأ بإضافة مباراة جديدة للدوري السعودي</p>
                  <Button className="btn-primary" onClick={openModal}>
                    <Plus className="w-4 h-4 ml-2" />
                    إضافة أول مباراة
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      </div>

      {/* Match Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-2xl" dir="rtl">
          <DialogHeader>
            <DialogTitle>
              {selectedMatch ? 'تعديل المباراة' : 'إضافة مباراة جديدة'}
            </DialogTitle>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="teamHomeId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الفريق المضيف *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر الفريق المضيف" />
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
                  name="teamAwayId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الفريق الضيف *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر الفريق الضيف" />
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
                  name="dateTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>تاريخ ووقت المباراة *</FormLabel>
                      <FormControl>
                        <Input type="datetime-local" {...field} />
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
                        <Input placeholder="اسم الملعب" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="league"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الدوري</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر الدوري" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Saudi Pro League">دوري روشن السعودي</SelectItem>
                          <SelectItem value="King Cup">كأس الملك</SelectItem>
                          <SelectItem value="Super Cup">كأس السوبر</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>حالة المباراة</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر الحالة" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="scheduled">مجدولة</SelectItem>
                          <SelectItem value="live">مباشر</SelectItem>
                          <SelectItem value="finished">انتهت</SelectItem>
                          <SelectItem value="cancelled">ملغية</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {(form.watch('status') === 'finished' || form.watch('status') === 'live') && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="scoreHome"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>نتيجة الفريق المضيف</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            min="0"
                            placeholder="0" 
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="scoreAway"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>نتيجة الفريق الضيف</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            min="0"
                            placeholder="0" 
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="attendance"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>عدد الحضور</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          placeholder="عدد الحضور" 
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
                  name="referee"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الحكم</FormLabel>
                      <FormControl>
                        <Input placeholder="اسم الحكم" {...field} />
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
                  {createMutation.isPending ? 'جاري الحفظ...' : selectedMatch ? 'تحديث المباراة' : 'إضافة المباراة'}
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
              هل أنت متأكد من حذف هذه المباراة؟ سيتم حذف جميع الأحداث والبيانات المرتبطة بها. لا يمكن التراجع عن هذا الإجراء.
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
