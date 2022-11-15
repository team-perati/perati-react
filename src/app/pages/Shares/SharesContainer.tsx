import { PlusOutlined, DeleteOutlined, EditOutlined } from '@ant-design/icons'
import { Row, Col, Button, Statistic, Typography, Tooltip, Modal } from 'antd'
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

const shareColumns = [
    {
        title: 'Date',
        dataIndex: 'creation',
        sorter: {
            compare: (a: any, b: any) => b.modified - a.modified,
        },
        render: (
            text: any
            // record: MemberReceivable,
            // index: number,
            // action: ProCoreActionType
        ) => {
            const date = moment.unix(text)
            return `${date.format('h:mm a, Do of MMMM, YYYY')}`
        },
    },
    {
        title: 'Account ID',
        dataIndex: 'memberId',
    },
    {
        title: 'Amount',
        dataIndex: 'amount',
        sorter: {
            compare: (a: any, b: any) => b.modified - a.modified,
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
                    <Row gutter={[12, 12]}>
                        <Col>
                            {/* <Link to={`/teams/${activeTeam}/members/add`}> */}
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
                            {/* </Link> */}
                        </Col>
                    </Row>
                    <br />
                </>
            )}
            <div style={{ overflow: 'auto' }}>
                <Table
                    dataSource={shares}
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
