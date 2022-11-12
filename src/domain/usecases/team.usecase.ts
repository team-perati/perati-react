import { Team, TeamMember } from '../entities/Team'
import { TeamRepository } from '../repositories/team.repository'

export class TeamService {
    teamRepo: TeamRepository

    constructor(ir: TeamRepository) {
        this.teamRepo = ir
    }
    async createTeam(payload: Team) {
        return await this.teamRepo.createTeam(payload)
    }

    async getMyTeams(payload: string[]) {
        return await this.teamRepo.getMyTeams(payload)
    }

    getMyTeam(teamId: string, callback: (payload: Team) => void) {
        return this.teamRepo.getMyTeam(teamId, callback)
    }

    async getTeamMembers(partnerCode: string) {
        return await this.teamRepo.getTeamMembers(partnerCode)
    }

    async getTeamMemberPermission(payload: {
        partnerCode: string
        memberId: string
    }) {
        return await this.teamRepo.getTeamMemberPermission(payload)
    }

    async addTeamMember(payload: TeamMember, partnerCode: string) {
        return await this.teamRepo.addTeamMember(payload, partnerCode)
    }

    async removeTeamMember(memberId: string, partnerCode: string) {
        return await this.teamRepo.removeTeamMember(memberId, partnerCode)
    }

    async updateTeamMember(
        payload: Partial<TeamMember> & {
            id: string
            partnerCode: string
        }
    ) {
        return await this.teamRepo.updateTeamMember(payload)
    }

    async getTeamMember(payload: { partnerCode: string; memberId: string }) {
        return await this.teamRepo.getTeamMember(payload)
    }

    async updateTeam(
        payload: Partial<Team> & {
            id: string
        }
    ) {
        return await this.teamRepo.updateTeam(payload)
    }
}
