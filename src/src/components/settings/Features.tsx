'use client'
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Empty,
  EmptyDescription,
  EmptyMedia,
  EmptyTitle,
} from '@nuvui/react'
import { ToggleRight } from 'lucide-react'
import { useEffect, useState } from 'react'

type FeaturesProps = {
  onDismiss: () => void
}
export const Features = ({ onDismiss }: FeaturesProps) => {
  const [open, setOpen] = useState(false)
  const onCloseEvent = () => {
    setOpen(false)
    onDismiss()
  }

  useEffect(() => {
    setOpen(true)
  }, [])

  return (
    <Dialog open={open} onOpenChange={onCloseEvent}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Host features</DialogTitle>
          <DialogDescription>Features that apply to the host side of the app.</DialogDescription>
        </DialogHeader>
        <Empty>
          <EmptyMedia>
            <ToggleRight size={22} aria-hidden />
          </EmptyMedia>
          <EmptyTitle>No features available</EmptyTitle>
          <EmptyDescription>
            There isn&apos;t any feature the host can change right now.
          </EmptyDescription>
        </Empty>
        <DialogFooter>
          <DialogClose asChild>
            <Button intent="secondary">Cancel</Button>
          </DialogClose>
          <Button disabled>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
