import { Spinner } from '@nuvui/react'
import './states.css'

/** A centered spinner for a panel that is fetching. */
export default function Loader({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="state state--loading" role="status">
      <Spinner size="lg" label={label} />
    </div>
  )
}
