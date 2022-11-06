import { Actions } from './default/actions'
import { User } from './default/AdminUser'

type TeamRole = 'owner' | 'editor' | 'viewer'
export interface Team {
    name: string
    partnerCode: string
    owner: string
    id?: string
    avatar: string
    // memberIds: string[]
    // members: {
    //     [key: string]: TeamRole
    // }
}

type success = 'accepted'
type pending = 'pending'
type rejected = 'rejected'
type TeamMemberStatus = success | pending | rejected

interface TeamMate extends Actions {
    id: string
    role: TeamRole
    status: TeamMemberStatus
    isRemoved: boolean
    dateAccepted: number
}

export type TeamMember = TeamMate & Partial<User>

export type TeamPermission = Omit<
    TeamMember,
    'id' | 'creation' | 'modified' | 'modifiedBy'
>
