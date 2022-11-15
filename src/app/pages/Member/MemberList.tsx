import './memberListContainer.css'
import { useEffect, useState } from 'react'
import { Button, Col, Input, Row, Statistic, Typography } from 'antd'
import {
    SearchOutlined,
    // MoreOutlined,
} from '@ant-design/icons'
import { useAppDispatch, useAppSelector } from '../../store'
import { shallowEqual } from 'react-redux'
import { updateSharesState } from '../../redux/shares/shares.slice'
import Table from '../../components/Table'
import YearSelection from '../Reports/MembersReceivableReport/components/YearSelection'
// import { ProCard } from '@ant-design/pro-components'
import { TeamMember } from '../../../domain/entities/Team'
import { getTeamMembers } from '../../redux/team/team.action'

const MemberList = () => {
    const dispatch = useAppDispatch()
    const [toSearch, setToSearch] = useState('')
    const [searchValue, setSearchValue] = useState('')
    // const navigate = useNavigate()
    const { members, currentYear, activeTeam } = useAppSelector(
        (state) => ({
            activeTeam: state.auth.user.activeTeam,
            members: state.team.currentTeamMembers,
            currentYear: state.systemConfig.currentYear,
        }),
        shallowEqual
    )
    // const [activeFilter, setActiveFilter] = useState('all')
    const [filteredMembers, setFilteredMembers] = useState<TeamMember[]>([])
    const [defaultMember, setDefaultMember] = useState<TeamMember[]>([])
    // const [showInviteMember, setShowInviteMember] = useState(false)

    // const [currentData, setCurrentData] =
    //     useState<MemberReceivableReportSummary>({
    //         totalShares: 0,
    //         totalIncome: 0,
    //         totalExpenses: 0,
    //         totalRemainingBalance: 0,
    //         totalUnpaidInterest: 0,
    //         totalWeightedShares: 0,
    //         totalPrincipalPaid: 0,
    //         overallLoan: 0,
    //     })

    // const handleRemove = async (row: TeamMember) => {
    //     await dispatch(removeMember(row.id))
    //     message.success('Successfully removed a member')
    // }

    // const handleShowInviteMember = () => {
    //     setShowInviteMember(true)
    // }

    const handleViewUserShare = (row: TeamMember) => {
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

    // useEffect(() => {
    //     const totalWeightedShares = parseFloat(
    //         (sysData.weightedMemberShares[currentYear]['Annual'] || 0).toFixed(
    //             2
    //         )
    //     )
    //     const totalShares = parseFloat(
    //         (sysData.memberShares[currentYear]['Annual'] || 0).toFixed(2)
    //     )
    //     setCurrentData({
    //         ...currentData,
    //         totalShares,
    //         totalWeightedShares,
    //     })
    //     // eslint-disable-next-line react-hooks/exhaustive-deps
    // }, [sysData])

    useEffect(() => {
        let timeout: any
        if (toSearch) {
            timeout = setTimeout(() => {
                const filtered = defaultMember.filter((member: TeamMember) => {
                    const splittedTitle =
                        member.displayName ||
                        member.firstName +
                            member.lastName.toLowerCase().replace(/ /g, '')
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
                .filter((member: TeamMember) => member.memberShare[currentYear])
                .map((member: TeamMember) => ({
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
                    totalRemainingBalance:
                        member.memberLoanRemainingBalance[currentYear] &&
                        member.memberLoanRemainingBalance[currentYear]['Annual']
                            ? member.memberLoanRemainingBalance[currentYear][
                                  'Annual'
                              ]
                            : 0,
                }))
        )
    }, [members, currentYear])

    useEffect(() => {
        if (!activeTeam) return
        dispatch(getTeamMembers(activeTeam))
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTeam])

    // useEffect(() => {
    //     if (activeFilter === 'non-member') {
    //         setFilteredMembers(
    //             members.filter((data: TeamMember) => data.id === 'default')
    //         )
    //     }
    //     if (activeFilter === 'member') {
    //         setFilteredMembers(
    //             members.filter((data: TeamMember) => data.id !== 'default')
    //         )
    //     }
    //     if (activeFilter === 'all') {
    //         setFilteredMembers(members)
    //     }
    // }, [activeFilter, members])
    return (
        <div>
            <YearSelection />
            <br />
            <Row gutter={[12, 12]}>
                <Col>
                    <Input
                        size={'large'}
                        onChange={(e) => {
                            if (!e.target.value) {
                                handleSearch('')
                            }
                            setSearchValue(e.target.value)
                        }}
                        style={{
                            maxWidth: 400,
                        }}
                        onKeyDown={(event) => {
                            if (event.key === 'Enter') {
                                handleSearch(searchValue)
                            }
                        }}
                        allowClear
                        placeholder={'Search by name'}
                        addonBefore={
                            <Button
                                onClick={() => handleSearch(searchValue)}
                                icon={<SearchOutlined />}
                                type="link"
                            />
                        }
                    />
                </Col>
            </Row>

            <div style={{ overflow: 'auto' }}>
                <Table
                    dataSource={filteredMembers}
                    toolBarRender={false}
                    columnEmptyText={''}
                    columns={[
                        {
                            dataIndex: 'displayName',
                            title: 'Name',
                            width: '30%',
                            render: (_el, row: TeamMember) => {
                                return (
                                    <div
                                        style={{
                                            textTransform: 'capitalize',
                                        }}
                                    >
                                        <Typography.Text
                                            style={{
                                                fontWeight: 500,
                                                fontSize: 14,
                                            }}
                                        >
                                            {row.displayName}
                                        </Typography.Text>
                                    </div>
                                )
                            },
                        },

                        {
                            dataIndex: 'totalContribution',
                            title: 'Contribution',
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
                            title: 'Loan',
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
                            title: '',
                            key: 'option',
                            valueType: 'option',
                            align: 'center',

                            render: (_text, row: TeamMember) => {
                                if (row.id === 'default') return []
                                return [
                                    // <Typography.Link
                                    //     onClick={() => handleShowAddShare(row)}
                                    // >
                                    //     Add Share
                                    // </Typography.Link>,
                                    <Typography.Link
                                        onClick={() => handleViewUserShare(row)}
                                    >
                                        View Shares
                                    </Typography.Link>,
                                    // <Divider
                                    //     type={'vertical'}
                                    //     key={'divider-actions'}
                                    // />,
                                    // <span
                                    //     key={'edit-member'}
                                    //     onClick={() => {
                                    //         navigate(
                                    //             `teams/${activeTeam}/members/${row.id}`
                                    //         )
                                    //     }}
                                    // >
                                    //     <Tooltip title={'Update Member'}>
                                    //         <EditOutlined />
                                    //     </Tooltip>
                                    // </span>,
                                    // <Tooltip
                                    //     title={'Delete Member'}
                                    //     key={'delete-member'}
                                    // >
                                    //     <DeleteOutlined
                                    //         style={{ color: 'red' }}
                                    //         onClick={() => {
                                    //             const title = (
                                    //                 <>
                                    //                     <Typography.Title level={4}>
                                    //                         Shares and Loans of this
                                    //                         member will be removed.
                                    //                         Proceed with caution!
                                    //                     </Typography.Title>
                                    //                 </>
                                    //             )

                                    //             Modal.confirm({
                                    //                 centered: true,
                                    //                 title,

                                    //                 okButtonProps: {
                                    //                     danger: true,
                                    //                     disabled:
                                    //                         row.id === 'default',
                                    //                 },
                                    //                 okText: 'Proceed Anyway',
                                    //                 icon: (
                                    //                     <InfoCircleOutlined
                                    //                         style={{
                                    //                             color: 'red',
                                    //                         }}
                                    //                     />
                                    //                 ),
                                    //                 onOk: () => handleRemove(row),
                                    //                 autoFocusButton: 'cancel',
                                    //             })
                                    //         }}
                                    //     />
                                    // </Tooltip>,
                                ]
                            },
                        },
                    ]}
                />
            </div>
            {/*<Card>*/}
            {/*    */}
            {/*</Card>*/}
        </div>
    )
}
export default MemberList
