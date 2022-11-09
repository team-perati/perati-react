import React, { useEffect, useState } from 'react'
import { useAppDispatch, useAppSelector } from '../../store'
import { shallowEqual } from 'react-redux'
import { ProCard } from '@ant-design/pro-components'
import { Button, Col, message, Modal, Row, Statistic, Tooltip } from 'antd'
import {
    DeleteOutlined,
    DollarCircleFilled,
    EditOutlined,
} from '@ant-design/icons'
import NewExpense from './components/NewExpense'
import {
    // getSystemConfig,
    updateSystemConfig,
    updateSystemState,
} from '../../redux/system.slice'
import NewExpenseCategory from './components/NewExpenseCategory'
import { expensesColumns } from './utils'
import { Expense } from '../../../domain/entities/SystemSettings'
import UpdateExpense from './components/UpdateExpense'
import Table from '../../components/Table'
import moment from 'moment'
import YearSelection from '../Reports/MembersReceivableReport/components/YearSelection'

function ExpensesContainer() {
    const { styles, expenses, overallExpenses, currentYear } = useAppSelector(
        (state) => ({
            styles: state.styles,
            overallExpenses: state.systemConfig.overallExpenses,

            expenses: state.systemConfig.expenses,
            currentYear: state.systemConfig.currentYear,
        }),
        shallowEqual
    )
    const [updateExpenseData, setUpdateExpenseData] = useState<any>({
        show: false,
    })

    const [yearlyExpenses, setYearlyExpenses] = useState<number>(0)
    const [yearlyExpense, setYearlyExpense] = useState<Expense[]>([])
    // const [toSearch] = useState('')
    const dispatch = useAppDispatch()
    const handleNewExpense = (e: any) => {
        e.preventDefault()
        e.stopPropagation()
        dispatch(
            updateSystemState({
                name: 'showNewExpense',
                value: true,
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
    const handleDeleteExpense = (rowData: Expense) => {
        const expensesCopy = [...expenses]
        const idx = expensesCopy.findIndex(
            (expense) => expense.id === rowData.id
        )
        if (idx >= 0) {
            expensesCopy.splice(idx, 1)

            const prevExpense = rowData.amount
            const prevExpenseYear = moment
                .unix(rowData.releaseDate)
                .format('YYYY')

            const expensesSummary = {
                ...overallExpenses,
            }
            expensesSummary[prevExpenseYear]['Annual'] -= prevExpense

            dispatch(
                updateSystemConfig({
                    expenses: expensesCopy,
                    overallExpenses: expensesSummary,
                })
            )
            message.success('Expense successfully removed.')
        }
    }

    useEffect(() => {
        setYearlyExpenses(overallExpenses[currentYear]['Annual'] || 0)
    }, [currentYear, overallExpenses])

    useEffect(() => {
        setYearlyExpense(
            expenses.filter((expense: Expense) => {
                const expenseYear = moment
                    .unix(expense.releaseDate)
                    .format('YYYY')
                if (expenseYear === currentYear) return true

                return false
            })
        )
    }, [currentYear, expenses])

    useEffect(() => {
        // dispatch(getSystemConfig())
    }, [])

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
            <ProCard.Group direction={'row'}>
                <ProCard
                    hoverable
                    bordered
                    style={{ cursor: 'pointer' }}
                    bodyStyle={{
                        padding: 16,
                    }}
                    onClick={handleNewExpense}
                    colSpan={'200px'}
                >
                    <Row justify={'center'} align={'middle'}>
                        <Col>
                            <DollarCircleFilled
                                style={{
                                    fontSize: 28,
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
                                    fontSize: 24,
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
                    colSpan={'200px'}
                    bordered
                    style={{ maxHeight: 100, cursor: 'unset' }}
                >
                    <Statistic
                        title="Total Expenses"
                        value={yearlyExpenses}
                        prefix="₱"
                        precision={2}
                    />
                </ProCard>
            </ProCard.Group>
            <div style={{ height: '20px' }} />
            <Table
                dataSource={yearlyExpense}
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
        </div>
    )
}

export default ExpensesContainer
