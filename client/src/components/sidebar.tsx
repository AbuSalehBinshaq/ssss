import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Home, 
  Newspaper, 
  Users, 
  Trophy, 
  Calendar, 
  ArrowRightLeft, 
  UserCheck, 
  Settings, 
  LogOut,
  BarChart3,
  Menu,
  X
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { useState } from "react";

interface SidebarProps {
  className?: string;
}

const menuItems = [
  {
    title: "لوحة التحكم",
    href: "/",
    icon: Home,
  },
  {
    title: "إدارة الأخبار",
    href: "/news",
    icon: Newspaper,
  },
  {
    title: "إدارة الفرق",
    href: "/teams",
    icon: Trophy,
  },
  {
    title: "إدارة اللاعبين",
    href: "/players",
    icon: Users,
  },
  {
    title: "إدارة المباريات",
    href: "/matches",
    icon: Calendar,
  },
  {
    title: "إدارة الانتقالات",
    href: "/transfers",
    icon: ArrowRightLeft,
  },
  {
    title: "إدارة المستخدمين",
    href: "/users",
    icon: UserCheck,
  },
  {
    title: "الإعدادات",
    href: "/settings",
    icon: Settings,
  },
];

export function Sidebar({ className }: SidebarProps) {
  const [location] = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div className="flex h-16 items-center border-b px-6">
        <div className="flex items-center space-x-3 space-x-reverse">
          <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center">
            <Trophy className="h-4 w-4 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">دوري روشن</h2>
            <p className="text-xs text-gray-600">لوحة التحكم</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="space-y-2">
          {menuItems.map((item) => {
            const isActive = location === item.href || 
              (item.href !== "/" && location.startsWith(item.href));
            
            return (
              <Link key={item.href} href={item.href}>
                <Button
                  variant={isActive ? "default" : "ghost"}
                  className={cn(
                    "w-full justify-start gap-3 h-11 px-3",
                    isActive 
                      ? "bg-green-600 text-white hover:bg-green-700" 
                      : "text-gray-600 hover:text-gray-900 hover:bg-gray-100",
                    "text-right"
                  )}
                  onClick={() => setIsMobileOpen(false)}
                >
                  <item.icon className="h-5 w-5 shrink-0" />
                  <span className="text-sm font-medium">{item.title}</span>
                </Button>
              </Link>
            );
          })}
        </nav>
      </ScrollArea>

      {/* Logout */}
      <div className="border-t p-3">
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 h-11 px-3 text-red-600 hover:text-red-700 hover:bg-red-50"
          onClick={() => window.location.href = '/api/logout'}
        >
          <LogOut className="h-5 w-5 shrink-0" />
          <span className="text-sm font-medium">تسجيل الخروج</span>
        </Button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Toggle */}
      <Button
        variant="ghost"
        size="sm"
        className="fixed top-4 right-4 z-50 md:hidden"
        onClick={() => setIsMobileOpen(!isMobileOpen)}
      >
        {isMobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
      </Button>

      {/* Desktop Sidebar */}
      <div className={cn("hidden md:flex", className)}>
        <div className="w-64 bg-white border-l shadow-sm">
          {sidebarContent}
        </div>
      </div>

      {/* Mobile Sidebar */}
      {isMobileOpen && (
        <>
          <div 
            className="fixed inset-0 z-40 bg-black bg-opacity-50 md:hidden"
            onClick={() => setIsMobileOpen(false)}
          />
          <div className="fixed right-0 top-0 z-50 h-full w-64 bg-white shadow-lg md:hidden">
            {sidebarContent}
          </div>
        </>
      )}
    </>
  );
}

export default Sidebar;