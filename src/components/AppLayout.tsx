import { ReactNode } from 'react';
import AppSidebar from './AppSidebar';

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <main className="flex-1 pl-60">
        <div className="mx-auto max-w-5xl p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
