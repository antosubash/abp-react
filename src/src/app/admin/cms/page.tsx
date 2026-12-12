'use client'
import { PageHeader } from '@/components/shared/PageHeader'
import { useGrantedPolicies } from '@/lib/hooks/useGrantedPolicies'
import { Permissions } from '@/lib/utils'
import { Button } from '@nuvui/react'
import {
  ArrowRight,
  Check,
  FileText,
  LayoutTemplate,
  Menu,
  MessageSquare,
  Plus,
  type LucideIcon,
} from 'lucide-react'
import Link from 'next/link'
import './cms-hub.css'

type HubArea = {
  href: string
  title: string
  description: string
  cta: string
  icon: LucideIcon
  tone: 'pages' | 'menus' | 'comments'
  points: string[]
}

const areas: HubArea[] = [
  {
    href: '/admin/cms/pages',
    title: 'Pages',
    description: 'Create and manage website pages with the visual page builder.',
    cta: 'View pages',
    icon: FileText,
    tone: 'pages',
    points: ['Drag-and-drop blocks', 'Custom slug, layout, CSS and JS', 'Preview on the live site'],
  },
  {
    href: '/admin/cms/menus',
    title: 'Menu items',
    description: 'Shape the site navigation: nest items, set their order and who sees them.',
    cta: 'View menu items',
    icon: Menu,
    tone: 'menus',
    points: ['Nested menus as a tree', 'Ordering and targets', 'Per-permission visibility'],
  },
  {
    href: '/admin/cms/comments',
    title: 'Comments',
    description: 'Manage user comments and feedback left on your pages.',
    cta: 'View comments',
    icon: MessageSquare,
    tone: 'comments',
    points: ['Review and moderate', 'See what visitors say', 'Keep discussions healthy'],
  },
]

export default function CmsPage() {
  const { can } = useGrantedPolicies()

  return (
    <div className="cms-hub stack stack--lg">
      <PageHeader
        icon={<LayoutTemplate />}
        eyebrow="Content"
        title="CMS Management"
        description="Manage your website content and user interactions, all in one place."
        actions={
          can(Permissions.CMSKIT_PAGES_CREATE) && (
            <Button asChild>
              <Link href="/admin/cms/pages/create">
                <Plus size={16} aria-hidden />
                Create Page
              </Link>
            </Button>
          )
        }
      />

      <nav aria-label="Content areas">
        <ul className="cms-hub__grid grid-auto">
          {areas.map(({ href, title, description, cta, icon: Icon, tone, points }) => (
            <li key={href} className="cms-hub__item">
              <Link href={href} className={`cms-hub__card cms-hub__card--${tone}`}>
                <span className="cms-hub__icon" aria-hidden="true">
                  <Icon size={24} />
                </span>
                <span className="cms-hub__text">
                  <span className="cms-hub__title">{title}</span>
                  <span className="cms-hub__description">{description}</span>
                </span>
                <span className="cms-hub__points">
                  {points.map((point) => (
                    <span key={point} className="cms-hub__point">
                      <Check size={14} aria-hidden />
                      {point}
                    </span>
                  ))}
                </span>
                <span className="cms-hub__cta">
                  {cta}
                  <ArrowRight size={16} aria-hidden className="cms-hub__arrow" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <section className="cms-hub__flow" aria-labelledby="cms-flow-title">
        <h2 id="cms-flow-title" className="cms-hub__flow-title">
          How it fits together
        </h2>
        <ol className="cms-hub__steps">
          <li className="cms-hub__step">
            <span className="cms-hub__step-number" aria-hidden="true">
              1
            </span>
            <span>
              <strong>Build a page</strong>
              <span className="text-sm text-muted"> with blocks in the visual editor.</span>
            </span>
          </li>
          <li className="cms-hub__step">
            <span className="cms-hub__step-number" aria-hidden="true">
              2
            </span>
            <span>
              <strong>Link it in a menu</strong>
              <span className="text-sm text-muted"> so visitors can find it.</span>
            </span>
          </li>
          <li className="cms-hub__step">
            <span className="cms-hub__step-number" aria-hidden="true">
              3
            </span>
            <span>
              <strong>Moderate comments</strong>
              <span className="text-sm text-muted"> as people respond.</span>
            </span>
          </li>
        </ol>
      </section>
    </div>
  )
}
