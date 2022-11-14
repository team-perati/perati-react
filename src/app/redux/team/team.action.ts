import { TeamFirebaseImplementation } from '../../../data/repositories/team/team.firebase'
import { TeamService } from '../../../domain/usecases/team.usecase'
import { Team, TeamMember, TeamPermission } from '../../../domain/entities/Team'
import { createAsyncThunk } from '@reduxjs/toolkit'
const localImpl = new TeamFirebaseImplementation()

export const createTeam = async (payload: Team) => {
    const teamService = new TeamService(localImpl)
    return await teamService.createTeam(payload)
}
export const getMyTeams = createAsyncThunk(
    'team/getMyTeams',
    async (payload: string[]) => {
        const teamService = new TeamService(localImpl)
        return await teamService.getMyTeams(payload)
    }
)

export const getTeam = async (payload: string): Promise<Team | undefined> => {
    const teamService = new TeamService(localImpl)
    const team = await teamService.getMyTeams([payload])
    if (!team) return undefined
    if (!team[0]) return undefined
    return team[0]
}

export const getMyTeam = (
    payload: string,
    callback: (payload: Team) => void
) => {
    const teamService = new TeamService(localImpl)
    return teamService.getMyTeam(payload, callback)
}

export const getTeamMembers = createAsyncThunk(
    'team/getTeamMembers',
    async (partnerCode: string): Promise<TeamMember[]> => {
        const teamService = new TeamService(localImpl)
        return await teamService.getTeamMembers(partnerCode)
    }
)

export const getTeamMemberPermission = createAsyncThunk(
    'team/getTeamMemberPermission',
    async (payload: {
        partnerCode: string
        memberId: string
    }): Promise<TeamPermission> => {
        const teamService = new TeamService(localImpl)
        return await teamService.getTeamMemberPermission(payload)
    }
)

export const updateTeam = createAsyncThunk(
    'team/updateTeam',
    async (
        payload: Partial<Team> & {
            id: string
        }
    ) => {
        const teamService = new TeamService(localImpl)
        return await teamService.updateTeam(payload)
    }
)

export const addTeamMember = async (
    payload: TeamMember,
    partnerCode: string
) => {
    const teamService = new TeamService(localImpl)
    return await teamService.addTeamMember(payload, partnerCode)
}

export const removeTeamMember = async (
    memberId: string,
    partnerCode: string
) => {
    const teamService = new TeamService(localImpl)
    return await teamService.removeTeamMember(memberId, partnerCode)
}

export const updateTeamMember = async (
    payload: Partial<TeamMember> & {
        id: string
        partnerCode: string
    }
) => {
    const teamService = new TeamService(localImpl)
    return await teamService.updateTeamMember(payload)
}

export const getTeamMember = async (payload: {
    partnerCode: string
    memberId: string
}) => {
    const teamService = new TeamService(localImpl)
    return await teamService.getTeamMember(payload)
}

export const addTeamExpense = async (payload: {
    partnerCode: string
    memberId: string
}) => {
    const teamService = new TeamService(localImpl)
    return await teamService.getTeamMember(payload)
}
