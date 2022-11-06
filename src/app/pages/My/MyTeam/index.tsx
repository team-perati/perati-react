import './index.css'
import { Avatar, Card, Col, Row, Table, Typography } from 'antd'
import { UserOutlined } from '@ant-design/icons'
import AddTeammateButton from './components/AddTeammateButton'
import { useAppDispatch, useAppSelector } from '../../../store'
import { useEffect } from 'react'
import {
    getTeamMembers,
    removeTeamMember,
    updateTeamMember,
} from '../../../redux/team/team.action'
import { useParams } from 'react-router-dom'
import { shallowEqual } from 'react-redux'
import { TeamMember } from '../../../../domain/entities/Team'
import TeamRole from './components/TeamRole'
import { updateTeamState } from '../../../redux/team/team.slice'
import moment from 'moment'

const MyTeam = () => {
    const { currentTeamMembers, activeTeam } = useAppSelector(
        (state) => ({
            errMessage: state.auth.errMessage,
            currentTeamMembers: state.team.currentTeamMembers,
            activeTeam: state.auth.user.activeTeam,
        }),
        shallowEqual
    )
    // const [columns, setColumns] = useState<any[]>([])
    const dispatch = useAppDispatch()
    const params = useParams()

    const onSuccessRoleChange = async (team: TeamMember) => {
        const members = [...currentTeamMembers]
        const idx = members.findIndex((member) => member.id === team.id)
        if (idx < 0) return
        await updateTeamMember({
            id: team.id,
            partnerCode: activeTeam,
            role: team.role,
            dateAccepted: moment().unix(),
            status: 'accepted',
        })

        members[idx] = {
            ...members[idx],
            role: team.role,
            status: 'accepted',
            dateAccepted: moment().unix(),
        }

        dispatch(
            updateTeamState({
                currentTeamMembers: members,
            })
        )
    }

    const removeMember = async (id: string) => {
        const members = [...currentTeamMembers]
        const idx = members.findIndex((member) => member.id === id)
        if (idx < 0) return
        await removeTeamMember(id, params.teamId as string)

        members.splice(idx, 1)
        dispatch(
            updateTeamState({
                currentTeamMembers: members,
            })
        )
    }

    useEffect(() => {
        if (!params) return
        if (!params.teamId) return
        dispatch(getTeamMembers(params.teamId))
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [params.teamId])

    const columns = [
        {
            title: 'Team Member',
            dataIndex: 'displayName',
            width: '60%',
            render: (text: string, row: any) => {
                return (
                    <Row align="middle" gutter={[12, 0]} wrap={false}>
                        <Col>
                            <Avatar
                                size={45}
                                style={{
                                    fontSize: 20,
                                }}
                                icon={
                                    <UserOutlined
                                        style={{
                                            fontSize: 28,
                                            marginLeft: 2,
                                        }}
                                    />
                                }
                            />
                        </Col>
                        <Col>
                            <Row>
                                <Col>
                                    <Typography.Text className="primary-text">
                                        {text}
                                    </Typography.Text>
                                </Col>
                            </Row>
                            <Row>
                                <Col>
                                    <Typography.Text
                                        style={{ fontSize: 12 }}
                                        className="secondary-text"
                                    >
                                        {row.email}
                                    </Typography.Text>
                                </Col>
                            </Row>
                        </Col>
                    </Row>
                )
            },
        },
        {
            title: 'Role',
            dataIndex: 'role',

            render: (text: string, data: TeamMember) => {
                return (
                    <TeamRole
                        key={data.id}
                        text={text}
                        team={data}
                        onSuccess={onSuccessRoleChange}
                        removeMember={removeMember}
                    />
                )
            },
        },
    ]

    return (
        <div
            className="page-layout"
            style={{
                borderRadius: 10,
            }}
        >
            <Row align="middle">
                <Col>
                    <Typography.Title
                        style={{
                            marginBottom: 0,
                        }}
                    >
                        My Team
                    </Typography.Title>
                    <div>
                        <Typography.Text>
                            List of people your team leader added to be part of
                            this team
                        </Typography.Text>
                    </div>
                </Col>
                <Col flex={1}>
                    <AddTeammateButton />
                </Col>
            </Row>
            <br />
            <br />
            <Card
                bodyStyle={{
                    padding: 0,
                    borderRadius: 10,
                }}
                style={{
                    borderRadius: 10,
                    padding: 0,
                    boxShadow:
                        '0 1px 2px 0 rgb(60 64 67 / 30%), 0 1px 3px 1px rgb(60 64 67 / 15%)',
                }}
            >
                <Table
                    dataSource={currentTeamMembers}
                    className="team-table"
                    style={{
                        // padding: '0 12px 0',
                        borderRadius: 10,
                    }}
                    columns={columns}
                    bordered={false}
                />
            </Card>
        </div>
    )
}

export default MyTeam
