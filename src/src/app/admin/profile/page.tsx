import { ProfileHeader } from '@/components/profile/ProfileHeader'
import { ProfileSettings } from '@/components/profile/ProfileSettings'
import { PageHeader } from '@/components/shared/PageHeader'
import { UserRound } from 'lucide-react'

export default function ProfilePage() {
  return (
    <div className="stack stack--lg">
      <PageHeader
        icon={<UserRound />}
        eyebrow="Account"
        title="Profile"
        description="Your name, contact details and how you sign in."
      />
      <ProfileHeader />
      <ProfileSettings />
    </div>
  )
}
