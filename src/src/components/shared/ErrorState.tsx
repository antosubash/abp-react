import { Button, Empty, EmptyActions, EmptyDescription, EmptyMedia, EmptyTitle } from '@nuvui/react'
import { CloudOff } from 'lucide-react'
import Link from 'next/link'
import './states.css'

type ErrorStateProps = {
  title?: string
  description?: string
}

/** What a panel shows when its data couldn't be loaded. */
export default function ErrorState({
  title = 'Something went sideways',
  description = "We couldn't load this right now. Check your connection, or head back home and try again.",
}: ErrorStateProps) {
  return (
    <Empty className="state state--error">
      <EmptyMedia>
        <CloudOff size={22} aria-hidden />
      </EmptyMedia>
      <EmptyTitle>{title}</EmptyTitle>
      <EmptyDescription>{description}</EmptyDescription>
      <EmptyActions>
        <Button asChild intent="secondary">
          <Link href="/">Take me home</Link>
        </Button>
      </EmptyActions>
    </Empty>
  )
}
