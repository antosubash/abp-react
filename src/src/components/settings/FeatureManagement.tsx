'use client'
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Separator,
} from '@nuvui/react'
import { CircleCheck, ToggleRight } from 'lucide-react'
import { useState } from 'react'
import { Features } from './Features'
import './settings.css'

export const FeatureManagement = () => {
  const [showFeatureDialog, setShowFeatureDialog] = useState(false)

  return (
    <Card>
      {showFeatureDialog && <Features onDismiss={() => setShowFeatureDialog(false)} />}
      <CardHeader>
        <CardTitle asChild>
          <h2 className="cluster">
            <ToggleRight size={18} aria-hidden className="settings-card__icon" />
            Host features
          </h2>
        </CardTitle>
        <CardDescription>
          Features the host side of the app can turn on or off, independent of any tenant.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="feature-management__intro">
          <span className="feature-management__tile" aria-hidden="true">
            <ToggleRight size={22} />
          </span>
          <div>
            <p>You can manage the host side features from one place.</p>
            <ul className="feature-management__points">
              <li>
                <CircleCheck size={14} aria-hidden />
                Changes apply to the host, not to tenants
              </li>
              <li>
                <CircleCheck size={14} aria-hidden />
                Each tenant&apos;s features are set from the Tenants page
              </li>
            </ul>
          </div>
        </div>
      </CardContent>
      <Separator />
      <CardFooter>
        <Button onClick={() => setShowFeatureDialog(true)}>Manage host features</Button>
      </CardFooter>
    </Card>
  )
}
