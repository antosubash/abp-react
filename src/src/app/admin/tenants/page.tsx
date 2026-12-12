import { PageHeader } from '@/components/shared/PageHeader'
import { AddTenant } from '@/components/tenant/AddTenant'
import { TenantList } from '@/components/tenant/TenantList'
import { Building2 } from 'lucide-react'

export default function TenantPage() {
  return (
    <div className="stack stack--lg">
      <PageHeader
        icon={<Building2 />}
        eyebrow="Multi-tenancy"
        title="Tenants"
        description="Each tenant is an isolated customer space with its own users, settings and features."
        actions={<AddTenant />}
      />
      <TenantList />
    </div>
  )
}
