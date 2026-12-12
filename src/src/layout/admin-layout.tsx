import { AdminSidebar } from '@/components/navbar/AdminSidebar'
import { AdminTopbar } from '@/components/navbar/AdminTopbar'
import { AdminErrorBoundary } from '@/components/shared/AdminErrorBoundary'
import { SidebarMain, SidebarProvider } from '@nuvui/react'
import { cookies } from 'next/headers'

export async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}): Promise<React.ReactElement> {
  // Arrive in the state the sidebar was left in, instead of expanding and then collapsing.
  const remembered = (await cookies()).get('nuv-sidebar')?.value

  return (
    <SidebarProvider defaultOpen={remembered !== 'false'}>
      <AdminSidebar />
      <SidebarMain asChild>
        <div className="admin-shell__frame">
          <AdminTopbar />
          <main className="admin-shell__content">
            <AdminErrorBoundary>{children}</AdminErrorBoundary>
          </main>
        </div>
      </SidebarMain>
    </SidebarProvider>
  )
}

export default AdminLayout
