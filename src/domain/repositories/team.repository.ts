import { EmployementStatus } from '@/data/repositories/constants'
import { Member } from '../entities/Member'
import { Team, TeamMember, TeamPermission } from '../entities/Team'

export interface TeamRepository {
    createTeam: (payload: Team) => Promise<any>
    getMyTeam(teamId: string, callback: (payload: Team) => void): () => void
    getMyTeams: (payload: string[]) => Promise<Team[]>
    getTeamMembers: (partnerCode: string, payload: any) => Promise<Member[]>
    getTeamGroupMembers: (
        partnerCode: string,
        payload: any
    ) => Promise<Member[]>
    getTeamMember: (payload: {
        partnerCode: string
        memberId: string
    }) => Promise<TeamMember | undefined>
    addTeamMember(
        payload: Member,
        partnerCode: string
    ): Promise<boolean | string>
    removeTeamMember(
        memberId: string,
        status: EmployementStatus
    ): Promise<boolean>
    updateTeamMember(
        payload: Partial<TeamMember> & {
            id: string
            partnerCode: string
        }
    ): Promise<boolean>
    updateTeam(
        payload: Partial<Team> & {
            id: string
        }
    ): Promise<boolean>
    getTeamMemberPermission(
        payload: {
            partnerCode: string
            memberId: string
        },
        callback: (permission: TeamPermission) => void
    ): () => void
    addLoanToTeam(
        yearOfLoan: string,
        monthOfLoan: string,
        partnerCode: string,
        amount: number,
        remainingBalance: number
    ): Promise<boolean>
    addIncomeToTeam(
        partnerCode: string,
        yearOfPayment: string,
        monthOfPayment: string,
        incomeVal: number,
        principalVal: number,
        remainingVal: number
    ): Promise<boolean>
    addUnpaidInterestToSystem(
        partnerCode: string,
        yearOfPayment: string,
        monthOfPayment: string,
        amount: number,
        remove?: boolean
    ): Promise<boolean>
}
