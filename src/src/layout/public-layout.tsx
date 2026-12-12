import TopNavBar from '@/components/navbar/top-nav-bar'
import { Brand } from '@/components/shared/Brand'
import { VersionDisplay } from '@/components/version-display'
import './public-layout.css'

export function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="public-layout">
      <TopNavBar />
      <main className="public-layout__main">{children}</main>
      <footer className="site-footer">
        <div className="site-footer__inner">
          <div className="site-footer__brand">
            <Brand />
            <p className="text-sm text-muted">
              The React front end for ABP Framework. Open source, MIT licensed.
            </p>
          </div>
          <nav className="site-footer__nav" aria-label="Footer">
            <a href="https://antosubash.github.io/abp-react/">Documentation</a>
            <a href="https://abp-react-storybook.antosubash.com">Components</a>
            <a href="https://github.com/antosubash/abp-react">GitHub</a>
            <a href="#">Terms</a>
            <a href="#">Privacy</a>
          </nav>
          <p className="site-footer__legal">
            &copy; {new Date().getFullYear()} AbpReact <span aria-hidden="true">·</span>{' '}
            <VersionDisplay />
          </p>
        </div>
      </footer>
    </div>
  )
}

export default PublicLayout
