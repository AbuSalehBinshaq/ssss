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
import { Textarea } from "@/components/ui/textarea";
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
import { Plus, Edit, Trash2, ArrowRightLeft, Calendar, DollarSign, Filter } from "lucide-react";

const transferSchema = z.object({
  playerId: z.string().min(1, "اللاعب مطلوب"),
  fromTeamId: z.string().optional(),
  toTeamId: z.string().min(1, "الفريق المنتقل إليه مطلوب"),
  transferFee: z.string().optional(),
  transferDate: z.string().min(1, "تاريخ الانتقال مطلوب"),
  contractLength: z.number().optional(),
  description: z.string().optional(),
});

type TransferFormData = z.infer<typeof transferSchema>;

export default function TransfersManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTransfer, setSelectedTransfer] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    teamId: '',
    playerId: ''
  });

  // Redirect to home if not authenticated
  const { data: transfers, isLoading: transfersLoading, error } = useQuery({
    queryKey: ["/api/transfers"],
    retry: false,
  });

  const { data: teams, isLoading: teamsLoading } = useQuery({
    queryKey: ["/api/teams"],
    retry: false,
  });

  const { data: players, isLoading: playersLoading } = useQuery({
    queryKey: ["/api/players"],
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

  const form = useForm<TransferFormData>({
    resolver: zodResolver(transferSchema),
    defaultValues: {
      playerId: '',
      fromTeamId: '',
      toTeamId: '',
      transferFee: '',
      transferDate: '',
      contractLength: undefined,
      description: '',
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: TransferFormData) => {
      const url = selectedTransfer ? `/api/transfers/${selectedTransfer.id}` : '/api/transfers';
      const method = selectedTransfer ? 'PUT' : 'POST';
      
      // Convert transferDate string to ISO format for API
      const formattedData = {
        ...data,
        transferDate: new Date(data.transferDate).toISOString(),
        transferFee: data.transferFee ? parseFloat(data.transferFee) : undefined,
      };
      
      return apiRequest(method, url, formattedData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/transfers'] });
      toast({
        title: "نجح",
        description: selectedTransfer ? "تم تحديث الانتقال بنجاح" : "تم إضافة الانتقال بنجاح",
      });
      setIsModalOpen(false);
      setSelectedTransfer(null);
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
        description: "فشل في حفظ الانتقال",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest('DELETE', `/api/transfers/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/transfers'] });
      toast({
        title: "نجح",
        description: "تم حذف الانتقال بنجاح",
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
        description: "فشل في حذف الانتقال",
        variant: "destructive",
      });
    },
  });

  const handleEdit = (transfer: any) => {
    setSelectedTransfer(transfer);
    
    // Format date for input
    const transferDate = new Date(transfer.transferDate);
    const formattedDate = transferDate.toISOString().slice(0, 10);
    
    form.reset({
      playerId: transfer.playerId || '',
      fromTeamId: transfer.fromTeamId || '',
      toTeamId: transfer.toTeamId || '',
      transferFee: transfer.transferFee?.toString() || '',
      transferDate: formattedDate,
      contractLength: transfer.contractLength || undefined,
      description: transfer.description || '',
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

  const onSubmit = (data: TransferFormData) => {
    createMutation.mutate(data);
  };

  const openModal = () => {
    setSelectedTransfer(null);
    form.reset();
    setIsModalOpen(true);
  };

  const getTeamName = (teamId: string) => {
    return teams?.find((team: any) => team.id === teamId)?.name || 'غير محدد';
  };

  const getPlayerName = (playerId: string) => {
    return players?.find((player: any) => player.id === playerId)?.name || 'غير محدد';
  };

  const filteredTransfers = transfers?.filter((transfer: any) => {
    const matchesTeam = !filters.teamId || 
      transfer.fromTeamId === filters.teamId || 
      transfer.toTeamId === filters.teamId;
    const matchesPlayer = !filters.playerId || transfer.playerId === filters.playerId;
    
    return matchesTeam && matchesPlayer;
  }) || [];

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopNavigation title="إدارة الانتقالات" />
        
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl">إدارة انتقالات اللاعبين</CardTitle>
                <Button className="btn-primary" onClick={openModal}>
                  <Plus className="w-4 h-4 ml-2" />
                  إضافة انتقال جديد
                </Button>
              </div>
            </CardHeader>
            
            <CardContent>
              {/* Filters */}
              <div className="flex flex-wrap gap-4 mb-6" dir="rtl">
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
                  value={filters.playerId} 
                  onValueChange={(value) => setFilters(prev => ({ ...prev, playerId: value }))}
                >
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="جميع اللاعبين" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">جميع اللاعبين</SelectItem>
                    {players?.map((player: any) => (
                      <SelectItem key={player.id} value={player.id}>
                        {player.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Transfers Grid */}
              {transfersLoading || teamsLoading || playersLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[...Array(6)].map((_, i) => (
                    <Card key={i}>
                      <CardContent className="p-6">
                        <Skeleton className="h-32 w-full" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : filteredTransfers.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredTransfers.map((transfer: any) => (
                    <Card key={transfer.id} className="hover:shadow-lg transition-shadow">
                      <CardContent className="p-6">
                        <div className="text-center mb-4">
                          <ArrowRightLeft className="w-8 h-8 text-primary mx-auto mb-2" />
                          <h3 className="font-bold text-foreground">{getPlayerName(transfer.playerId)}</h3>
                        </div>
                        
                        {/* Transfer Direction */}
                        <div className="flex items-center justify-between mb-4">
                          <div className="text-center flex-1">
                            <p className="text-sm text-muted-foreground">من</p>
                            <p className="font-medium text-foreground">
                              {transfer.fromTeamId ? getTeamName(transfer.fromTeamId) : 'خارج الدوري'}
                            </p>
                          </div>
                          
                          <ArrowRightLeft className="w-6 h-6 text-primary mx-4" />
                          
                          <div className="text-center flex-1">
                            <p className="text-sm text-muted-foreground">إلى</p>
                            <p className="font-medium text-foreground">{getTeamName(transfer.toTeamId)}</p>
                          </div>
                        </div>
                        
                        {/* Transfer Details */}
                        <div className="space-y-2 text-sm text-muted-foreground mb-4">
                          <div className="flex items-center justify-center">
                            <Calendar className="w-4 h-4 ml-2" />
                            {new Date(transfer.transferDate).toLocaleDateString('ar-SA')}
                          </div>
                          {transfer.transferFee && (
                            <div className="flex items-center justify-center">
                              <DollarSign className="w-4 h-4 ml-2" />
                              {parseFloat(transfer.transferFee).toLocaleString('ar-SA')} مليون ريال
                            </div>
                          )}
                          {transfer.contractLength && (
                            <p className="text-center">
                              مدة العقد: {transfer.contractLength} {transfer.contractLength === 1 ? 'سنة' : 'سنوات'}
                            </p>
                          )}
                        </div>
                        
                        {/* Action Buttons */}
                        <div className="flex justify-center space-x-2 space-x-reverse">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleEdit(transfer)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleDelete(transfer.id)}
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
                  <ArrowRightLeft className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-foreground mb-2">لا توجد انتقالات مسجلة</h3>
                  <p className="text-muted-foreground mb-4">ابدأ بإضافة انتقال جديد للاعبين</p>
                  <Button className="btn-primary" onClick={openModal}>
                    <Plus className="w-4 h-4 ml-2" />
                    إضافة أول انتقال
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      </div>

      {/* Transfer Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-2xl" dir="rtl">
          <DialogHeader>
            <DialogTitle>
              {selectedTransfer ? 'تعديل الانتقال' : 'إضافة انتقال جديد'}
            </DialogTitle>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="playerId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>اللاعب *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر اللاعب" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {players?.map((player: any) => (
                            <SelectItem key={player.id} value={player.id}>
                              {player.name}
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
                  name="transferDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>تاريخ الانتقال *</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="fromTeamId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>من الفريق</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر الفريق السابق" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="">خارج الدوري</SelectItem>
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
                  name="toTeamId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>إلى الفريق *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر الفريق الجديد" />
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
                  name="transferFee"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>قيمة الصفقة (مليون ريال)</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" placeholder="قيمة الانتقال" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="contractLength"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>مدة العقد (بالسنوات)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          min="1" 
                          max="10"
                          placeholder="مدة العقد" 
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
                    <FormLabel>وصف الانتقال</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="تفاصيل إضافية عن الانتقال..."
                        rows={3}
                        {...field}
                      />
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
                  {createMutation.isPending ? 'جاري الحفظ...' : selectedTransfer ? 'تحديث الانتقال' : 'إضافة الانتقال'}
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
              هل أنت متأكد من حذف هذا الانتقال؟ لا يمكن التراجع عن هذا الإجراء.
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
