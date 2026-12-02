"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

const CENTRAL_SESSION_KEY = "central_management_session";

export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const session = window.sessionStorage.getItem(CENTRAL_SESSION_KEY);
    if (!session) {
      router.replace("/login");
      return;
    }
    setIsAuthenticated(true);
    setIsCheckingAuth(false);
  }, [router]);

  if (isCheckingAuth || !isAuthenticated) {
    return null;
  }
  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background">
        {/* Desktop sidebar */}
        <div className="hidden lg:block">
          <Suspense fallback={null}><Sidebar
            collapsed={sidebarCollapsed}
            onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
                      /></Suspense>
        </div>

        {/* Mobile sidebar */}
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetContent
            side="left"
            className="w-60 max-w-60 overflow-hidden p-0 bg-sidebar border-sidebar-border"
          >
            <Suspense fallback={null}><Sidebar
              collapsed={false}
              embedded
              onToggle={() => setMobileOpen(false)}
                          /></Suspense>
          </SheetContent>
        </Sheet>

        {/* Main content area */}
        <div
          className={cn(
            "flex flex-col transition-all duration-300",
            sidebarCollapsed ? "lg:pl-[68px]" : "lg:pl-60"
          )}
        >
          <Header onMobileMenuToggle={() => setMobileOpen(true)} />
          <main className="flex-1 p-4 lg:p-6">{children}</main>
        </div>
      </div>
    </TooltipProvider>
  );
}
