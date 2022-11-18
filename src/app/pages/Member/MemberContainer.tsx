import { Col, Row } from 'antd'
import MemberList from './MemberList'
import { Outlet } from 'react-router-dom'
// import AddShare from './Shares/AddShare'
import MemberSharesBreakdown from './Shares/MemberSharesBreakdown'
import { useEffect } from 'react'
import { shallowEqual } from 'react-redux'
import { getTeamMembers } from '../../redux/team/team.action'
import { useAppDispatch, useAppSelector } from '../../store'
// import ApplyLoan from './loans/ApplyLoan'
// import ViewLoanPayments from './loans/ViewLoanPayments'

function MembersContainer() {
    const dispatch = useAppDispatch()
    const { currentYear, activeTeam } = useAppSelector(
        (state) => ({
            activeTeam: state.auth.user.activeTeam,
            currentYear: state.systemConfig.currentYear,
        }),
        shallowEqual
    )
    useEffect(() => {
        if (!activeTeam) return
        dispatch(
            getTeamMembers({
                activeTeam,
                currentYear,
                pageName: 'Receivable',
            })
        )
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTeam])
    return (
        <div className="page-layout">
            <Row>
                <Col span={24}>
                    <MemberSharesBreakdown />
                    {/* <AddShare /> */}
                    {/* <ApplyLoan /> */}
                    {/* <ViewLoanPayments /> */}
                    <Row>
                        <Col span={24}>
                            <MemberList />
                        </Col>
                    </Row>
                </Col>
                <Outlet />
            </Row>
        </div>
    )
}

export default MembersContainer
