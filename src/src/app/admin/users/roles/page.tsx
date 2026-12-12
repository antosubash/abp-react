import { AddRole } from '@/components/role/AddRole'
import { RoleList } from '@/components/role/RoleList'
import { PageHeader } from '@/components/shared/PageHeader'
import { Users } from 'lucide-react'

export default function RolesPage() {
  return (
    <div className="stack stack--lg">
      <PageHeader
        icon={<Users />}
        eyebrow="Identity"
        title="Roles"
        description="Bundle permissions into roles, then hand them to people. Default roles are given to every new user."
        actions={<AddRole />}
      />
      <RoleList />
    </div>
  )
}
