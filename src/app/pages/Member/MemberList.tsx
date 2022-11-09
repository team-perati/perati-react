import './memberListContainer.css'
import React, { useEffect, useState } from 'react'
import {
    Button,
    Col,
    Divider,
    Dropdown,
    // Dropdown,
    Input,
    Menu,
    // Menu,
    message,
    Modal,
    Row,
    Statistic,
    Tag,
    Tooltip,
    Typography,
} from 'antd'
import {
    DeleteOutlined,
    EditOutlined,
    FilterOutlined,
    InfoCircleOutlined,
    // MoreOutlined,
    PlusOutlined,
} from '@ant-design/icons'
import { useAppDispatch, useAppSelector } from '../../store'
import {
    getMembers,
    removeMember,
    // updateMemberState,
} from '../../redux/members/members.slice'
import { shallowEqual } from 'react-redux'
import { Member } from '../../../domain/entities/Member'
import { Link, useNavigate } from 'react-router-dom'
import { updateSharesState } from '../../redux/shares/shares.slice'
import { memberStateInitialValues } from './UpdateMember'
import Table from '../../components/Table'
import YearSelection from '../Reports/MembersReceivableReport/components/YearSelection'
// import { ProCard } from '@ant-design/pro-components'
import { MemberReceivableReportSummary } from '../Reports/MembersReceivableReport/MembersReceivableReport'
import InviteMember from './InviteMember'

const MemberList = () => {
    const dispatch = useAppDispatch()
    const [toSearch, setToSearch] = useState('')
    const navigate = useNavigate()
    const { members, styles, currentYear, sysData, activeTeam } =
        useAppSelector(
            (state) => ({
                activeTeam: state.auth.user.activeTeam,
                members: state.members.members,
                styles: state.styles,
                currentYear: state.systemConfig.currentYear,
                sysData: state.systemConfig,
            }),
            shallowEqual
        )
    const [activeFilter, setActiveFilter] = useState('all')
    const [filteredMembers, setFilteredMembers] = useState<Member[]>([])
    const [defaultMember, setDefaultMember] = useState<Member[]>([])
    const [showInviteMember, setShowInviteMember] = useState(false)

    const [currentData, setCurrentData] =
        useState<MemberReceivableReportSummary>({
            totalShares: 0,
            totalIncome: 0,
            totalExpenses: 0,
            totalRemainingBalance: 0,
            totalUnpaidInterest: 0,
            totalWeightedShares: 0,
            totalPrincipalPaid: 0,
            overallLoan: 0,
        })

    const handleRemove = async (row: Member) => {
        await dispatch(removeMember(row.id))
        message.success('Successfully removed a member')
    }

    // const handleShowInviteMember = () => {
    //     setShowInviteMember(true)
    // }

    const handleCloseInviteMember = () => {
        setShowInviteMember(false)
    }

    const handleShowAddShare = (row: Member) => {
        dispatch(
            updateSharesState({
                name: 'addData',
                value: {
                    ...memberStateInitialValues,
                    ...row,
                    show: true,
                },
            })
        )
    }

    const handleViewUserShare = (row: Member) => {
        dispatch(
            updateSharesState({
                name: 'addData',
                value: {
                    ...row,
                    showUserSharesBreakdown: true,
                },
            })
        )
    }
    //
    // const handleApplyLoan = (row: Member) => {
    //     dispatch(
    //         updateMemberState({
    //             name: 'applyLoanData',
    //             value: {
    //                 ...row,
    //                 show: true,
    //                 memberId: row.id,
    //             },
    //         })
    //     )
    // }

    // const handlePayLoan = (row: Member) => {
    //     dispatch(
    //         updateLoanState({
    //             name: 'memberLoanData',
    //             value: {
    //                 memberId: row.id,
    //                 name: row.name,
    //                 show: true,
    //             },
    //         })
    //     )
    // }
    // const handleViewMemberLoanStatus = (row: Member) => {
    //     navigate(`/members/${row.id}/loans`)
    // }

    const handleSearch = (txt: string) => {
        setToSearch(txt)
    }

    useEffect(() => {
        const totalWeightedShares = parseFloat(
            (sysData.weightedMemberShares[currentYear]['Annual'] || 0).toFixed(
                2
            )
        )
        const totalShares = parseFloat(
            (sysData.memberShares[currentYear]['Annual'] || 0).toFixed(2)
        )
        setCurrentData({
            ...currentData,
            totalShares,
            totalWeightedShares,
        })
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [sysData])

    useEffect(() => {
        let timeout: any
        if (toSearch) {
            timeout = setTimeout(() => {
                const filtered = defaultMember.filter((member: Member) => {
                    const splittedTitle = member.name
                        .toLowerCase()
                        .replace(/ /g, '')
                    if (member.id === 'default') return false
                    return splittedTitle.includes(toSearch)
                })
                setFilteredMembers(filtered)
            }, 100)
        } else {
            setFilteredMembers(defaultMember)
        }
        return () => {
            timeout && clearTimeout(timeout)
        }
    }, [defaultMember, toSearch])

    useEffect(() => {
        setDefaultMember(
            members
                .filter(
                    (member: Member) =>
                        member.id === 'default' ||
                        member.memberShare[currentYear]
                )
                .map((member: Member) => ({
                    ...member,
                    totalIncomeContribution:
                        member.incomeContribution[currentYear] &&
                        member.incomeContribution[currentYear]['Annual']
                            ? member.incomeContribution[currentYear]['Annual']
                            : 0,
                    totalLoanContribution:
                        member.memberLoan[currentYear] &&
                        member.memberLoan[currentYear]['Annual']
                            ? member.memberLoan[currentYear]['Annual']
                            : 0,

                    totalContribution:
                        member.memberShare[currentYear] &&
                        member.memberShare[currentYear]['Annual']
                            ? member.memberShare[currentYear]['Annual']
                            : 0,
                    totalWeightedContribution:
                        member.weightedMemberShare[currentYear] &&
                        member.weightedMemberShare[currentYear]['Annual']
                            ? member.weightedMemberShare[currentYear]['Annual']
                            : 0,
                }))
        )
    }, [members, currentYear])

    useEffect(() => {
        dispatch(getMembers())
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    useEffect(() => {
        if (activeFilter === 'non-member') {
            setFilteredMembers(
                members.filter((data: Member) => data.id === 'default')
            )
        }
        if (activeFilter === 'member') {
            setFilteredMembers(
                members.filter((data: Member) => data.id !== 'default')
            )
        }
        if (activeFilter === 'all') {
            setFilteredMembers(members)
        }
    }, [activeFilter, members])
    return (
        <div>
            <YearSelection />
            <InviteMember
                visible={showInviteMember}
                onCancel={handleCloseInviteMember}
            />
            {/*<Card*/}
            {/*    bordered={false}*/}
            {/*    style={{ padding: 0 }}*/}
            {/*    bodyStyle={{ padding: 0 }}*/}
            {/*>*/}
            {/*    <Row align={'stretch'}>*/}
            {/*        <Col>*/}
            {/*            <ProCard bordered>*/}
            {/*                <Statistic*/}
            {/*                    title="Contribution"*/}
            {/*                    value={currentData.totalShares}*/}
            {/*                    prefix="₱"*/}
            {/*                    precision={2}*/}
            {/*                />*/}
            {/*            </ProCard>*/}
            {/*        </Col>*/}
            {/*        <Col>*/}
            {/*            <Divider type={'vertical'} style={{ height: '100%' }} />*/}
            {/*        </Col>*/}
            {/*        <Col>*/}
            {/*            <ProCard bordered>*/}
            {/*                <Statistic*/}
            {/*                    title="Weighted Contribution"*/}
            {/*                    value={currentData.totalWeightedShares}*/}
            {/*                    prefix="₱"*/}
            {/*                    precision={2}*/}
            {/*                />*/}
            {/*            </ProCard>*/}
            {/*        </Col>*/}
            {/*    </Row>*/}
            {/*</Card>*/}
            {/*<br />*/}
            <Divider
                style={{
                    marginTop: 0,
                }}
            />
            <Table
                dataSource={filteredMembers}
                style={{
                    marginTop: -20,
                }}
                headerTitle={
                    <Row gutter={[12, 12]}>
                        <Col>
                            <Link to={`/teams/${activeTeam}/members/add`}>
                                <Button
                                    size={'large'}
                                    shape={'round'}
                                    style={{
                                        backgroundColor: styles.primary,
                                        color: 'white',
                                    }}
                                >
                                    <PlusOutlined /> Member
                                </Button>
                            </Link>
                        </Col>
                        <Row>
                            <Col>
                                <Input
                                    size={'large'}
                                    value={toSearch}
                                    onChange={(e) =>
                                        handleSearch(e.target.value)
                                    }
                                    style={{
                                        maxWidth: 400,
                                    }}
                                    allowClear
                                    placeholder={'Please enter'}
                                    addonBefore={<>Search name</>}
                                />
                            </Col>
                            <Col>
                                <Dropdown
                                    trigger={['hover']}
                                    overlay={
                                        <Menu
                                            color={'black'}
                                            activeKey={activeFilter}
                                            onClick={(info) =>
                                                setActiveFilter(info.key)
                                            }
                                        >
                                            <Menu.Item key={'all'}>
                                                All
                                            </Menu.Item>
                                            <Menu.Item key={'non-member'}>
                                                Non-member
                                            </Menu.Item>
                                            <Menu.Item key={'member'}>
                                                Member-only
                                            </Menu.Item>
                                        </Menu>
                                    }
                                >
                                    <Button
                                        size={'large'}
                                        style={{
                                            backgroundColor: styles.primary,
                                            color: 'white',
                                        }}
                                    >
                                        <FilterOutlined />
                                    </Button>
                                </Dropdown>
                            </Col>
                        </Row>
                    </Row>
                }
                columnEmptyText={''}
                columns={[
                    {
                        dataIndex: 'name',
                        title: 'Name',
                        render: (_el, row: Member) => {
                            return (
                                <Row
                                    style={{
                                        cursor: 'default',
                                    }}
                                >
                                    <Col span={24}>
                                        <Row>
                                            <Col span={24}>
                                                <div
                                                    style={{
                                                        textTransform:
                                                            'capitalize',
                                                    }}
                                                >
                                                    <Typography.Text
                                                        style={{
                                                            fontWeight: 500,
                                                            fontSize: 14,
                                                        }}
                                                    >
                                                        {row.id === 'default'
                                                            ? 'system default'
                                                            : row.name}
                                                    </Typography.Text>
                                                </div>
                                            </Col>
                                        </Row>
                                        <Row>
                                            <Col span={24}>
                                                <Tag color={styles.primary}>
                                                    <Typography.Text
                                                        style={{
                                                            fontWeight: 500,
                                                            fontSize: 12,
                                                            color: 'white',
                                                        }}
                                                    >
                                                        {row.id === 'default'
                                                            ? 'non-member'
                                                            : 'member'}
                                                    </Typography.Text>
                                                </Tag>
                                            </Col>
                                        </Row>
                                    </Col>
                                </Row>
                            )
                        },
                    },

                    {
                        dataIndex: 'totalContribution',
                        title: 'Total Contribution',
                        sorter: {
                            compare: (a: any, b: any) =>
                                b.totalContribution - a.totalContribution,
                        },
                        renderText: (
                            text: any
                            // record: MemberReceivable,
                            // index: number,
                            // action: ProCoreActionType
                        ) => {
                            return (
                                <Statistic
                                    value={text}
                                    prefix={
                                        <Typography.Text>₱</Typography.Text>
                                    }
                                    prefixCls={'₱'}
                                    precision={2}
                                />
                            )
                        },
                    },
                    {
                        dataIndex: 'totalWeightedContribution',
                        title: 'Weighted Contribution',
                        sorter: {
                            compare: (a: any, b: any) =>
                                b.totalWeightedContribution -
                                a.totalWeightedContribution,
                        },
                        renderText: (
                            text: any
                            // record: MemberReceivable,
                            // index: number,
                            // action: ProCoreActionType
                        ) => {
                            return (
                                <Statistic
                                    value={text}
                                    prefix={
                                        <Typography.Text>₱</Typography.Text>
                                    }
                                    prefixCls={'₱'}
                                    precision={2}
                                />
                            )
                        },
                    },
                    {
                        dataIndex: 'totalLoanContribution',
                        title: 'Total Loan',
                        sorter: {
                            compare: (a: any, b: any) =>
                                b.totalLoanContribution -
                                a.totalLoanContribution,
                        },
                        renderText: (
                            text: any
                            // record: MemberReceivable,
                            // index: number,
                            // action: ProCoreActionType
                        ) => {
                            return (
                                <Statistic
                                    value={text}
                                    prefix={
                                        <Typography.Text>₱</Typography.Text>
                                    }
                                    prefixCls={'₱'}
                                    precision={2}
                                />
                            )
                        },
                    },

                    {
                        title: 'Actions',
                        key: 'option',
                        valueType: 'option',
                        align: 'center',

                        render: (_text, row: Member) => {
                            if (row.id === 'default') return []
                            return [
                                <Typography.Link
                                    onClick={() => handleShowAddShare(row)}
                                >
                                    Add Share
                                </Typography.Link>,
                                <Typography.Link
                                    onClick={() => handleViewUserShare(row)}
                                >
                                    View Shares
                                </Typography.Link>,
                                <Divider
                                    type={'vertical'}
                                    key={'divider-actions'}
                                />,
                                <span
                                    key={'edit-member'}
                                    onClick={() => {
                                        navigate(
                                            `teams/${activeTeam}/members/${row.id}`
                                        )
                                    }}
                                >
                                    <Tooltip title={'Update Member'}>
                                        <EditOutlined />
                                    </Tooltip>
                                </span>,
                                <Tooltip
                                    title={'Delete Member'}
                                    key={'delete-member'}
                                >
                                    <DeleteOutlined
                                        style={{ color: 'red' }}
                                        onClick={() => {
                                            const title = (
                                                <>
                                                    <Typography.Title level={4}>
                                                        Shares and Loans of this
                                                        member will be removed.
                                                        Proceed with caution!
                                                    </Typography.Title>
                                                </>
                                            )

                                            Modal.confirm({
                                                centered: true,
                                                title,

                                                okButtonProps: {
                                                    danger: true,
                                                    disabled:
                                                        row.id === 'default',
                                                },
                                                okText: 'Proceed Anyway',
                                                icon: (
                                                    <InfoCircleOutlined
                                                        style={{
                                                            color: 'red',
                                                        }}
                                                    />
                                                ),
                                                onOk: () => handleRemove(row),
                                                autoFocusButton: 'cancel',
                                            })
                                        }}
                                    />
                                </Tooltip>,
                            ]
                        },
                    },
                ]}
            />
            {/*<Card>*/}
            {/*    */}
            {/*</Card>*/}
        </div>
    )
}
export default MemberList
