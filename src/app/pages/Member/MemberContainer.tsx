import { Col, Row } from 'antd'
import MemberList from './MemberList'
import { Outlet } from 'react-router-dom'
// import AddShare from './Shares/AddShare'
import MemberSharesBreakdown from './Shares/MemberSharesBreakdown'
// import ApplyLoan from './loans/ApplyLoan'
// import ViewLoanPayments from './loans/ViewLoanPayments'

function MembersContainer() {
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
