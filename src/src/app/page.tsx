import { CopyCommand } from '@/components/landing/CopyCommand'
import { CountUp } from '@/components/landing/CountUp'
import { HeroBackdrop } from '@/components/landing/HeroBackdrop'
import '@/components/landing/landing.css'
import { CtaBackdrop, Marquee } from '@/components/landing/Motion'
import { GithubIcon } from '@/components/shared/GithubIcon'
import PublicLayout from '@/layout/public-layout'
import { Button, HoloCard, TextReveal, TextShimmer } from '@nuvui/react'
import {
  ArrowRight,
  BookOpen,
  Boxes,
  Check,
  Cpu,
  Database,
  Globe,
  LayoutDashboard,
  Palette,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

const features = [
  {
    icon: Boxes,
    title: 'A real design system',
    text: 'nuvui components with tokens, dark mode and accessibility built in. No copy-pasted UI folder to maintain.',
    points: ['Sidebar, dialogs, tables and forms', 'Light and dark, from one attribute', 'Keyboard and screen reader ready'],
    size: 'wide',
  },
  {
    icon: ShieldCheck,
    title: 'Enterprise security',
    text: 'OpenID Connect sign-in, role-based permissions and multi-tenancy, straight from ABP.',
    points: ['PKCE code flow', 'Permission-aware UI', 'Tenant switching'],
    size: 'tall',
  },
  {
    icon: Palette,
    title: 'Visual page builder',
    text: 'Puck CMS lets editors drag blocks onto a page and publish without a deploy.',
    points: ['Drag-and-drop blocks', 'Live preview'],
  },
  {
    icon: Database,
    title: 'ABP integration',
    text: 'A typed client generated from your Swagger, wired to TanStack Query.',
    points: ['Generated API client', 'Cached queries'],
  },
  {
    icon: Cpu,
    title: 'Modern stack',
    text: 'Next.js 16 App Router, React 19 and strict TypeScript end to end.',
    points: ['Server components', 'Streaming'],
  },
  {
    icon: Globe,
    title: 'Ready to deploy',
    text: 'A standalone build in a slim Docker image, with analytics hooks for Umami and GA.',
    points: ['Docker image', 'SEO metadata'],
    size: 'wide',
  },
] as const

const steps = [
  {
    title: 'Install the template',
    text: 'Add the ABP React template to the dotnet CLI.',
    command: 'dotnet new install Anto.Abp.React.Template',
  },
  {
    title: 'Create your project',
    text: 'Point it at your ABP API and generate the app.',
    command: 'dotnet new abp-react -o my-app --apiUrl https://your-api.com',
  },
  {
    title: 'Start building',
    text: 'Run the dev server and open the admin.',
    command: 'cd my-app && pnpm dev',
  },
]

const stack = [
  'Next.js 16',
  'React 19',
  'TypeScript',
  'nuvui',
  'ABP Framework',
  'TanStack Query',
  'OpenIddict',
  'Puck CMS',
  'Docker',
  'Storybook',
]

/** The public landing page. */
export default async function Home() {
  return (
    <PublicLayout>
      {/* ---------------- Hero ---------------- */}
      <HeroBackdrop>
        <div className="hero__inner">
          <div className="hero__copy">
            <a className="hero__pill" href="#features">
              <Sparkles size={14} aria-hidden />
              <TextShimmer>Rebuilt on the nuvui design system</TextShimmer>
              <ArrowRight size={14} aria-hidden />
            </a>
            <h1 className="hero__title">
              <TextReveal
                lines={[
                  'Admin apps for ABP',
                  <span key="2" className="text-gradient">
                    that feel extraordinary.
                  </span>,
                ]}
              />
            </h1>
            <p className="hero__lead">
              AbpReact is a production-ready Next.js front end for ABP Framework: identity,
              tenants, permissions, a visual CMS and a polished admin, ready on day one.
            </p>
            <div className="hero__actions">
              <Button asChild size="lg" className="hero__primary">
                <Link href="/admin">
                  <Zap size={18} aria-hidden />
                  Open the admin
                </Link>
              </Button>
              <Button asChild size="lg" intent="secondary">
                <a href="https://github.com/antosubash/abp-react" target="_blank" rel="noreferrer">
                  <GithubIcon size={18} aria-hidden />
                  Star on GitHub
                </a>
              </Button>
            </div>
            <ul className="hero__checks" aria-label="Highlights">
              <li>
                <Check size={14} aria-hidden /> MIT licensed
              </li>
              <li>
                <Check size={14} aria-hidden /> Multi-tenant
              </li>
              <li>
                <Check size={14} aria-hidden /> Dark mode
              </li>
            </ul>
          </div>

          <div className="hero__visual">
            <div className="hero__halo" aria-hidden="true" />
            <HoloCard className="hero__card">
              <div className="hero__card-chrome" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <Image
                src="/img/macbook.png"
                alt="The AbpReact admin dashboard on a laptop"
                width={900}
                height={600}
                priority
                className="hero__image"
              />
              <div className="hero__float hero__float--a glass">
                <ShieldCheck size={16} aria-hidden />
                <span>
                  <strong>Permissions</strong> synced
                </span>
              </div>
              <div className="hero__float hero__float--b glass">
                <LayoutDashboard size={16} aria-hidden />
                <span>
                  <strong>3 tenants</strong> online
                </span>
              </div>
            </HoloCard>
          </div>
        </div>
      </HeroBackdrop>

      {/* ---------------- Stats ---------------- */}
      <section className="stats" aria-label="AbpReact in numbers">
        <div className="stats__inner">
          <div className="stats__item">
            <p className="stats__value">
              <CountUp to={79} />+
            </p>
            <p className="stats__label">UI components</p>
          </div>
          <div className="stats__item">
            <p className="stats__value">
              <CountUp to={1} format="percent" />
            </p>
            <p className="stats__label">TypeScript</p>
          </div>
          <div className="stats__item">
            <p className="stats__value">
              <CountUp to={6} />
            </p>
            <p className="stats__label">Admin modules</p>
          </div>
          <div className="stats__item">
            <p className="stats__value">
              <CountUp to={20} />+
            </p>
            <p className="stats__label">Page builder blocks</p>
          </div>
        </div>
      </section>

      {/* ---------------- Features ---------------- */}
      <section id="features" className="section">
        <div className="section__inner">
          <header className="section__header">
            <p className="section__eyebrow">Everything included</p>
            <h2 className="section__title">
              <TextReveal
                trigger="view"
                lines={['The whole foundation,', 'not just the login page.']}
              />
            </h2>
            <p className="section__lead">
              Identity, tenants, settings, permissions and content are wired up and styled, so
              your team starts on the features that matter.
            </p>
          </header>

          <div className="bento">
            {features.map(({ icon: Icon, title, text, points, ...rest }) => (
              <article
                key={title}
                className={`bento__card ${'size' in rest ? `bento__card--${rest.size}` : ''}`}
              >
                <span className="bento__icon" aria-hidden="true">
                  <Icon size={22} />
                </span>
                <h3 className="bento__title">{title}</h3>
                <p className="bento__text">{text}</p>
                <ul className="bento__points">
                  {points.map((point) => (
                    <li key={point}>
                      <Check size={14} aria-hidden />
                      {point}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Stack marquee ---------------- */}
      <Marquee items={stack} label="Built with" />

      {/* ---------------- Getting started ---------------- */}
      <section id="getting-started" className="section">
        <div className="section__inner">
          <header className="section__header">
            <p className="section__eyebrow">Getting started</p>
            <h2 className="section__title">From zero to admin in three commands.</h2>
          </header>
          <ol className="steps">
            {steps.map((step, i) => (
              <li key={step.title} className="steps__item">
                <span className="steps__number" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="steps__title">{step.title}</h3>
                <p className="steps__text">{step.text}</p>
                <CopyCommand command={step.command} />
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------------- Call to action ---------------- */}
      <section className="section section--cta">
        <CtaBackdrop>
          <div className="cta__inner">
            <h2 className="cta__title">Ready to build something remarkable?</h2>
            <p className="cta__lead">
              Explore the admin, browse the components, or read the docs. It&apos;s all open
              source.
            </p>
            <div className="hero__actions cta__actions">
              <Button asChild size="lg">
                <Link href="/admin">
                  Explore the admin
                  <ArrowRight size={18} aria-hidden />
                </Link>
              </Button>
              <Button asChild size="lg" intent="secondary">
                <a href="https://abp-react-storybook.antosubash.com" target="_blank" rel="noreferrer">
                  <Palette size={18} aria-hidden />
                  Storybook
                </a>
              </Button>
              <Button asChild size="lg" intent="ghost">
                <a href="https://antosubash.github.io/abp-react/" target="_blank" rel="noreferrer">
                  <BookOpen size={18} aria-hidden />
                  Documentation
                </a>
              </Button>
            </div>
          </div>
        </CtaBackdrop>
      </section>
    </PublicLayout>
  )
}
