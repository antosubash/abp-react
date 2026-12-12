'use client'

import { IdentityUserUpdateDto } from '@/client'
import { Button } from '@nuvui/react'
import { ShieldCheck } from 'lucide-react'
import Link from 'next/link'

type UserPermissionProps = {
  userDto: IdentityUserUpdateDto
  userId: string
  onDismiss: () => void
}

/** A link to the permissions page of one user. */
export const UserPermission = ({ userDto, onDismiss }: UserPermissionProps) => {
  return (
    <Button asChild intent="ghost">
      <Link href={`/admin/permissions/user/${userDto.userName}`} onClick={onDismiss}>
        <ShieldCheck size={16} aria-hidden />
        Manage permissions
      </Link>
    </Button>
  )
}
