'use client';

import React, { useCallback, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { DashboardHeader } from '@/components/layout/DashboardHeader';
import { Sidebar } from '@/components/layout/Sidebar';
import { Footer } from '@/components/layout/Footer';
import { GlobalSearchModal } from '@/components/shared/GlobalSearchModal';
import { FloatingAIChat } from '@/features/legal-assistant/FloatingAIChat';

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname();
  const isDashboard = pathname.startsWith('/dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const handleToggleSearch = useCallback(() => {
    setSearchOpen((prev) => !prev);
  }, []);

  if (isDashboard) {
    return (
      <div className="min-h-screen flex flex-col bg-background text-foreground">
        <DashboardHeader
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
        />
        <div className="flex-1 flex min-w-0">
          <Sidebar
            collapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
            mobileOpen={mobileSidebarOpen}
            onCloseMobile={() => setMobileSidebarOpen(false)}
          />
          <main id="main-content" className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl mx-auto w-full">
            {children}
          </main>
        </div>
        <GlobalSearchModal
          isOpen={searchOpen}
          onToggle={handleToggleSearch}
          onClose={() => setSearchOpen(false)}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar onOpenSearch={() => setSearchOpen(true)} />
      <main id="main-content" className="flex-1 min-w-0">
        {children}
      </main>
      <Footer />
      <FloatingAIChat />
      <GlobalSearchModal
        isOpen={searchOpen}
        onToggle={handleToggleSearch}
        onClose={() => setSearchOpen(false)}
      />
    </div>
  );
};
