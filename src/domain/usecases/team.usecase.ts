import { Team } from '../entities/Team'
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
}
