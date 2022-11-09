import { Team, TeamMember, TeamPermission } from '../entities/Team'
import { TeamRepository } from '../repositories/team.repository'

export class TeamService {
    teamRepo: TeamRepository

    constructor(ir: TeamRepository) {
        this.teamRepo = ir
    }
    async createTeam(payload: Team): Promise<any> {
        return await this.teamRepo.createTeam(payload)
    }

    async getMyTeams(payload: string[]): Promise<Team[]> {
        return await this.teamRepo.getMyTeams(payload)
    }

    getMyTeam(teamId: string, callback: (payload: Team) => void): () => void {
        return this.teamRepo.getMyTeam(teamId, callback)
    }

    async getTeamMembers(partnerCode: string): Promise<TeamMember[]> {
        return await this.teamRepo.getTeamMembers(partnerCode)
    }

    async getTeamMemberPermission(payload: {
        partnerCode: string
        memberId: string
    }): Promise<TeamPermission> {
        return await this.teamRepo.getTeamMemberPermission(payload)
    }

    async addTeamMember(
        payload: TeamMember,
        partnerCode: string
    ): Promise<boolean> {
        return await this.teamRepo.addTeamMember(payload, partnerCode)
    }

    async removeTeamMember(
        memberId: string,
        partnerCode: string
    ): Promise<boolean> {
        return await this.teamRepo.removeTeamMember(memberId, partnerCode)
    }

    async updateTeamMember(
        payload: Partial<TeamMember> & {
            id: string
            partnerCode: string
        }
    ): Promise<boolean> {
        return await this.teamRepo.updateTeamMember(payload)
    }

    async updateTeam(
        payload: Partial<Team> & {
            id: string
        }
    ): Promise<boolean> {
        return await this.teamRepo.updateTeam(payload)
    }
}
