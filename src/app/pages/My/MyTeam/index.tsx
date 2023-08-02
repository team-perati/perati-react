import 'intro.js/introjs.css'
import './index.css'
import {
    Button,
    Card,
    Col,
    Popconfirm,
    Row,
    Table,
    Tooltip,
    Typography,
} from 'antd'
import {
    ArrowLeftOutlined,
    MinusCircleOutlined,
    UserOutlined,
} from '@ant-design/icons'
// import AddTeammateButton from './components/AddTeammateButton'
import { useAppDispatch, useAppSelector } from '../../../store'
import {
    getTeamMembers,
    removeTeamMember,
    // updateTeamMember,
} from '../../../redux/team/team.action'
import { useNavigate, useParams } from 'react-router-dom'
import { shallowEqual } from 'react-redux'
import { TeamMember } from '../../../../domain/entities/Team'
import { updateTeamState } from '../../../redux/team/team.slice'
// import moment from 'moment'
import { useEffect } from 'react'
import { FaUserEdit } from 'react-icons/fa'

const MyPersonnel = () => {
    const { currentTeamMembers, activeTeam } = useAppSelector(
        (state) => ({
            currentTeamMembers: state.team.currentTeamMembers,
            activeTeam: state.auth.user.activeTeam,
        }),
        shallowEqual
    )
    // const [columns, setColumns] = useState<any[]>([])
    const dispatch = useAppDispatch()
    const params = useParams()
    const navigate = useNavigate()

    // const onSuccessRoleChange = async (team: TeamMember) => {
    //     const members = [...currentTeamMembers]
    //     const idx = members.findIndex((member) => member.id === team.id)
    //     if (idx < 0) return
    //     await updateTeamMember({
    //         id: team.id,
    //         partnerCode: activeTeam,
    //         role: team.role,
    //         dateAccepted: moment().unix(),
    //         status: 'accepted',
    //     })

    //     members[idx] = {
    //         ...members[idx],
    //         role: team.role,
    //         status: 'accepted',
    //         dateAccepted: moment().unix(),
    //     }

    //     dispatch(
    //         updateTeamState({
    //             currentTeamMembers: members,
    //         })
    //     )
    // }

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
        if (!activeTeam) return

        dispatch(
            getTeamMembers({
                activeTeam: activeTeam,
                pageName: 'My Team',
            })
        )
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTeam])

    const columns = [
        {
            title: 'Name',
            dataIndex: 'displayName',
            width: '50%',
            render: (text: string, row: any) => {
                return (
                    <Row align="middle" gutter={[12, 0]}>
                        <Col className="hide-on-mobile">
                            <p className="team-avatar">
                                <UserOutlined className="team-avatar-icon" />
                            </p>
                            {/* <Avatar
                                className="team-avatar"
                                // size={45}
                                icon={}
                            /> */}
                        </Col>
                        <Col>
                            <Row>
                                <Typography.Link
                                    style={{ fontSize: 18 }}
                                    onClick={() =>
                                        navigate(
                                            `/teams/${activeTeam}/personnel/${row.id}`
                                        )
                                    }
                                >
                                    {text}
                                </Typography.Link>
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
            title: 'Position',
            dataIndex: 'role',
            width: '50%',
            // render: (text: string, data: TeamMember) => {
            //     return (
            //         <div>
            //             {text}
            //         </div>
            //     )
            // },
        },
        {
            title: 'Actions',
            render: (data: TeamMember) => {
                return (
                    <Row wrap={false}>
                        <Col>
                            <Tooltip title={'Update personnel'}>
                                <Button
                                    type={'link'}
                                    onClick={() =>
                                        navigate(
                                            `/teams/${activeTeam}/personnel/${data.id}/update`,
                                            { state: data }
                                        )
                                    }
                                >
                                    <FaUserEdit style={{ fontSize: 20 }} />
                                </Button>
                            </Tooltip>
                        </Col>
                        <Col>
                            <Popconfirm
                                title={'Are you sure to remove this personnel?'}
                                okButtonProps={{
                                    style: {
                                        backgroundColor:
                                            'rgb(19, 121, 170, .9)',
                                        border: 'none',
                                        color: 'white',
                                    },
                                    // loading: isSaving,
                                }}
                                okText="Remove"
                                onConfirm={() => removeMember(data.id)}
                            >
                                <Button type="link" style={{ padding: 0 }}>
                                    <Tooltip title="Remove personnel">
                                        <MinusCircleOutlined
                                            style={{
                                                fontSize: 16,
                                                color: 'red',
                                            }}
                                        />
                                    </Tooltip>
                                </Button>
                            </Popconfirm>
                            {/* <TeamRole
                                key={data.id}
                                text={data.role}
                                row={data}
                                onSuccess={onSuccessRoleChange}
                                removeMember={removeMember}
                            /> */}
                        </Col>
                    </Row>
                )
            },
        },
    ]

    return (
        <div className="page-layout">
            {/* <Row align="middle" justify="space-between" gutter={[24, 24]}>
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
                <Col>
                    <AddTeammateButton />
                </Col>
            </Row> */}

            <div>
                <Button type="link" onClick={() => navigate(-1)}>
                    <ArrowLeftOutlined style={{ fontSize: 32 }} />
                </Button>
            </div>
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

export default MyPersonnel
