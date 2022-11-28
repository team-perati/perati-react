import { PlusOutlined, DeleteOutlined, EditOutlined } from '@ant-design/icons'
import { ProColumns } from '@ant-design/pro-components'
import {
    Row,
    Col,
    Button,
    Statistic,
    Typography,
    Tooltip,
    Modal,
    Input,
} from 'antd'
import moment from 'moment'
import { useEffect, useState } from 'react'
import { shallowEqual } from 'react-redux'
import { Share } from '../../../domain/entities/Share'
import Table from '../../components/Table'
import {
    deleteShare,
    getTeamShares,
    updateSharesState,
} from '../../redux/shares/shares.slice'
import { useAppDispatch, useAppSelector } from '../../store'
import AddShare from '../Member/Shares/AddShare'
import UpdateShare from '../Member/Shares/UpdateShare'
import YearSelection from '../Reports/MembersReceivableReport/components/YearSelection'
const shareColumns: ProColumns<Share>[] = [
    {
        title: 'Date',
        dataIndex: 'creation',
        defaultSortOrder: 'ascend',
        sorter: {
            compare: (a: any, b: any) => b.creation - a.creation,
        },
        render: (
            text: any
            // record: MemberReceivable,
            // index: number,
            // action: ProCoreActionType
        ) => {
            const date = moment.unix(text)
            return `${date.format('MMMM D, YYYY h:mm a')}`
        },
    },
    {
        title: 'Name',
        dataIndex: 'displayName',
        renderText: (
            text: any,
            record: any
            // index: number,
            // action: ProCoreActionType
        ) => {
            return text || record.memberId
        },
    },
    {
        title: 'Amount',
        dataIndex: 'amount',
        sorter: {
            compare: (a: any, b: any) => b.amount - a.amount,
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
                    prefix={<Typography.Text>₱</Typography.Text>}
                    prefixCls={'₱'}
                    precision={2}
                />
            )
        },
    },
]

const SharesContainer = () => {
    const dispatch = useAppDispatch()
    const [shareData, setShareData] = useState<any>({
        show: false,
    })
    const [toSearch, setToSearch] = useState('')

    // const [activeFilter, setActiveFilter] = useState('all')
    const {
        shares,
        styles,
        // currentYear,
        currentTeamPermission,
        activeTeam,
        members,
    } = useAppSelector(
        (state) => ({
            activeTeam: state.auth.user.activeTeam,
            shares: state.shares.shares,
            members: state.team.currentTeamMembers,
            styles: state.styles,
            currentTeamPermission: state.team.currentTeamPermission,
            // currentYear: state.systemConfig.currentYear,
        }),
        shallowEqual
    )
    const [filteredShares, setFilteredShares] = useState<any>(shares)

    const handleSearch = (e: string) => {
        setToSearch(e)
    }
    const handleShowAddShare = () => {
        dispatch(
            updateSharesState({
                name: 'addData',
                value: {
                    show: true,
                },
            })
        )
    }

    // const handleSearch = (txt: string) => {
    //     setToSearch(txt)
    // }
    const handleEditShare = (row: Share) => {
        const member = members.find((member) => member.id === row.memberId)

        setShareData({
            ...row,
            memberName: member?.displayName || row.memberId,
            show: true,
        })
    }
    const handleCloseEditShare = () => {
        setShareData({
            show: false,
        })
    }
    const handleDeleteShare = async (row: Share) => {
        await dispatch(deleteShare(row))
    }

    useEffect(() => {
        if (!activeTeam) return
        dispatch(getTeamShares(activeTeam))
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTeam])

    useEffect(() => {
        let timeout: any
        if (toSearch) {
            timeout = setTimeout(() => {
                const filtered = [...shares].filter((share: Share) => {
                    const splittedTitle = share.displayName || ''
                    return (
                        splittedTitle
                            .toLowerCase()
                            .replace(/ /g, '')
                            .includes(toSearch) ||
                        splittedTitle.toLowerCase().includes(toSearch)
                    )
                })
                setFilteredShares(filtered)
            }, 100)
        } else {
            setFilteredShares(shares)
        }
        return () => {
            timeout && clearTimeout(timeout)
        }
    }, [shares, toSearch])
    return (
        <div className="page-layout">
            {shareData.show && (
                <UpdateShare data={shareData} onClose={handleCloseEditShare} />
            )}
            <AddShare />
            <YearSelection />
            {currentTeamPermission.role !== 'viewer' && (
                <>
                    <br />
                    <Row align={'middle'} gutter={[12, 12]}>
                        <Col>
                            <Button
                                size={'large'}
                                shape={'round'}
                                onClick={() => handleShowAddShare()}
                                style={{
                                    backgroundColor: styles.primary,
                                    color: 'white',
                                }}
                            >
                                <PlusOutlined />
                                Add Share
                            </Button>
                        </Col>

                        <Col>
                            <Input
                                size={'large'}
                                value={toSearch}
                                onChange={(e) => handleSearch(e.target.value)}
                                style={{
                                    width: 400,
                                }}
                                allowClear
                                placeholder={'Please type here'}
                                addonBefore={<>Search title</>}
                            />
                        </Col>
                    </Row>
                    <br />
                </>
            )}
            <div style={{ overflow: 'auto' }}>
                <Table
                    dataSource={filteredShares}
                    columns={[
                        ...shareColumns,
                        {
                            title: 'Actions',
                            key: 'option',
                            valueType: 'option',
                            hideInTable:
                                currentTeamPermission.role === 'viewer',
                            render: (_, row, idx) => {
                                return [
                                    <Tooltip
                                        title={'Update share'}
                                        key={'edit-share-payment'}
                                        placement={'topLeft'}
                                    >
                                        <Button
                                            type="link"
                                            onClick={() => handleEditShare(row)}
                                        >
                                            <EditOutlined />
                                        </Button>
                                    </Tooltip>,
                                    <Tooltip
                                        title={'Delete share'}
                                        key={'del-share'}
                                        placement={'topLeft'}
                                    >
                                        <DeleteOutlined
                                            style={{ color: 'red' }}
                                            onClick={() => {
                                                const title =
                                                    'Are you sure to delete this share? This cannot be undone.'

                                                Modal.confirm({
                                                    centered: true,
                                                    title,
                                                    onOk: () =>
                                                        handleDeleteShare(row),
                                                    autoFocusButton: 'cancel',
                                                })
                                            }}
                                        />
                                    </Tooltip>,
                                ]
                            },
                        },
                    ]}
                    // headerTitle={
                    // }
                    toolBarRender={false}
                />
            </div>
        </div>
    )
}

export default SharesContainer
