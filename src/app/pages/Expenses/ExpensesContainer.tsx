import React, { useEffect, useState } from 'react'
import { useAppDispatch, useAppSelector } from '../../store'
import { shallowEqual } from 'react-redux'
import { ProCard } from '@ant-design/pro-components'
import {
    Button,
    Col,
    Grid,
    message,
    Modal,
    Row,
    Statistic,
    Tooltip,
} from 'antd'
import {
    DeleteOutlined,
    DollarCircleFilled,
    EditOutlined,
} from '@ant-design/icons'
import NewExpense from './components/NewExpense'
import {
    // getSystemConfig,
    updateSystemState,
} from '../../redux/system.slice'
import NewExpenseCategory from './components/NewExpenseCategory'
import { expensesColumns } from './utils'
import { Expense } from '../../../domain/entities/SystemSettings'
import UpdateExpense from './components/UpdateExpense'
import Table from '../../components/Table'
import YearSelection from '../Reports/MembersReceivableReport/components/YearSelection'
import { updateExpenseState } from '../../redux/expense/expense.slice'
import { collection, query, where, onSnapshot, doc, deleteDoc } from 'firebase/firestore'
import { db } from '../../boot'
import { EXPENSE_REPOSITORY } from '../../../data/repositories/constants'
// import { updateSharesState } from '../../redux/shares/shares.slice'

function ExpensesContainer() {
    const { styles, expenses, totalExpenses, activeTeam } = useAppSelector(
        (state) => ({
            styles: state.styles,
            totalExpenses: state.team.selectedTeamData.financialPerformance.totalExpense,
            expenses: state.expense.expenses,
            activeTeam: state.team.selectedTeamData.partnerCode
        }),
        shallowEqual
    )
    const [updateExpenseData, setUpdateExpenseData] = useState<any>({
        show: false,
    })

    // const [yearlyExpenses, setYearlyExpenses] = useState<number>(0)
    // const [yearlyExpense, setYearlyExpense] = useState<Expense[]>([])
    // const [toSearch] = useState('')
    const dispatch = useAppDispatch()
    const handleNewExpense = (e: any) => {
        e.preventDefault()
        e.stopPropagation()
        dispatch(
            updateSystemState({
                showNewExpense: true,
            })
        )
    }
    const handleEditExpense = (rowData: Expense) => {
        setUpdateExpenseData({
            ...rowData,
            show: true,
        })
    }

    const handleCancelUpdateExpense = () => {
        setUpdateExpenseData({
            show: false,
        })
    }
    const handleDeleteExpense = async (rowData: Expense) => {

        const ref = doc(db, EXPENSE_REPOSITORY, rowData.id as string)
        // await updateDoc(doc(db, SAVINGS_REPOSITORY, id), {
        //     isRemoved: true,
        //     modified: moment().unix(),
        //     modifiedBy: auth.currentUser?.uid,
        // })
        // await this.calculateMemberSaving(payload, true)
        await deleteDoc(ref)
        message.success("Successfully deleted")
        handleCancelUpdateExpense()
    }

    // useEffect(() => {
    //     setYearlyExpenses(overallExpenses[currentYear]['Annual'] || 0)
    // }, [currentYear, overallExpenses])

    // useEffect(() => {
    //     setYearlyExpense(
    //         expenses.filter((expense: Expense) => {
    //             const expenseYear = moment
    //                 .unix(expense.releaseDate)
    //                 .format('YYYY')
    //             if (expenseYear === currentYear) return true

    //             return false
    //         })
    //     )
    // }, [currentYear, expenses])

    // useEffect(() => {
    //     dispatch(getTeamExpenses(activeTeam))
    //     // eslint-disable-next-line react-hooks/exhaustive-deps
    // }, [activeTeam])




    useEffect(() => {
        if (!activeTeam) return
        // dispatch(getTeamSavings(activeTeam))
        const ref = collection(db, "expense")
        const q = query(
            ref,
            where('partnerCode', '==', activeTeam),
            where('isRemoved', '==', false)
        )
        const unsub = onSnapshot(q, (doc) => {
            // eslint-disable-next-line no-console
            console.log("Current data: ", doc.size);
            const data = doc.docs.map((docSnap) => ({
                ...docSnap.data(),
                id: docSnap.id
            }))

            dispatch(updateExpenseState({
                name: 'expenses',
                value: data
            }))
        });

        return () => unsub()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTeam])
    const { xs } = Grid.useBreakpoint()

    return (
        <div className="page-layout">
            <NewExpenseCategory />
            <NewExpense />
            {updateExpenseData.show && (
                <UpdateExpense
                    data={updateExpenseData}
                    onCancel={handleCancelUpdateExpense}
                />
            )}
            <YearSelection />
            {xs && <br />}
            <ProCard.Group direction={'row'}>
                <ProCard
                    hoverable
                    bordered
                    style={{
                        maxHeight: 100,
                        cursor: 'pointer',
                    }}
                    bodyStyle={{
                        maxHeight: 100,
                        padding: 16,
                    }}
                    onClick={handleNewExpense}
                    colSpan={xs ? 100 : '200px'}
                >
                    <Row justify={'center'} align={'middle'}>
                        <Col>
                            <DollarCircleFilled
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
                                onClick={handleNewExpense}
                            >
                                New Expense
                            </Button>
                        </Col>
                    </Row>
                </ProCard>
                <ProCard.Divider type={'vertical'} />
                <ProCard
                    colSpan={xs ? 100 : '200px'}
                    bordered
                    style={{
                        maxHeight: 100,
                        cursor: 'unset',
                        textAlign: 'center',
                    }}
                    bodyStyle={{
                        padding: 16,
                        maxHeight: 100,
                    }}
                >
                    <Statistic
                        title="Total Expenses"
                        value={totalExpenses}
                        prefix="₱"
                        precision={2}
                        valueStyle={{
                            fontSize: xs ? 16 : undefined,
                        }}
                    />
                </ProCard>
            </ProCard.Group>
            <div style={{ height: '20px' }} />

            {/* <div style={{ overflow: 'auto' }}> */}
            <Table
                scroll={{ x: 800 }}
                dataSource={expenses}
                columns={[
                    ...expensesColumns,
                    {
                        title: 'Actions',
                        key: 'option',
                        valueType: 'option',
                        render: (_, row, _index) => {
                            return [
                                <Tooltip
                                    title={'Update expense details'}
                                    key={'eduiit-je'}
                                >
                                    <Button
                                        type="link"
                                        onClick={() => handleEditExpense(row)}
                                    >
                                        <EditOutlined />
                                    </Button>
                                </Tooltip>,

                                <Tooltip
                                    title={'Delete expense'}
                                    key={'delete-expense'}
                                    placement={'top'}
                                >
                                    <DeleteOutlined
                                        onClick={() => {
                                            Modal.confirm({
                                                onOk: () =>
                                                    handleDeleteExpense(row),
                                                title: 'Delete expense',
                                                centered: true,
                                                autoFocusButton: 'cancel',
                                            })
                                        }}
                                        style={{
                                            color: 'red',
                                            cursor: 'pointer',
                                        }}
                                    />
                                </Tooltip>,
                            ]
                        },
                    },
                ]}
                toolBarRender={false}
            />
            {/* </div> */}
        </div>
    )
}

export default ExpensesContainer
