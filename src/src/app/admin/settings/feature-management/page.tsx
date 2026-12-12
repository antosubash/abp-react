import { FeatureManagement } from '@/components/settings/FeatureManagement'
import { SettingsShell } from '@/components/settings/SettingsShell'
import { PageHeader } from '@/components/shared/PageHeader'
import { ToggleRight } from 'lucide-react'

export default function FeatureManagementPage() {
  return (
    <div className="stack stack--lg">
      <PageHeader
        icon={<ToggleRight />}
        eyebrow="Settings"
        title="Feature management"
        description="Turn host-side features on or off. Each tenant's features are managed from Tenants."
      />
      <SettingsShell>
        <FeatureManagement />
      </SettingsShell>
    </div>
  )
}
