import { useEffect } from 'react'
import { shallowEqual } from 'react-redux'
import { useAppSelector } from '../../../store'
import { updateTeamState } from '../../../redux/team/team.slice'
import { useAppDispatch } from '../../../store'
import CreateTeamModal from '../MyTeam/CreateTeamModal'

const OnboardTeam = () => {
    const dispatch = useAppDispatch()

    const { showCreateModal, user } = useAppSelector(
        (state) => ({
            showCreateModal: state.team.showCreateModal,
            user: state.auth.user,
        }),
        shallowEqual
    )

    useEffect(() => {
        if (user.activeTeam === "" && showCreateModal === false) {

            dispatch(
                updateTeamState({
                    showCreateModal: true,
                })
            )
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user.activeTeam, showCreateModal])

    return (
        <div>
            <CreateTeamModal onBoard />
        </div>
    )
}

export default OnboardTeam
