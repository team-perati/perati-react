import { Team, TeamMember, TeamPermission } from '../entities/Team'

export interface TeamRepository {
    createTeam: (payload: Team) => Promise<any>
    getMyTeam(teamId: string, callback: (payload: Team) => void): () => void
    getMyTeams: (payload: string[]) => Promise<Team[]>
    getTeamMembers: (partnerCode: string) => Promise<TeamMember[]>
    getTeamMember: (payload: {
        partnerCode: string
        memberId: string
    }) => Promise<TeamMember | undefined>
    addTeamMember(payload: TeamMember, partnerCode: string): Promise<boolean>
    removeTeamMember(memberId: string, partnerCode: string): Promise<boolean>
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
    getTeamMemberPermission(payload: {
        partnerCode: string
        memberId: string
    }): Promise<TeamPermission>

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
