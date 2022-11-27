import { useEffect } from 'react'
import { shallowEqual } from 'react-redux'
import { getMemberLoans } from '../../../../redux/loans/loans.slice'
import { useAppDispatch, useAppSelector } from '../../../../store'
import YearSelection from '../../MembersReceivableReport/components/YearSelection'
import LoanTable from '../components/LoanTable'

const MemberLoansReport = () => {
    const { user, memberLoans, teamMemberId } = useAppSelector(
        (state) => ({
            user: state.auth.user,
            memberLoans: state.loans.memberLoans,
            teamMemberId: state.team.currentTeamPermission.memberId,
        }),
        shallowEqual
    )
    const dispatch = useAppDispatch()

    useEffect(() => {
        if (!user.activeTeam) return
        dispatch(
            getMemberLoans({
                memberId: teamMemberId,
                partnerCode: user.activeTeam,
            })
        )
        // dispatch(getTeamMembers(activeTeam))
        // dispatch(getSystemConfig())
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user, teamMemberId])

    return (
        <div className="page-layout">
            <YearSelection />
            <LoanTable dataSource={memberLoans} headerTitle isViewer />
        </div>
    )
}

export default MemberLoansReport
