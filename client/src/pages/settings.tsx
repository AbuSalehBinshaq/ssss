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
import { Separator } from "@/components/ui/separator";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { 
  Upload, 
  X, 
  Settings as SettingsIcon, 
  Palette, 
  Mail, 
  Share2,
  Save,
  Globe
} from "lucide-react";

const settingsSchema = z.object({
  siteName: z.string().min(1, "اسم الموقع مطلوب"),
  logoUrl: z.string().optional(),
  primaryColor: z.string().regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, "لون غير صحيح").default('#1976D2'),
  secondaryColor: z.string().regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, "لون غير صحيح").default('#00ACC1'),
  emailContact: z.string().email("البريد الإلكتروني غير صحيح").optional(),
  socialLinks: z.object({
    twitter: z.string().url("رابط تويتر غير صحيح").optional().or(z.literal("")),
    instagram: z.string().url("رابط إنستغرام غير صحيح").optional().or(z.literal("")),
    whatsapp: z.string().optional(),
    youtube: z.string().url("رابط يوتيوب غير صحيح").optional().or(z.literal("")),
  }).optional(),
});

type SettingsFormData = z.infer<typeof settingsSchema>;

export default function Settings() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [logoPreview, setLogoPreview] = useState<string>('');

  // Redirect to home if not authenticated
  const { data: settings, isLoading, error } = useQuery({
    queryKey: ["/api/settings"],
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

  const form = useForm<SettingsFormData>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      siteName: settings?.siteName || 'لوحة إدارة الدوري السعودي',
      logoUrl: settings?.logoUrl || '',
      primaryColor: settings?.primaryColor || '#1976D2',
      secondaryColor: settings?.secondaryColor || '#00ACC1',
      emailContact: settings?.emailContact || '',
      socialLinks: {
        twitter: settings?.socialLinks?.twitter || '',
        instagram: settings?.socialLinks?.instagram || '',
        whatsapp: settings?.socialLinks?.whatsapp || '',
        youtube: settings?.socialLinks?.youtube || '',
      },
    },
  });

  // Update form values when settings data is loaded
  useEffect(() => {
    if (settings) {
      form.reset({
        siteName: settings.siteName || 'لوحة إدارة الدوري السعودي',
        logoUrl: settings.logoUrl || '',
        primaryColor: settings.primaryColor || '#1976D2',
        secondaryColor: settings.secondaryColor || '#00ACC1',
        emailContact: settings.emailContact || '',
        socialLinks: {
          twitter: settings.socialLinks?.twitter || '',
          instagram: settings.socialLinks?.instagram || '',
          whatsapp: settings.socialLinks?.whatsapp || '',
          youtube: settings.socialLinks?.youtube || '',
        },
      });
      setLogoPreview(settings.logoUrl || '');
    }
  }, [settings, form]);

  const updateMutation = useMutation({
    mutationFn: async (data: SettingsFormData) => {
      return apiRequest('POST', '/api/settings', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/settings'] });
      toast({
        title: "نجح",
        description: "تم حفظ الإعدادات بنجاح",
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
        description: "فشل في حفظ الإعدادات",
        variant: "destructive",
      });
    },
  });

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

  const onSubmit = (data: SettingsFormData) => {
    updateMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="flex h-screen bg-gray-50">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <TopNavigation title="الإعدادات العامة" />
          <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6">
            <div className="space-y-6">
              {[...Array(3)].map((_, i) => (
                <Card key={i}>
                  <CardHeader>
                    <Skeleton className="h-6 w-48" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-32 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopNavigation title="الإعدادات العامة" />
        
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* General Settings */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <SettingsIcon className="w-5 h-5 ml-2" />
                    الإعدادات العامة
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6" dir="rtl">
                  <FormField
                    control={form.control}
                    name="siteName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>اسم الموقع</FormLabel>
                        <FormControl>
                          <Input placeholder="اسم الموقع" {...field} />
                        </FormControl>
                        <FormDescription>
                          الاسم الذي يظهر في شريط العنوان والواجهة الرئيسية
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Logo Upload */}
                  <div>
                    <FormLabel>شعار الموقع</FormLabel>
                    <div className="mt-2">
                      {logoPreview ? (
                        <div className="relative inline-block">
                          <img
                            src={logoPreview}
                            alt="معاينة الشعار"
                            className="w-32 h-20 object-contain border border-border rounded-lg"
                          />
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            className="absolute top-1 right-1 w-6 h-6 p-0 rounded-full"
                            onClick={() => {
                              setLogoPreview('');
                              form.setValue('logoUrl', '');
                            }}
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                      ) : (
                        <div className="w-32 h-20 border-2 border-dashed border-border rounded-lg flex items-center justify-center">
                          <Globe className="w-8 h-8 text-muted-foreground" />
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
                      <p className="text-sm text-muted-foreground mt-2">
                        يفضل استخدام صورة بأبعاد 200x100 بكسل أو أكبر
                      </p>
                    </div>
                  </div>

                  <FormField
                    control={form.control}
                    name="emailContact"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>البريد الإلكتروني الرسمي</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="contact@example.com" {...field} />
                        </FormControl>
                        <FormDescription>
                          البريد الإلكتروني للتواصل والاستفسارات
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* Theme Settings */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Palette className="w-5 h-5 ml-2" />
                    إعدادات الألوان والمظهر
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6" dir="rtl">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="primaryColor"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>اللون الأساسي</FormLabel>
                          <div className="flex items-center space-x-3 space-x-reverse">
                            <FormControl>
                              <Input type="color" className="w-16 h-10" {...field} />
                            </FormControl>
                            <FormControl>
                              <Input placeholder="#1976D2" {...field} />
                            </FormControl>
                          </div>
                          <FormDescription>
                            اللون المستخدم للأزرار والروابط الرئيسية
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="secondaryColor"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>اللون الثانوي</FormLabel>
                          <div className="flex items-center space-x-3 space-x-reverse">
                            <FormControl>
                              <Input type="color" className="w-16 h-10" {...field} />
                            </FormControl>
                            <FormControl>
                              <Input placeholder="#00ACC1" {...field} />
                            </FormControl>
                          </div>
                          <FormDescription>
                            اللون المستخدم للعناصر الثانوية والتمييز
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Color Preview */}
                  <div className="p-4 border border-border rounded-lg">
                    <p className="text-sm font-medium text-foreground mb-3">معاينة الألوان:</p>
                    <div className="flex items-center space-x-4 space-x-reverse">
                      <Button 
                        type="button"
                        style={{ backgroundColor: form.watch('primaryColor'), color: 'white' }}
                      >
                        اللون الأساسي
                      </Button>
                      <Button 
                        type="button"
                        variant="outline"
                        style={{ 
                          borderColor: form.watch('secondaryColor'), 
                          color: form.watch('secondaryColor') 
                        }}
                      >
                        اللون الثانوي
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Social Media Settings */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Share2 className="w-5 h-5 ml-2" />
                    روابط وسائل التواصل الاجتماعي
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6" dir="rtl">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="socialLinks.twitter"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>رابط تويتر (X)</FormLabel>
                          <FormControl>
                            <Input placeholder="https://twitter.com/username" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="socialLinks.instagram"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>رابط إنستغرام</FormLabel>
                          <FormControl>
                            <Input placeholder="https://instagram.com/username" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="socialLinks.whatsapp"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>رقم واتساب</FormLabel>
                          <FormControl>
                            <Input placeholder="+966501234567" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="socialLinks.youtube"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>رابط يوتيوب</FormLabel>
                          <FormControl>
                            <Input placeholder="https://youtube.com/channel/..." {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Save Button */}
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-end space-x-3 space-x-reverse" dir="rtl">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => form.reset()}
                    >
                      إعادة تعيين
                    </Button>
                    <Button
                      type="submit"
                      disabled={updateMutation.isPending}
                      className="btn-primary"
                    >
                      <Save className="w-4 h-4 ml-2" />
                      {updateMutation.isPending ? 'جاري الحفظ...' : 'حفظ الإعدادات'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </form>
          </Form>
        </main>
      </div>
    </div>
  );
}
