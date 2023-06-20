import { memberStateInitialValues } from '../../app/pages/Member/UpdateMember'
import { initialSystemState } from '../../app/redux/system.slice'
import { User } from './default/AdminUser'
import { Member } from './Member'
import { SystemSettings } from './SystemSettings'

type TeamRole = 'owner' | 'editor' | 'viewer'

type TeamSettings = Omit<SystemSettings, 'notice'>
export interface Team extends TeamSettings {
    name: string
    partnerCode: string
    owner: string
    id?: string
    avatar: string
    address: string
    contactInfo: string
    email: string
    phone: string
    retainedEarnings: number
    savingsAccount: string[]
    vision: string
    mission: string
    coreValues: string[]
    socialGoals: string[]
    registrationNumber: string
    registrationDate: string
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
        'email' | 'accountNumber' | 'phoneNumber' | 'tags' | 'name'
    > {
    memberId: string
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
    memberId: string
}

const { email, accountNumber, phoneNumber, tags, name, ...restOfMemberState } =
    memberStateInitialValues
export const teamMemberInitialState = restOfMemberState

const { notice, ...restOfTeamState } = initialSystemState
export const teamInitialState = restOfTeamState
