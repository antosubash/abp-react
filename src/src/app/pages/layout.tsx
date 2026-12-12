import { PublicLayout } from '@/layout/public-layout'

export default function PagesLayout({ children }: { children: React.ReactNode }) {
  return <PublicLayout>{children}</PublicLayout>
}
