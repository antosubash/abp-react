import { ChangePassword } from '@/components/profile/ChangePassword'
import { ProfileHeader } from '@/components/profile/ProfileHeader'
import { PageHeader } from '@/components/shared/PageHeader'
import { KeyRound } from 'lucide-react'

export default function ChangePasswordPage() {
  return (
    <div className="stack stack--lg">
      <PageHeader
        icon={<KeyRound />}
        eyebrow="Account"
        title="Change password"
        description="Keep your account safe with a strong password you don't use anywhere else."
      />
      <ProfileHeader />
      <ChangePassword />
    </div>
  )
}
