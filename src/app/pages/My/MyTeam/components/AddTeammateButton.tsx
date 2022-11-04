import { LinkOutlined } from '@ant-design/icons'
import { Col, Row, Typography } from 'antd'
import { shallowEqual } from 'react-redux'
import { useAppSelector } from '../../../../store'

const AddTeammateButton = () => {
    const { currentTeam, user } = useAppSelector(
        (state) => ({
            currentTeam: state.team.selectedTeamData,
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
    return (
        <>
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
                                window.location.host +
                                '/invite/' +
                                currentTeam.partnerCode +
                                `?invitedBy=${user.id}`,
                        }}
                    >
                        /{currentTeam.partnerCode}
                    </Typography.Text>
                </Col>
            </Row>
        </>
    )
}
export default AddTeammateButton
