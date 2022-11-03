import { Team } from '../entities/Team'

export interface TeamRepository {
    createTeam: (payload: Team) => Promise<any>
    getMyTeams: (payload: string[]) => Promise<Team[]>
}
