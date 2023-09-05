import { LinkOutlined, PlusCircleFilled } from '@ant-design/icons'
import { Button, Col, Modal, Row, Typography } from 'antd'
import { useEffect, useState } from 'react'
import { shallowEqual } from 'react-redux'
import { useAppSelector } from '../../../../store'
// import AddMember from '../../../Member/AddMember'

const AddTeammateButton = () => {
    const [partnerCode, setPartnerCode] = useState('')
    const { user } = useAppSelector(
        (state) => ({
            user: state.auth.user,
        }),
        shallowEqual
    )

    const [showModal, setShowModal] = useState(false)

    const handleShowModal = () => {
        setShowModal(true)
    }
    const handleCloseModal = () => {
        setShowModal(false)
    }

    // const handleAddMemberFinish = () => {
    //     handleCloseModal()
    // }
    useEffect(() => {
        if (!user || !user.activeTeam) return
        setPartnerCode(user.activeTeam)
        return () => {}
    }, [user])

    return (
        <div className="onboard-step-2">
            <Row justify="end" gutter={[12, 12]}>
                <Col>
                    <div
                        style={{
                            padding: 10,
                            backgroundColor: '#efefef',
                            borderRadius: 5,
                        }}
                    >
                        <LinkOutlined />
                    </div>
                </Col>
                <Col>
                    <Typography.Paragraph style={{ marginBottom: 0 }}>
                        Invite your team with a link
                    </Typography.Paragraph>
                    <Typography.Text
                        underline
                        style={{
                            userSelect: 'none',
                        }}
                        copyable={{
                            text:
                                window.location.origin +
                                `/invite/${partnerCode}?invitedBy=${user.id}`,
                        }}
                    >
                        /{partnerCode}
                    </Typography.Text>
                </Col>
            </Row>
            <br />
            <Row>
                <Col span={24}>
                    <Button
                        block
                        icon={<PlusCircleFilled />}
                        onClick={handleShowModal}
                    >
                        Add Member
                    </Button>
                </Col>
            </Row>
            <Modal
                footer={false}
                open={showModal}
                onCancel={handleCloseModal}
                bodyStyle={{ padding: 0 }}
            >
                {/* <AddMember isModal onFinish={handleAddMemberFinish} /> */}
            </Modal>
        </div>
    )
}
export default AddTeammateButton
