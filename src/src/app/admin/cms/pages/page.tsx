'use client'
import { PageList } from '@/components/page/PageList'
import { PageHeader } from '@/components/shared/PageHeader'
import { useGrantedPolicies } from '@/lib/hooks/useGrantedPolicies'
import { Permissions } from '@/lib/utils'
import { Button } from '@nuvui/react'
import { FileText, Plus } from 'lucide-react'
import Link from 'next/link'

export default function CmsPagesPage() {
  const { can } = useGrantedPolicies()

  return (
    <div className="stack stack--lg">
      <PageHeader
        icon={<FileText />}
        eyebrow="Content"
        title="Pages"
        description="Manage your website pages. Build each one visually, then link it from a menu."
        actions={
          can(Permissions.CMSKIT_PAGES_CREATE) && (
            <Button asChild>
              <Link href="/admin/cms/pages/create">
                <Plus size={16} aria-hidden />
                Create New Page
              </Link>
            </Button>
          )
        }
      />

      <PageList />
    </div>
  )
}
