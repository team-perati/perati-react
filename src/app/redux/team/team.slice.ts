import { Team } from '@/domain/entities/Team'
import { createSlice } from '@reduxjs/toolkit'
import { getMyTeams } from './team.action'

interface TeamSlice {
    showCreateModal: boolean
    createModal: boolean
    selectedTeamId: string
    selectedTeamData: Team
    myTeams: Team[]
    loading: boolean
}

const initialTeamState: TeamSlice = {
    showCreateModal: false,
    createModal: false,
    selectedTeamId: '',
    selectedTeamData: {
        name: '',
        partnerCode: '',
        owner: '',
        avatar: '',
        members: {},
        memberIds: [],
    },
    myTeams: [],
    loading: false,
}

export const teamSlice = createSlice({
    name: 'team',
    initialState: initialTeamState,
    reducers: {
        updateTeamState: (
            state,
            action: {
                payload: Partial<TeamSlice>
            }
        ) => {
            return {
                ...state,
                ...action.payload,
            }
        },
    },
    extraReducers: (builder) => {
        builder.addCase(getMyTeams.fulfilled, (state: TeamSlice, action) => {
            state.myTeams = action.payload
        })
    },
})

export const { updateTeamState } = teamSlice.actions
