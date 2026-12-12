import { MenuList } from '@/components/menu/MenuList'
import { PageHeader } from '@/components/shared/PageHeader'
import { Button } from '@nuvui/react'
import { Menu, Plus } from 'lucide-react'
import Link from 'next/link'

export default function CmsMenusPage() {
  return (
    <div className="stack stack--lg">
      <PageHeader
        icon={<Menu />}
        eyebrow="Content"
        title="Menu Items"
        description="Manage your website menu items: how they nest, the order they show in, and who sees them."
        actions={
          <Button asChild>
            <Link href="/admin/cms/menus/create">
              <Plus size={16} aria-hidden />
              Create New Menu Item
            </Link>
          </Button>
        }
      />

      <MenuList />
    </div>
  )
}
