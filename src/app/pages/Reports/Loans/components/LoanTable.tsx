import React, { useEffect, useState } from 'react'
import { memberLoansColumn } from '../../../Member/loans/utils'
import { Button, Col, Grid, Input, message, Modal, Row, Tooltip } from 'antd'
import {
    CreditCardFilled,
    DeleteOutlined,
    EditOutlined,
    HistoryOutlined,
    PlusOutlined,
} from '@ant-design/icons'
import { updateMemberState } from '../../../../redux/members/members.slice'
import { useAppDispatch, useAppSelector } from '../../../../store'
import { Loan } from '../../../../../domain/entities/Loan'
import {
    deleteLoan,
    updateLoanState,
} from '../../../../redux/loans/loans.slice'
import UpdateLoan from '../../../Member/loans/components/UpdateLoan'
import PayLoan from '../../../Member/loans/components/PayLoan'
import { shallowEqual } from 'react-redux'
import { useLocation } from 'react-router-dom'
import Table from '../../../../components/Table'
// import { getSystemConfig } from '../../../../redux/system.slice'
import SelectMember from './SelectMember'
import { TeamMember } from '../../../../../domain/entities/Team'

interface LoanTableProps {
    dataSource: Loan[]
    headerTitle?: React.ReactNode
    // onUpdateLoanSuccess: () => void
    noName?: boolean
    isDefault?: boolean
    isViewer?: boolean
}

const LoanTable = ({
    dataSource,
    headerTitle,
    noName = false,
    isDefault,
    isViewer,
}: // onUpdateLoanSuccess,
LoanTableProps) => {
    const [toSearch, setToSearch] = useState('')
    // const [activeFilter, setActiveFilter] = useState('all')
    const [filteredMembers, setFilteredMembers] = useState<any>(dataSource)
    const [loading, setLoading] = useState(false)
    const { xs } = Grid.useBreakpoint()

    const [updateLoanData, setData] = useState<any>({
        show: false,
    })
    const [payLoanData, setPayLoanData] = useState<any>({
        show: false,
    })

    const { styles, uniformLoanInterest, showSelectMember } = useAppSelector(
        (state) => ({
            styles: state.styles,
            uniformLoanInterest: state.systemConfig.uniformLoanInterest,
            showSelectMember: state.loans.showSelectMember,
        }),
        shallowEqual
    )
    const cols = [...memberLoansColumn]
    if (noName && !isDefault) {
        const idx = cols.findIndex((col) => col.dataIndex === 'title')
        cols.splice(idx, 1)
    }
    if (uniformLoanInterest) {
        const idx = cols.findIndex((col) => col.dataIndex === 'interest')
        cols.splice(idx, 1)
    }

    const route = useLocation()
    const dispatch = useAppDispatch()

    // const getSystemData = () => {
    //     dispatch(getSystemConfig())
    // }

    const handleEditLoan = async (loan: Loan) => {
        // const memberData = getMember(loan.memberId)
        // const member = await getTeamMember({
        //     partnerCode: loan.partnerCode,
        //     memberId: loan.memberId,
        // })
        // if (!member) {
        //     message.error('Cant find member.')
        //     return
        // }
        setData({
            ...loan,
            // memberName: member.displayName,
            show: true,
        })
    }
    const handlePayLoan = async (loan: Loan) => {
        // const member = members.find((member) => member.id === loan.memberId)

        // if (!member) {
        //     message.error('Cant find member.')
        //     return
        // }
        setPayLoanData({
            ...loan,
            name: loan.title,
            show: true,
        })
    }
    const handleDeleteLoan = async (loan: Loan) => {
        setLoading(true)
        await dispatch(deleteLoan(loan.id as string))
        setLoading(false)
        message.success('Successfully deleted loan')
        // getSystemData()
    }
    const handleClosePayLoan = () => {
        setPayLoanData({
            show: false,
        })
    }
    const handleCloseEditLoan = () => {
        setData({
            show: false,
        })
    }

    const handleUpdateSuccess = () => {
        // dispatch(getMemberLoans(updateLoanData.memberId))
        // getSystemData()
    }

    const handlePaySuccess = () => {
        // dispatch(getMemberLoans(payLoanData.memberId))
        // getSystemData()
        if (route.pathname.includes('reports')) {
            // dispatch(getAllMemberLoans())
        }
    }

    // const handleNewLoan = (e: any) => {
    //     if (e.key === 'non-member-loan') {
    //         const member = getMember('default')
    //         dispatch(
    //             updateMemberState({
    //                 name: 'applyLoanData',
    //                 value: {
    //                     ...member,
    //                     show: true,
    //                     memberId: 'default',
    //                 },
    //             })
    //         )
    //     }

    //     if (e.key === 'member-loan') {
    //         handleShowMemberSelection()
    //     }
    // }

    const handleSearch = (e: string) => {
        setToSearch(e)
    }

    const handleClickView = (row: Loan) => {
        // const member = members.find((member) => member.id === row.memberId)

        // if (!member) {
        //     message.error('Cant find member.')
        //     return
        // }
        dispatch(
            updateLoanState({
                name: 'memberLoanData',
                value: {
                    ...row,
                    // name: row.displayName,
                    showLoanStatus: true,
                },
            })
        )
    }

    const handleCancelMemberSelection = () => {
        dispatch(
            updateLoanState({
                name: 'showSelectMember',
                value: false,
            })
        )
    }

    const handleFinishMemberSelection = (member: TeamMember) => {
        dispatch(
            updateMemberState({
                name: 'applyLoanData',
                value: {
                    ...member,
                    show: true,
                },
            })
        )
        // setShowSelectMember(false)
    }

    const handleShowMemberSelection = () => {
        dispatch(
            updateLoanState({
                name: 'showSelectMember',
                value: true,
            })
        )
    }

    useEffect(() => {
        let timeout: any
        if (toSearch) {
            timeout = setTimeout(() => {
                const filtered = [...dataSource].filter((loan: Loan) => {
                    const splittedTitle = loan.title
                        .toLowerCase()
                        .replace(/ /g, '')
                    return splittedTitle.includes(toSearch)
                })
                setFilteredMembers(filtered)
            }, 100)
        } else {
            setFilteredMembers(dataSource)
        }
        return () => {
            timeout && clearTimeout(timeout)
        }
    }, [dataSource, toSearch])

    // useEffect(() => {
    //     if (activeFilter === 'non-member') {
    //         setFilteredMembers(
    //             dataSource.filter((data) => data.memberId === 'default')
    //         )
    //     }
    //     if (activeFilter === 'member') {
    //         setFilteredMembers(
    //             dataSource.filter((data) => data.memberId !== 'default')
    //         )
    //     }
    //     if (activeFilter === 'all') {
    //         setFilteredMembers(dataSource)
    //     }
    // }, [activeFilter, dataSource])
    return (
        <>
            {updateLoanData.show && (
                <UpdateLoan
                    id={updateLoanData.id}
                    onClose={handleCloseEditLoan}
                    onSuccess={handleUpdateSuccess}
                />
            )}
            {payLoanData.show && (
                <PayLoan
                    data={payLoanData}
                    onCancel={handleClosePayLoan}
                    handleSuccess={handlePaySuccess}
                />
            )}

            {showSelectMember && (
                <SelectMember
                    onCancel={handleCancelMemberSelection}
                    handleSuccess={handleFinishMemberSelection}
                />
            )}
            {xs && <br />}
            {xs && (
                <Row align={'middle'} gutter={[4, 0]} wrap={false}>
                    <Col>
                        <Button
                            shape={'round'}
                            style={{
                                backgroundColor: styles.primary,
                                color: 'white',
                            }}
                            onClick={() => handleShowMemberSelection()}
                        >
                            <PlusOutlined /> Loan
                        </Button>
                    </Col>
                    <Col>
                        <Input
                            value={toSearch}
                            onChange={(e) => handleSearch(e.target.value)}
                            allowClear
                            placeholder={'Search title'}
                        />
                    </Col>
                </Row>
            )}
            {xs && <br />}

            <div style={{ overflow: 'auto' }}>
                <Table
                    pagination={{
                        pageSize: 25,
                    }}
                    dataSource={filteredMembers}
                    columns={[
                        ...cols,
                        {
                            title: 'Actions',
                            key: 'option',
                            valueType: 'option',
                            align: 'center',
                            hideInTable: isViewer,
                            render: (_, row, _index) => {
                                if (row.remainingBalance === 0) {
                                    return [
                                        <Tooltip
                                            title={
                                                'View Payment Logs for this Loan'
                                            }
                                            key={'eduiit-je'}
                                        >
                                            <Button
                                                type="link"
                                                onClick={() =>
                                                    handleClickView(row)
                                                }
                                            >
                                                <HistoryOutlined
                                                    style={{
                                                        fontSize: 16,
                                                    }}
                                                />
                                            </Button>
                                        </Tooltip>,

                                        <Tooltip
                                            title={'Update loan details'}
                                            key={'edit-loan'}
                                        >
                                            <Button
                                                type="link"
                                                onClick={() =>
                                                    handleEditLoan(row)
                                                }
                                            >
                                                <EditOutlined
                                                    style={{
                                                        fontSize: 16,
                                                    }}
                                                />
                                            </Button>
                                        </Tooltip>,
                                        <Tooltip
                                            title={'Delete Loan'}
                                            key={'delete-loan'}
                                        >
                                            <DeleteOutlined
                                                style={{
                                                    color: 'red',
                                                    fontSize: 16,
                                                }}
                                                onClick={() => {
                                                    const title =
                                                        'Are you sure to delete this loan?'

                                                    Modal.confirm({
                                                        centered: true,
                                                        title,
                                                        onOk: () =>
                                                            handleDeleteLoan(
                                                                row
                                                            ),
                                                        autoFocusButton:
                                                            'cancel',
                                                        okButtonProps: {
                                                            loading,
                                                        },
                                                    })
                                                }}
                                            />
                                        </Tooltip>,
                                    ]
                                }
                                return [
                                    <Tooltip
                                        title={'Pay Loan'}
                                        key={'pay-loan'}
                                    >
                                        <Button
                                            type="link"
                                            onClick={() => handlePayLoan(row)}
                                        >
                                            <CreditCardFilled
                                                style={{
                                                    fontSize: 16,
                                                }}
                                            />
                                        </Button>
                                    </Tooltip>,
                                    <Tooltip
                                        title={'Payment History'}
                                        key={'eduiit-je'}
                                    >
                                        <Button
                                            type="link"
                                            onClick={() => handleClickView(row)}
                                        >
                                            <HistoryOutlined
                                                style={{
                                                    fontSize: 16,
                                                }}
                                            />
                                        </Button>
                                    </Tooltip>,

                                    <Tooltip
                                        title={'Update Loan'}
                                        key={'edit-loan'}
                                    >
                                        <Button
                                            type="link"
                                            onClick={() => handleEditLoan(row)}
                                        >
                                            <EditOutlined
                                                style={{
                                                    fontSize: 16,
                                                }}
                                            />
                                        </Button>
                                    </Tooltip>,
                                    <Tooltip
                                        title={'Delete Loan'}
                                        key={'delete-loan-confirm'}
                                        placement={'topLeft'}
                                    >
                                        <DeleteOutlined
                                            style={{
                                                fontSize: 16,
                                                color: 'red',
                                            }}
                                            onClick={() => {
                                                const title =
                                                    'Are you sure to delete this loan?'

                                                Modal.confirm({
                                                    centered: true,
                                                    title,
                                                    onOk: () =>
                                                        handleDeleteLoan(row),
                                                    autoFocusButton: 'cancel',
                                                    okButtonProps: {
                                                        loading,
                                                    },
                                                    cancelButtonProps: {
                                                        loading,
                                                    },
                                                })
                                            }}
                                        />
                                    </Tooltip>,
                                ]
                            },
                        },
                    ]}
                    search={false}
                    options={{
                        setting: false,
                        density: false,
                        reload: false,
                    }}
                    headerTitle={
                        headerTitle ? (
                            headerTitle
                        ) : xs ? null : (
                            <Row align={'middle'} gutter={[12, 12]}>
                                <Col>
                                    {/* <Dropdown
                                    overlay={
                                        <Menu onClick={handleNewLoan}>
                                            <Menu.Item key={'non-member-loan'}>
                                                Non-member
                                            </Menu.Item>
                                            <Menu.Item key={'member-loan'}>
                                                Member
                                            </Menu.Item>
                                        </Menu>
                                    }
                                > */}
                                    <Button
                                        size={'large'}
                                        shape={'round'}
                                        style={{
                                            backgroundColor: styles.primary,
                                            color: 'white',
                                        }}
                                        onClick={() =>
                                            handleShowMemberSelection()
                                        }
                                    >
                                        <PlusOutlined /> Loan
                                    </Button>
                                    {/* </Dropdown> */}
                                </Col>

                                <Col>
                                    <Input
                                        size={'large'}
                                        value={toSearch}
                                        onChange={(e) =>
                                            handleSearch(e.target.value)
                                        }
                                        style={{
                                            width: 400,
                                        }}
                                        allowClear
                                        placeholder={'Please type here'}
                                        addonBefore={<>Search title</>}
                                    />
                                </Col>
                                {/* <Col>
                                    <Row>
                                        <Col>
                                            <Dropdown
                                                trigger={['hover']}
                                                overlay={
                                                    <Menu
                                                        color={'black'}
                                                        activeKey={activeFilter}
                                                        onClick={(info: any) =>
                                                            setActiveFilter(
                                                                info.key
                                                            )
                                                        }
                                                    >
                                                        <Menu.Item key={'all'}>
                                                            All Loans
                                                        </Menu.Item>
                                                        <Menu.Item
                                                            key={'non-member'}
                                                        >
                                                            Non-member Loans
                                                        </Menu.Item>
                                                        <Menu.Item
                                                            key={'member'}
                                                        >
                                                            Member-only Loans
                                                        </Menu.Item>
                                                    </Menu>
                                                }
                                            >
                                                <Button
                                                    size={'large'}
                                                    style={{
                                                        backgroundColor:
                                                            styles.primary,
                                                        color: 'white',
                                                    }}
                                                >
                                                    <FilterOutlined />
                                                </Button>
                                            </Dropdown>
                                        </Col>
                                    </Row>
                                </Col> */}
                            </Row>
                        )
                    }
                />
            </div>
        </>
    )
}

LoanTable.propTypes = {}

export default LoanTable
