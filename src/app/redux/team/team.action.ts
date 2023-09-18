import { TeamFirebaseImplementation } from '../../../data/repositories/team/team.firebase'
import { TeamService } from '../../../domain/usecases/team.usecase'
import { Team, TeamMember, TeamPermission } from '../../../domain/entities/Team'
import { createAsyncThunk } from '@reduxjs/toolkit'
import { Member } from '../../../domain/entities/Member'
import {
    EmployementStatus,
    PERSONNEL_REPOSITORY,
    TRIPS_REPOSITORY,
    VEHICLE_REPOSITORY,
} from '../../../data/repositories/constants'
import { message } from 'antd'
import { doc, getDoc, updateDoc } from 'firebase/firestore'
import { db } from '../../../app/boot'
import { Personnel, Vehicle } from '@/domain/entities/Transport'
const localImpl = new TeamFirebaseImplementation()

export const deleteTrip = async (id: string) => {
    if (!id) return
    const ref = doc(db, TRIPS_REPOSITORY, id)
    await updateDoc(ref, {
        isRemoved: true,
    })
    message.success('Successfully deleted trip')
}
export const createTeam = async (payload: Team) => {
    const teamService = new TeamService(localImpl)
    return await teamService.createTeam(payload)
}
export const getUser = async (id: string) => {
    if (!id) return undefined
    const ref = doc(db, PERSONNEL_REPOSITORY, id)
    const snap = await getDoc(ref)
    return {
        ...snap.data(),
        id: snap.id,
    } as Personnel
}
export const getVehicle = async (id: string) => {
    if (!id) return
    const ref = doc(db, VEHICLE_REPOSITORY, id)
    const snap = await getDoc(ref)
    return {
        ...snap.data(),
        id: snap.id,
    } as Vehicle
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
    async (payload: { activeTeam: string; pageName: string }) => {
        const teamService = new TeamService(localImpl)
        const { activeTeam, ...rest } = payload
        return await teamService.getTeamMembers(activeTeam, rest)
    }
)

export const getTeamMemberPermission = (
    payload: {
        partnerCode: string
        memberId: string
    },
    callback: (permission: TeamPermission) => void
) => {
    const teamService = new TeamService(localImpl)
    return teamService.getTeamMemberPermission(payload, callback)
}

export const updateTeam = createAsyncThunk(
    'team/updateTeam',
    async (
        payload: Partial<Team> & {
            id: string
            modified?: number
            modifiedBy?: string
        }
    ) => {
        const teamService = new TeamService(localImpl)
        return await teamService.updateTeam(payload)
    }
)

export const addTeamMember = async (payload: Member, partnerCode: string) => {
    const teamService = new TeamService(localImpl)
    return await teamService.addTeamMember(payload, partnerCode)
}

export const removeTeamMember = async (
    memberId: string,
    status: EmployementStatus
) => {
    const teamService = new TeamService(localImpl)
    return await teamService.removeTeamMember(memberId, status)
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
