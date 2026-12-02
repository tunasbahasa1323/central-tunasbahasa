"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  Search,
  Menu,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface HeaderProps {
  onMobileMenuToggle: () => void;
}

const CENTRAL_SESSION_KEY = "central_management_session";

export function Header({ onMobileMenuToggle }: HeaderProps) {
  const router = useRouter();
  const [user, setUser] = useState<{ name: string; email: string; role: string } | null>(null);

  useEffect(() => {
    const storedSession = window.sessionStorage.getItem(CENTRAL_SESSION_KEY);
    if (!storedSession) return;
    try {
      const session = JSON.parse(storedSession) as { name?: string; email?: string; role?: string };
      setUser({
        name: session.name || "Pengguna",
        email: session.email || "-",
        role: session.role || "staff",
      });
    } catch {
      window.sessionStorage.removeItem(CENTRAL_SESSION_KEY);
    }
  }, []);

  const displayName = user?.name || "Memuat...";
  const displayRole = user?.role === "superadmin" ? "Super Admin" : user?.role || "-";
  const initials = displayName === "Memuat..." ? ".." : displayName.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();

  function handleLogout() {
    window.sessionStorage.removeItem("central_management_session");
    document.cookie = "central_management_session=; Path=/; Max-Age=0; SameSite=Lax";
    router.replace("/login");
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-card px-4 lg:px-6">
      {/* Left: Mobile menu + Search */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden text-muted-foreground"
          onClick={onMobileMenuToggle}
        >
          <Menu className="h-5 w-5" />
        </Button>

        <div className="hidden sm:flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2 text-sm text-muted-foreground">
          <Search className="h-4 w-4" />
          <span>Cari karyawan, sektor...</span>
        </div>
      </div>

      {/* Right: Notifications + Profile */}
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          className="relative text-muted-foreground hover:text-foreground"
        >
          <Bell className="h-5 w-5" />
          <Badge className="absolute -top-0.5 -right-0.5 h-4 min-w-4 px-1 text-[8px] bg-accent text-accent-foreground">
            3
          </Badge>
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger
            className="flex items-center gap-2 px-2 rounded-md hover:bg-muted/50 cursor-pointer outline-none"
          >
            <Avatar className="h-8 w-8">
              <AvatarFallback className="bg-primary text-primary-foreground text-xs font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="hidden md:flex flex-col items-start">
              <span className="text-sm font-medium text-foreground">
                {displayName}
              </span>
              <span className="text-xs text-muted-foreground">
                {displayRole}
              </span>
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem>Profil saya</DropdownMenuItem>
            <DropdownMenuItem>Pengaturan</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
                          className="text-destructive"
                          onClick={handleLogout}
                        >
              Keluar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
