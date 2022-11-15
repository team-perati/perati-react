import { LinkOutlined } from '@ant-design/icons'
import { Col, Row, Typography } from 'antd'
import { useEffect, useState } from 'react'
import { shallowEqual } from 'react-redux'
import { useAppSelector } from '../../../../store'

const AddTeammateButton = () => {
    const [partnerCode, setPartnerCode] = useState('')
    const { user } = useAppSelector(
        (state) => ({
            user: state.auth.user,
        }),
        shallowEqual
    )

    // const [showModal, setShowModal] = useState(false)

    // const handleShowModal = () => {
    //     setShowModal(true)
    // }
    // const handleCloseModal = () => {
    //     setShowModal(false)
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
        </div>
    )
}
export default AddTeammateButton
