'use client'

import { Button, toast } from '@nuvui/react'
import { Check, Copy } from 'lucide-react'
import { useState } from 'react'

/** A shell command with a button that copies it. */
export function CopyCommand({ command }: { command: string }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command)
      setCopied(true)
      toast('Copied to clipboard', { intent: 'success', description: command })
      setTimeout(() => setCopied(false), 1800)
    } catch {
      toast('Couldn’t copy', { intent: 'danger', description: 'Select the text and copy it.' })
    }
  }

  return (
    <div className="command">
      <span className="command__prompt" aria-hidden="true">
        $
      </span>
      <code className="command__text">{command}</code>
      <Button
        intent="ghost"
        size="sm"
        className="command__copy"
        onClick={copy}
        aria-label={copied ? 'Copied' : 'Copy command'}
      >
        {copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
      </Button>
    </div>
  )
}
