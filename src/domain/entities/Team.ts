import { memberStateInitialValues } from '../../app/pages/Member/UpdateMember'
import { User } from './default/AdminUser'
import { Member } from './Member'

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

interface TeamMate
    extends Omit<
        Member,
        | 'email'
        | 'firstName'
        | 'accountNumber'
        | 'phoneNumber'
        | 'tags'
        | 'name'
    > {
    id: string
    role: TeamRole
    status: TeamMemberStatus
    isRemoved: boolean
    dateAccepted: number
}

export type TeamMember = TeamMate & Partial<User>

export interface TeamPermission {
    role: TeamRole
    status: TeamMemberStatus
    isRemoved: boolean
    dateAccepted: number
}

const { email, firstName, accountNumber, phoneNumber, tags, name, ...rest } =
    memberStateInitialValues
export const teamMemberInitialState = rest
