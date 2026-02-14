import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/db'
import { Role } from '@prisma/client'

export async function checkRole(workspaceId: string, allowedRoles: Role[]) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { authorized: false, error: 'Unauthenticated' }
    }

    // Check the StaffRole table (WorkspaceMember in our schema)
    const membership = await prisma.workspaceMember.findFirst({
        where: {
            workspaceId,
            userId: user.id
        },
        select: {
            role: true
        }
    })

    if (!membership) {
        return { authorized: false, error: 'Not a member of this workspace' }
    }

    if (!allowedRoles.includes(membership.role)) {
        return { authorized: false, error: `Insufficient permissions. Required: ${allowedRoles.join(', ')}` }
    }

    return { authorized: true, user: user, role: membership.role }
}
