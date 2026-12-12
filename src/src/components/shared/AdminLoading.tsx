import { Card, CardContent, CardHeader, Skeleton } from '@nuvui/react'
import './admin-loading.css'

/** The dashboard's shape while its data is on the way. */
export function AdminLoading() {
  return (
    <div className="admin-loading stack stack--lg" aria-busy="true" aria-label="Loading dashboard">
      <div className="stack stack--sm">
        <Skeleton shape="text" className="admin-loading__eyebrow" />
        <Skeleton className="admin-loading__title" />
        <Skeleton shape="text" className="admin-loading__line" />
      </div>
      <div className="grid-auto">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton shape="text" className="admin-loading__line" />
            </CardHeader>
            <CardContent className="stack stack--sm">
              <Skeleton className="admin-loading__value" />
              <Skeleton shape="text" />
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardContent className="admin-loading__profile">
          <Skeleton shape="circle" className="admin-loading__avatar" />
          <div className="stack stack--sm admin-loading__grow">
            <Skeleton shape="text" className="admin-loading__line" />
            <Skeleton shape="text" />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
