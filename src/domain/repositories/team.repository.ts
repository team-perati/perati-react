import { Team, TeamMember, TeamPermission } from '../entities/Team'

export interface TeamRepository {
    createTeam: (payload: Team) => Promise<any>
    getMyTeams: (payload: string[]) => Promise<Team[]>
    getTeamMembers: (partnerCode: string) => Promise<TeamMember[]>
    addTeamMember(payload: TeamMember, partnerCode: string): Promise<boolean>
    removeTeamMember(memberId: string, partnerCode: string): Promise<boolean>
    updateTeamMember(
        payload: Partial<TeamMember> & {
            id: string
            partnerCode: string
        }
    ): Promise<boolean>
    getTeamMemberPermission(payload: {
        partnerCode: string
        memberId: string
    }): Promise<TeamPermission>
}
