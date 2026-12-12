import { PageHeader } from '@/components/shared/PageHeader'
import { AddUser } from '@/components/user/AddUser'
import { UserList } from '@/components/user/UserList'
import { UserRound } from 'lucide-react'

export default function AdminUsersPage() {
  return (
    <div className="stack stack--lg">
      <PageHeader
        icon={<UserRound />}
        eyebrow="Identity"
        title="Users"
        description="Invite people, keep their details current, and decide what they can reach through roles and permissions."
        actions={<AddUser />}
      />
      <UserList />
    </div>
  )
}
