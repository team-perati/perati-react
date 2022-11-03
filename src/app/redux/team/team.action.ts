import { TeamFirebaseImplementation } from '../../../data/repositories/team/team.firebase'
import { TeamService } from '../../../domain/usecases/team.usecase'
import { Team } from '../../../domain/entities/Team'
import { createAsyncThunk } from '@reduxjs/toolkit'
const localImpl = new TeamFirebaseImplementation()

export const createTeam = async (payload: Team) => {
    const teamService = new TeamService(localImpl)
    return await teamService.createTeam(payload)
}
export const getMyTeams = createAsyncThunk(
    'team/getMyTeams',
    async (payload: string[]): Promise<Team[]> => {
        const teamService = new TeamService(localImpl)
        return await teamService.getMyTeams(payload)
    }
)
