import { ProCard } from '@ant-design/pro-components'
import {
    Button,
    Col,
    // Dropdown,
    Grid,
    Input,
    Row,
    Tooltip,
    Typography,
} from 'antd'
import React, { useEffect, useState } from 'react'
import { useAppDispatch, useAppSelector } from '../../store'
import { shallowEqual } from 'react-redux'
import Table from '../../components/Table'
// import { MinusCircleOutlined } from '@ant-design/icons'
import { FaUserEdit } from 'react-icons/fa'
import { Personnel } from '../../../domain/entities/Transport'
// import EmployeeAvatar from '../../components/EmployeeAvatar'
import {
    TEAM_GROUP_REPOSITORY,
    // employeeStatus,
    positions,
} from '../../../data/repositories/constants'
import { TeamMember } from '../../../domain/entities/Team'
// import { useNavigate } from 'react-router-dom'
import { HiUserGroup } from 'react-icons/hi2'
import AddGroup from './AddGroup'
import {
    getTeamGroupMembers,
    // getTeamMembers,
} from '../../redux/team/team.action'
import { collection, query, where, onSnapshot } from 'firebase/firestore'
import { db } from '../../boot'
import { updateTeamState } from '../../redux/team/team.slice'
import { TeamGroup } from '../../../domain/entities/Group'
import { SearchOutlined } from '@ant-design/icons'

function TeamContainer() {
    const { xs } = Grid.useBreakpoint()
    const { styles, activeTeam, teamGroups, members } = useAppSelector(
        (state) => ({
            styles: state.styles,
            email: state.auth.user.email,
            activeTeam: state.team.selectedTeamData.partnerCode,
            teamGroups: state.team.teamGroups || [],
            members: state.team.currentTeamMembers || [],
        }),
        shallowEqual
    )
    const [filteredGroups, setFilteredGroups] = useState(teamGroups)
    const [showNewTeam, setShowNewTeam] = useState(false)
    const [toEdit, setToEdit] = useState<TeamGroup | null>(null)
    const cachedFilters = localStorage.getItem('teamsFilters')
    const filters = cachedFilters ? JSON.parse(cachedFilters) : []
    const [currentFilters, setCurrentFilters] = useState(filters)

    const handleNewTeam = () => {
        setShowNewTeam(true)
        setToEdit(null)
    }
    const cancelNewTeam = () => {
        setShowNewTeam(false)
        setToEdit(null)
    }
    // const removeMember = (id: string) => {}
    // const handleShow = (data: any) => {}
    // const navigate = useNavigate()

    const handleUpdateTeam = (team: TeamGroup) => {
        // eslint-disable-next-line no-console
        // console.log(team)
        setToEdit(team)
        setShowNewTeam(true)
    }
    const columns: any = [
        {
            title: 'Name',
            dataIndex: 'name',
            sorter: (a: Personnel, b: Personnel) =>
                a.lastName.localeCompare(b.lastName),

            defaultSortOrder: 'ascend',
            render: (text: string, row: Personnel) => {
                // eslint-disable-next-line no-console
                // console.log(row.idUrl)

                // return <EmployeeAvatar employee={row} initials={false} />
                return text
            },
        },
        {
            title: 'Team Leader',
            dataIndex: 'supervisorId',
            render: (text: string, data: TeamMember) => {
                const val = members.find((pos) => pos.id === text)
                return <div>{val?.email}</div>
            },
        },
        {
            title: 'Members',
            dataIndex: 'members',
            filters: positions.map((pos) => ({
                text: pos.label,
                value: pos.value,
            })),
            onFilter: (value: string, record: any) =>
                record.role.indexOf(value) === 0,
            sorter: (a: Personnel, b: Personnel) =>
                a.role.localeCompare(b.role),
            // specify the condition of filtering result
            // here is that finding the name started with `value`
            width: '50%',
            render: (text: string[], data: TeamMember) => {
                // eslint-disable-next-line no-console
                // console.log(text)
                const memberProfiles = []
                text.forEach((id) => {
                    const member = members.find((pos) => pos.id === id)
                    if (member) {
                        memberProfiles.push()
                    }
                })
                // const val = members.find((pos) => pos.id === text)
                return <div>{text.length}</div>
            },
            filteredValue: currentFilters,
        },
        {
            title: 'Actions',
            render: (data: any) => {
                return (
                    <Row wrap={false} gutter={[12, 12]}>
                        {/* <Col>
                            <Tooltip title={'Employee Time In/Out'}>
                                <Button
                                    type={'link'}
                                    onClick={() => handleShow(data)}
                                    style={{ padding: 0 }}
                                >
                                    <FaUserClock style={{ fontSize: 20 }} />
                                </Button>
                            </Tooltip>
                        </Col> */}
                        <Col>
                            <Tooltip title={'Update'}>
                                <Button
                                    type={'link'}
                                    onClick={() => handleUpdateTeam(data)}
                                    style={{ padding: 0 }}
                                >
                                    <FaUserEdit style={{ fontSize: 20 }} />
                                </Button>
                            </Tooltip>
                        </Col>
                        <Col>
                            {/* <Popconfirm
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
                                    <Tooltip title="Resign employee">
                                        <MinusCircleOutlined
                                            style={{
                                                fontSize: 16,
                                                color: 'red',
                                            }}
                                        />
                                    </Tooltip>
                                </Button>
                            </Popconfirm> */}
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
    const dispatch = useAppDispatch()
    const [toSearch, setToSearch] = useState('')

    const handleSearch = (e: string) => {
        setToSearch(e)
    }
    useEffect(() => {
        if (!activeTeam) return
        dispatch(
            getTeamGroupMembers({
                activeTeam,
                pageName: 'share',
            })
        )
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTeam])

    useEffect(() => {
        if (!activeTeam) return
        const ref = collection(db, TEAM_GROUP_REPOSITORY)
        const q = query(
            ref,
            where('partnerCode', '==', activeTeam),
            where('isRemoved', '==', false)
        )

        const unsub = onSnapshot(q, async (docSnap) => {
            // const source = docSnap.metadata.fromCache ? 'local cache' : 'server'
            const data = docSnap.docs.map((docSnaps) => {
                return {
                    ...docSnaps.data(),
                    id: docSnaps.id,
                } as any
            })
            // const promises = await Promise.all(data)
            dispatch(
                updateTeamState({
                    teamGroups: data,
                })
            )
        })
        return () => unsub()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTeam])

    useEffect(() => {
        let timeout: any
        if (toSearch) {
            timeout = setTimeout(() => {
                const filtered = [...teamGroups].filter((team) => {
                    const splittedTitle = (team.name as string)
                        .toLowerCase()
                        .replace(/ /g, '')
                    const member = members.find(
                        (member) => team.supervisorId === member.id
                    )
                    let splittedEmail = ''
                    if (member) {
                        splittedEmail = member.email || ''
                    }
                    // const splittedEmail = (team.email as string)
                    //     .toLowerCase()
                    //     .replace(/ /g, '')
                    return (
                        splittedTitle.includes(toSearch.toLowerCase()) ||
                        splittedEmail.includes(toSearch.toLowerCase())
                    )
                })
                setFilteredGroups(filtered)
            }, 100)
        } else {
            setFilteredGroups(teamGroups)
        }
        return () => {
            timeout && clearTimeout(timeout)
        }
    }, [teamGroups, toSearch, activeTeam, members])
    // const [status, setStatus] = useState('active')
    return (
        <div>
            {showNewTeam && (
                <AddGroup onCancel={cancelNewTeam} toEdit={toEdit} />
            )}
            <div className="page-layout">
                <ProCard.Group direction={'row'}>
                    <ProCard
                        style={{
                            maxHeight: 100,
                            cursor: 'pointer',
                        }}
                        bodyStyle={{
                            maxHeight: 100,
                            padding: 16,
                        }}
                        onClick={handleNewTeam}
                        colSpan={xs ? 100 : '200px'}
                    >
                        <Row justify={'center'} align={'middle'}>
                            <Col>
                                <HiUserGroup
                                    style={{
                                        fontSize: xs ? 16 : 28,
                                        color: styles.primary,
                                    }}
                                />
                            </Col>
                        </Row>
                        <Row justify={'center'} align={'middle'}>
                            <Col>
                                <Button
                                    style={{
                                        color: styles.primary,
                                        fontSize: xs ? 16 : 20,
                                        padding: 0,
                                    }}
                                    type={'text'}
                                    onClick={handleNewTeam}
                                >
                                    New Team
                                </Button>
                            </Col>
                        </Row>
                    </ProCard>
                </ProCard.Group>
            </div>
            <br />
            <div className="page-layout">
                <div
                    style={{
                        padding: '16px 0',
                    }}
                >
                    <Row
                        align={'middle'}
                        gutter={[
                            {
                                xs: 6,
                                md: 12,
                            },
                            {
                                xs: 6,
                                md: 12,
                            },
                        ]}
                        wrap={false}
                    >
                        <Col>
                            <Input
                                value={toSearch}
                                autoFocus
                                onChange={(e) => handleSearch(e.target.value)}
                                allowClear
                                placeholder={'Search name/team lead'}
                                suffix={
                                    <Button
                                        icon={<SearchOutlined />}
                                        type="link"
                                    />
                                }
                                // addonBefore={xs ? null : <>Search name</>}
                            />
                        </Col>
                        {/* <Col>
                            <Dropdown
                                menu={{
                                    items: employeeStatus.map((status) => ({
                                        label: status.label,
                                        key: status.value,
                                    })),
                                    onClick: (selected) =>
                                        setStatus(selected.key),
                                    activeKey: status,
                                }}
                                trigger={['click']}
                            >
                                <FilterFilled
                                    style={{
                                        color: styles.primary,
                                        fontSize: 24,
                                    }}
                                />
                            </Dropdown>
                        </Col> */}
                    </Row>
                </div>
                <Table
                    cardBordered
                    scroll={{ x: 800 }}
                    dataSource={filteredGroups}
                    pagination={{
                        showTotal(total, range) {
                            return (
                                <Typography.Text>
                                    <Typography.Text type="secondary">
                                        {range[0]} - {range[1]}
                                    </Typography.Text>
                                    {' of '}
                                    <Typography.Text
                                        style={{ fontWeight: 'bold' }}
                                    >
                                        {total}
                                    </Typography.Text>
                                </Typography.Text>
                            )
                        },
                    }}
                    style={{
                        // padding: '0 12px 0',
                        borderRadius: 10,
                    }}
                    onChange={(pagination: any, filters: any) => {
                        // eslint-disable-next-line no-console
                        // console.log(filters);
                        localStorage.setItem(
                            'personnelFilters',
                            JSON.stringify(filters['role'])
                        )
                        setCurrentFilters(filters['role'])
                    }}
                    columns={columns}
                    toolBarRender={false}
                />
            </div>
        </div>
    )
}

export default TeamContainer
