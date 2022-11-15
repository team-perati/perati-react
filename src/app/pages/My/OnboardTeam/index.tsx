import React, { useEffect } from 'react'
import { updateTeamState } from '../../../redux/team/team.slice'
import { useAppDispatch } from '../../../store'
import CreateTeamModal from '../MyTeam/CreateTeamModal'

const OnboardTeam = () => {
    const dispatch = useAppDispatch()

    useEffect(() => {
        dispatch(
            updateTeamState({
                showCreateModal: true,
            })
        )
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    return (
        <div>
            <CreateTeamModal onBoard />
        </div>
    )
}

export default OnboardTeam
