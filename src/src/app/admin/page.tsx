import { abpApplicationConfigurationGet, ApplicationConfigurationDto } from '@/client'
import '@/components/dashboard/dashboard.css'
import {
  Avatar,
  AvatarFallback,
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Separator,
  Stat,
  StatDescription,
  StatGroup,
  StatLabel,
  StatValue,
} from '@nuvui/react'
import {
  ArrowUpRight,
  Building2,
  CircleCheck,
  CircleX,
  Clock,
  Cog,
  FileText,
  Globe,
  Languages,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  UserRound,
  Users,
} from 'lucide-react'
import Link from 'next/link'

// Force dynamic rendering since this page uses server-side API calls and authentication
export const dynamic = 'force-dynamic'

const quickLinks = [
  { href: '/admin/users', label: 'Users', hint: 'Invite, edit and lock accounts', icon: UserRound },
  { href: '/admin/users/roles', label: 'Roles', hint: 'Group permissions by role', icon: Users },
  { href: '/admin/cms/pages', label: 'Pages', hint: 'Build pages visually', icon: FileText },
  { href: '/admin/tenants', label: 'Tenants', hint: 'Manage customer spaces', icon: Building2 },
  { href: '/admin/settings', label: 'Settings', hint: 'Email, features and more', icon: Cog },
]

function greeting(hour: number) {
  if (hour < 5) return 'Working late'
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

function Verified({ ok, label }: { ok?: boolean; label: string }) {
  return (
    <span className={`dashboard__check ${ok ? 'dashboard__check--ok' : 'dashboard__check--no'}`}>
      {ok ? <CircleCheck size={16} aria-hidden /> : <CircleX size={16} aria-hidden />}
      {label}: {ok ? 'verified' : 'not verified'}
    </span>
  )
}

/**
 * The admin home: who is signed in, the state of the tenant and session, and shortcuts
 * into each area. Next.js shows loading.tsx while the configuration loads.
 */
export default async function AdminIndex() {
  const response = await abpApplicationConfigurationGet()
  const appConfig = (response.data ?? {}) as ApplicationConfigurationDto
  const currentUser = appConfig.currentUser

  const fullName = [currentUser?.name, currentUser?.surName].filter(Boolean).join(' ')
  const initials =
    ((currentUser?.name?.[0] ?? '') + (currentUser?.surName?.[0] ?? '')).toUpperCase() ||
    (currentUser?.userName?.[0] ?? 'U').toUpperCase()
  const features = appConfig.globalFeatures?.enabledFeatures ?? []
  const roles = currentUser?.roles ?? []
  const tenantName = appConfig.currentTenant?.name || 'Host'

  return (
    <div className="dashboard stack stack--lg">
      {/* Welcome */}
      <section className="dashboard__welcome" aria-labelledby="dashboard-title">
        <div className="dashboard__welcome-text">
          <p className="dashboard__eyebrow">
            <Sparkles size={14} aria-hidden /> {greeting(new Date().getHours())}
          </p>
          <h1 id="dashboard-title" className="dashboard__title">
            Welcome back, <span className="text-gradient">{currentUser?.name || 'Administrator'}</span>
          </h1>
          <p className="dashboard__lead">
            Here&apos;s how your workspace looks right now.
          </p>
          <div className="cluster">
            <Badge intent="primary" variant="outline">
              <Globe size={12} aria-hidden /> {tenantName}
            </Badge>
            <Badge intent={currentUser?.isAuthenticated ? 'success' : 'danger'}>
              {currentUser?.isAuthenticated ? 'Signed in' : 'Not signed in'}
            </Badge>
            {roles.map((role) => (
              <Badge key={role}>{role}</Badge>
            ))}
          </div>
        </div>
        <div className="dashboard__identity glass">
          <Avatar size="lg" className="dashboard__avatar">
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div className="dashboard__identity-text">
            <p className="dashboard__name">{fullName || currentUser?.userName || 'Unknown user'}</p>
            <p className="text-sm text-muted truncate">
              <Mail size={12} aria-hidden className="icon" />{' '}
              {currentUser?.email || 'No email on file'}
            </p>
            <p className="text-xs text-muted">@{currentUser?.userName || 'n/a'}</p>
          </div>
        </div>
      </section>

      {/* Figures */}
      <StatGroup className="dashboard__stats">
        <Stat>
          <StatLabel className="dashboard__stat-label">
            <Building2 size={14} aria-hidden /> Multi-tenancy
          </StatLabel>
          <StatValue>{appConfig.multiTenancy?.isEnabled ? 'Enabled' : 'Disabled'}</StatValue>
          <StatDescription>
            {appConfig.multiTenancy?.isEnabled ? 'Each tenant is isolated' : 'Single tenant mode'}
          </StatDescription>
        </Stat>
        <Stat>
          <StatLabel className="dashboard__stat-label">
            <Globe size={14} aria-hidden /> Current tenant
          </StatLabel>
          <StatValue>{tenantName}</StatValue>
          <StatDescription>
            {appConfig.currentTenant?.isAvailable ? 'Available' : 'Host context'}
          </StatDescription>
        </Stat>
        <Stat>
          <StatLabel className="dashboard__stat-label">
            <Clock size={14} aria-hidden /> Session
          </StatLabel>
          <StatValue>{currentUser?.sessionId ? 'Active' : 'None'}</StatValue>
          <StatDescription className="text-mono">
            {currentUser?.sessionId ? `${currentUser.sessionId.substring(0, 8)}…` : 'No active session'}
          </StatDescription>
        </Stat>
        <Stat>
          <StatLabel className="dashboard__stat-label">
            <Sparkles size={14} aria-hidden /> Global features
          </StatLabel>
          <StatValue>{features.length}</StatValue>
          <StatDescription>{features.length === 1 ? 'feature enabled' : 'features enabled'}</StatDescription>
        </Stat>
      </StatGroup>

      <div className="dashboard__grid">
        {/* Quick links */}
        <Card className="dashboard__links">
          <CardHeader>
            <CardTitle>Jump back in</CardTitle>
            <CardDescription>The places you manage most.</CardDescription>
          </CardHeader>
          <CardContent>
            <nav aria-label="Admin shortcuts">
              <ul className="dashboard__link-list">
                {quickLinks.map(({ href, label, hint, icon: Icon }) => (
                  <li key={href}>
                    <Link href={href} className="dashboard__link">
                      <span className="dashboard__link-icon" aria-hidden="true">
                        <Icon size={18} />
                      </span>
                      <span className="dashboard__link-text">
                        <span className="dashboard__link-label">{label}</span>
                        <span className="text-xs text-muted">{hint}</span>
                      </span>
                      <ArrowUpRight size={16} aria-hidden className="dashboard__link-arrow" />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </CardContent>
        </Card>

        {/* Account */}
        <Card>
          <CardHeader>
            <CardTitle className="cluster">
              <ShieldCheck size={18} aria-hidden /> Account security
            </CardTitle>
            <CardDescription>Verification and roles for your account.</CardDescription>
          </CardHeader>
          <CardContent className="stack">
            <Verified ok={currentUser?.emailVerified} label="Email" />
            <Verified ok={currentUser?.phoneNumberVerified} label="Phone" />
            <Separator />
            <div className="stack stack--sm">
              <p className="text-sm text-muted">Roles</p>
              <div className="cluster">
                {roles.length > 0 ? (
                  roles.map((role) => (
                    <Badge key={role} intent="primary">
                      {role}
                    </Badge>
                  ))
                ) : (
                  <span className="text-sm">No roles assigned</span>
                )}
              </div>
            </div>
            {currentUser?.phoneNumber && (
              <p className="text-sm text-muted cluster">
                <Phone size={14} aria-hidden /> {currentUser.phoneNumber}
              </p>
            )}
          </CardContent>
        </Card>

        {/* System */}
        <Card className="dashboard__system">
          <CardHeader>
            <CardTitle className="cluster">
              <Cog size={18} aria-hidden /> System configuration
            </CardTitle>
            <CardDescription>How this ABP instance is set up.</CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="dashboard__facts">
              <div>
                <dt>
                  <Languages size={14} aria-hidden /> Culture
                </dt>
                <dd>{appConfig.localization?.currentCulture?.displayName || 'N/A'}</dd>
              </div>
              <div>
                <dt>
                  <FileText size={14} aria-hidden /> Default resource
                </dt>
                <dd>{appConfig.localization?.defaultResourceName || 'N/A'}</dd>
              </div>
              <div>
                <dt>
                  <Clock size={14} aria-hidden /> Time zone
                </dt>
                <dd>{appConfig.timing?.timeZone?.iana?.timeZoneName || 'N/A'}</dd>
              </div>
              <div>
                <dt>
                  <Clock size={14} aria-hidden /> Clock kind
                </dt>
                <dd>{appConfig.clock?.kind || 'N/A'}</dd>
              </div>
            </dl>
            {features.length > 0 && (
              <>
                <Separator className="dashboard__separator" />
                <div className="cluster">
                  {features.slice(0, 8).map((feature) => (
                    <Badge key={feature} variant="outline">
                      {feature}
                    </Badge>
                  ))}
                  {features.length > 8 && (
                    <Badge variant="outline">+{features.length - 8} more</Badge>
                  )}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
