'use client'

import { IdentityRoleUpdateDto } from '@/client'
import { Button } from '@nuvui/react'
import { ShieldCheck } from 'lucide-react'
import Link from 'next/link'

type RolePermissionProps = {
  roleDto: IdentityRoleUpdateDto
  onDismiss: () => void
}

/** A link to the permissions page of one role. */
export const RolePermission = ({ roleDto, onDismiss }: RolePermissionProps) => {
  return (
    <Button asChild intent="ghost">
      <Link href={`/admin/permissions/role/${roleDto.name}`} onClick={onDismiss}>
        <ShieldCheck size={16} aria-hidden />
        Manage permissions
      </Link>
    </Button>
  )
}
