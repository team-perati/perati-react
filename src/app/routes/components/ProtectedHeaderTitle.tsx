import { updateTeamState } from '../../../app/redux/team/team.slice'
import { useAppDispatch, useAppSelector } from '../../../app/store'
import {
    PlusCircleFilled,
    UpOutlined,
    DownOutlined,
    CheckOutlined,
    LineOutlined,
} from '@ant-design/icons'
import { Row, Col, Dropdown, Typography, Menu, Avatar, Divider } from 'antd'
import { shallowEqual } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import logo from '../../../assets/mainicon1280x654.png'
import { updateUser } from '../../../app/redux/auth/auth.slice'
import { Team } from '../../../domain/entities/Team'
import { useEffect } from 'react'

const ProtectedHeaderTitle = () => {
    const dispatch = useAppDispatch()
    const navigate = useNavigate()

    const { currentTeam, styles, myTeams, userId, activeTeam } = useAppSelector(
        (state) => ({
            currentTeam: state.team.selectedTeamData,
            myTeams: state.team.myTeams,
            styles: state.styles,
            userId: state.auth.user.id,
            activeTeam: state.auth.user.activeTeam,
        }),
        shallowEqual
    )

    const toggleCreateTeamModal = () => {
        dispatch(
            updateTeamState({
                showCreateModal: true,
            })
        )
    }

    const handleSelectTeam = async (team: Team) => {
        dispatch(
            updateUser({
                id: userId as string,
                activeTeam: team.partnerCode,
            })
        )
    }

    useEffect(() => {
        if (!activeTeam) return
        if (!myTeams.length) return
        const myTeam = myTeams.find((team) => team.partnerCode === activeTeam)
        if (!myTeam) return
        dispatch(
            updateTeamState({
                selectedTeamData: myTeam,
            })
        )

        navigate(`/teams/${myTeam.partnerCode}`, {
            replace: true,
        })
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTeam, myTeams])
    return (
        <Row justify={'center'} align="middle" gutter={[6, 0]}>
            <Col>
                <img
                    onClick={() => navigate(`teams/${activeTeam}/members`)}
                    src={logo}
                    style={{
                        height: 30,
                    }}
                    alt=""
                />
            </Col>
            <Col>
                <div
                    style={{
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                    }}
                >
                    <LineOutlined
                        rotate={120}
                        style={{ fontSize: 30, color: '#e5e5e5' }}
                    />
                </div>
            </Col>
            <Col>
                <Row align="middle" gutter={[6, 0]}>
                    <Col className="team-header-container">
                        <Row
                            align="middle"
                            gutter={[6, 0]}
                            style={{ cursor: 'pointer', userSelect: 'none' }}
                            onClick={() => navigate(`/teams/${activeTeam}`)}
                        >
                            <Col>
                                <Avatar
                                    size={30}
                                    style={{
                                        background: `linear-gradient(rgba(${currentTeam.avatar}, 1), rgba(${currentTeam.avatar}, 0.5))`,
                                    }}
                                />
                            </Col>
                            <Col>
                                <div style={{ marginTop: 4 }}>
                                    <span
                                        style={{
                                            fontWeight: 500,
                                            fontSize: 18,
                                        }}
                                    >
                                        {currentTeam.name}
                                    </span>
                                </div>
                            </Col>
                        </Row>
                    </Col>
                    <Col>
                        <Dropdown
                            trigger={['click']}
                            placement="bottomCenter"
                            overlay={
                                <div
                                    style={{
                                        padding: '16px 16px 10px',
                                        backgroundColor: 'white',
                                        border: '1px solid #eaeaea',
                                        borderRadius: 5,
                                    }}
                                >
                                    <Typography.Paragraph
                                        type={'secondary'}
                                        style={{ marginBottom: 0 }}
                                    >
                                        Teams
                                    </Typography.Paragraph>
                                    <Menu
                                        style={{
                                            width: 280,
                                            boxShadow: 'none',
                                        }}
                                        activeKey={currentTeam.partnerCode}
                                    >
                                        {myTeams.map((team) => {
                                            return (
                                                <Menu.Item
                                                    key={team.partnerCode}
                                                    onClick={() =>
                                                        handleSelectTeam(team)
                                                    }
                                                >
                                                    <Row
                                                        style={{
                                                            borderRadius: 5,
                                                        }}
                                                    >
                                                        <Col>
                                                            <Avatar
                                                                size={30}
                                                                style={{
                                                                    background: `linear-gradient(rgba(${team.avatar}, 1), rgba(${team.avatar}, 0.5))`,
                                                                }}
                                                            />
                                                        </Col>
                                                        <Col>
                                                            <span
                                                                style={{
                                                                    marginLeft: 8,
                                                                    color: '#333',
                                                                    fontSize: 16,
                                                                }}
                                                            >
                                                                {team.name}
                                                            </span>
                                                        </Col>
                                                        {team.partnerCode ===
                                                        currentTeam.partnerCode ? (
                                                            <Col flex={1}>
                                                                <Row justify="end">
                                                                    <Col>
                                                                        <CheckOutlined />
                                                                    </Col>
                                                                </Row>
                                                            </Col>
                                                        ) : null}
                                                    </Row>
                                                </Menu.Item>
                                            )
                                        })}
                                        <Divider
                                            style={{ margin: '14px 0 10px' }}
                                        />
                                        <Menu.Item
                                            key="create-team"
                                            onClick={toggleCreateTeamModal}
                                        >
                                            <Row
                                                style={{
                                                    borderRadius: 5,
                                                }}
                                            >
                                                <Col>
                                                    <PlusCircleFilled
                                                        style={{
                                                            fontSize: 24,
                                                            color: styles.primary,
                                                        }}
                                                    />
                                                </Col>
                                                <Col>
                                                    <span
                                                        style={{
                                                            marginLeft: 8,
                                                            color: '#333',
                                                            fontSize: 16,
                                                        }}
                                                    >
                                                        Create a team
                                                    </span>
                                                </Col>
                                            </Row>
                                        </Menu.Item>
                                    </Menu>
                                </div>
                            }
                        >
                            <div className="switch-teams">
                                <Row align={'top'}>
                                    <Col span={24}>
                                        <Row>
                                            <UpOutlined
                                                style={{
                                                    fontSize: 12,
                                                    fontWeight: 500,
                                                }}
                                            />
                                        </Row>
                                        <Row>
                                            <DownOutlined
                                                style={{
                                                    fontSize: 12,
                                                    fontWeight: 500,
                                                }}
                                            />
                                        </Row>
                                    </Col>
                                </Row>
                            </div>
                        </Dropdown>
                    </Col>
                </Row>
            </Col>
            {/* )} */}
        </Row>
    )
}

export default ProtectedHeaderTitle
