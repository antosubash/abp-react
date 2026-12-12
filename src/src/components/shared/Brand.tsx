import { cn } from '@/lib/utils'
import './brand.css'

type BrandProps = {
  /** A short tag after the name, such as "Admin". */
  tag?: string
  className?: string
}

/** The AbpReact mark and wordmark. Decorative mark, the name is real text. */
export function Brand({ tag, className }: BrandProps) {
  return (
    <span className={cn('brand', className)}>
      <span className="brand__mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none">
          <path
            d="M12 2.5 20.5 7v10L12 21.5 3.5 17V7z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M12 7.5 16.2 10v4.9L12 17.4l-4.2-2.5V10z"
            fill="currentColor"
            opacity="0.9"
          />
        </svg>
      </span>
      <span className="brand__name">
        Abp<span className="brand__name-accent">React</span>
      </span>
      {tag && <span className="brand__tag">{tag}</span>}
    </span>
  )
}
