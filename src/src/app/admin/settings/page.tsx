import { Emailing } from '@/components/settings/Emailing'
import { SettingsShell } from '@/components/settings/SettingsShell'
import { PageHeader } from '@/components/shared/PageHeader'
import { Cog } from 'lucide-react'

export default function SettingsPage() {
  return (
    <div className="stack stack--lg">
      <PageHeader
        icon={<Cog />}
        eyebrow="Administration"
        title="Settings"
        description="How this app sends email and which features the host has turned on."
      />
      <SettingsShell>
        <Emailing />
      </SettingsShell>
    </div>
  )
}
