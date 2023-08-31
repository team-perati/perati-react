/* eslint-disable no-unused-vars */
/* eslint-disable no-console */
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
    EditOutlined,
    // PlusSquareOutlined,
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
import {GiExpense, GiPayMoney} from "react-icons/gi"
import {
    collection,
    query,
    where,
    onSnapshot,
    doc,
    deleteDoc,
    limit,
    orderBy,
} from 'firebase/firestore'
import { db } from '../../boot'
import { EXPENSE_REPOSITORY } from '../../../data/repositories/constants'
import NewCollection from './components/NewCollection'
import { VictoryContainer, VictoryPie, VictoryLabel, VictoryLegend } from 'victory'
// import { updateSharesState } from '../../redux/shares/shares.slice'

function ExpensesContainer() {
    const { styles, expenses, totalExpenses, totalCollection, activeTeam } = useAppSelector(
        (state) => ({
            styles: state.styles,
            totalExpenses:
                state.team.selectedTeamData?.financialPerformance?.totalExpense,
                totalCollection:
                    state.team.selectedTeamData?.financialPerformance?.totalCollection || 0,
            expenses: state.expense.expenses,
            activeTeam: state.team.selectedTeamData.partnerCode,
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
        message.success('Successfully deleted')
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
        const ref = collection(db, EXPENSE_REPOSITORY)
        const q = query(
            ref,
            where('partnerCode', '==', activeTeam),
            where('isRemoved', '==', false),
            orderBy('creation', 'desc'),
            // limit(10)
        )
        const unsub = onSnapshot(q, (doc) => {
            const data = doc.docs.map((docSnap) => ({
                ...docSnap.data(),
                id: docSnap.id,
            }))

            dispatch(
                updateExpenseState({
                    name: 'expenses',
                    value: data,
                })
            )
        })

        return () => unsub()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTeam])
    const { xs } = Grid.useBreakpoint()
    const [showCollection, setShowCollection] = useState({
        show: false,
        data: undefined
    })

    const handleShowNewCollection = ()=> {
        setShowCollection({
            ...showCollection,
            show: true
        })
    }
    const handleCloseNewCollection = ()=> {
        setShowCollection({
            ...showCollection,
            show: false
        })
    }

    const [data, setData] = useState<any>([])

    useEffect(() => {
        const expensObj: any = {}
        const objsArrs: any  = []
        
        expenses.forEach(expense=> {
            if(!expensObj[expense.category]){
                expensObj[expense.category] = 0
            }
            // objsArrs.push([expense.title, expense.amount])
            expensObj[expense.category] += expense.amount
        })
        const keys = Object.keys(expensObj)
        const mapped = keys.map(key=> {
            if(expensObj[key] < 30000) return false
            
            const label = expensObj[key] / totalExpenses
            const beutified = (label * 100).toFixed(2)
            return {
                x: key, y: expensObj[key], label: `${beutified}%`
            }
        })
        console.log(objsArrs, mapped);
        setData(mapped.filter(Boolean).sort((a: any,b: any) => b.y-a.y))
        // setData(objsArrs.map(([driverId, revenue]: any) => {
        //     return { x: driverId, y: revenue }
        // })
        // .sort((a: any, b: any) => b.y - a.y))
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [expenses])
    const middleIndex = Math.floor(data.length / 2);
    
    const firstHalf = data.slice(0, middleIndex);
    const secondHalf = data.slice(middleIndex);

    return (
        <div className="page-layout">
            {/* <Row>
                <Col span={18}>
                    <VictoryContainer height={400} width={400}>
                        <VictoryPie
                            colorScale={'qualitative'}
                            data={data}
                            standalone={false}
                            style={{
                                labels: {  fontWeight: 'bold', fontSize: 8 },
                            }}
                            innerRadius={68}
                            labelRadius={100}
                        />

                        <VictoryLegend
                            standalone={false} // Important to work in the same container
                            y={0}
                            x={0}
                            orientation="horizontal"
                            style={{ labels: { fontSize: 8 } }}
                            colorScale={'qualitative'}
                            itemsPerRow={3}
                            data={data.map((expense: any) => ({
                                name: expense.x,
                            }))}
                        />
                        <VictoryLegend
                            standalone={false} // Important to work in the same container
                            y={12}
                            x={0}
                            orientation="horizontal"
                            style={{ labels: { fontSize: 12 } }}
                            colorScale={'qualitative'}
                            data={secondHalf.map((expense: any) => ({
                                name: expense.x,
                            }))}
                        />
                        <VictoryLabel
                            textAnchor="middle"
                            style={{ fontSize: 20 }}
                            x={200}
                            y={200}
                            text={`₱${totalExpenses || 0}`}
                        />
                    </VictoryContainer>
                </Col>
            </Row> */}
            <NewExpenseCategory />
            <NewExpense />
            {showCollection.show && (
                <NewCollection onClose={handleCloseNewCollection} />
            )}
            {updateExpenseData.show && (
                <UpdateExpense
                    data={updateExpenseData}
                    onCancel={handleCancelUpdateExpense}
                />
            )}
            <YearSelection />
            {xs && <br />}
            <Row>
                <Col lg={6} xs={12}>
                    <ProCard
                        hoverable
                        bordered
                        style={{
                            maxHeight: 100,
                            cursor: 'pointer',
                        }}
                        bodyStyle={{
                            padding: 16,
                        }}
                        onClick={handleNewExpense}
                        colSpan={xs ? 100 : '150px'}
                    >
                        <Row justify={'center'} align={'middle'}>
                            <Col>
                                <GiExpense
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
                                    Accounts 
                                    {xs ? <br /> : " "}
                                    Payable
                                </Button>
                            </Col>
                        </Row>
                    </ProCard>
                </Col>
                
                <Col lg={6} xs={12}>
                    <ProCard
                        hoverable
                        bordered
                        style={{
                            maxHeight: 100,
                            cursor: 'pointer',
                        }}
                        bodyStyle={{
                            padding: 16,
                        }}
                        onClick={handleShowNewCollection}
                        colSpan={xs ? 100 : '150px'}
                    >
                        <Row justify={'center'} align={'middle'}>
                            <Col>
                                <GiPayMoney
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
                                    onClick={handleShowNewCollection}
                                >
                                    Accounts 
                                    {xs ? <br /> : " "}
                                    Receivable
                                </Button>
                            </Col>
                        </Row>
                    </ProCard>
                </Col>
                
                {/* <ProCard
                    hoverable
                    bordered
                    style={{
                        maxHeight: 100,
                        cursor: 'pointer',
                    }}
                    bodyStyle={{
                        padding: 16,
                    }}
                    onClick={handleNewExpense}
                    colSpan={xs ? 100 : '150px'}
                >
                    <Row justify={'center'} align={'middle'}>
                        <Col>
                            <PlusSquareOutlined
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
                                Petty Cash
                            </Button>
                        </Col>
                    </Row>
                </ProCard> */}
                <Col lg={6} xs={12}>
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
                </Col>
                <Col lg={6} xs={12}>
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
                        title="Total Collection"
                        value={totalCollection}
                        prefix="₱"
                        precision={2}
                        valueStyle={{
                            fontSize: xs ? 16 : undefined,
                        }}
                    />
                </ProCard>
                </Col>
            </Row>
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
