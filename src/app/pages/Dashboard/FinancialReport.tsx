import { Row, Col, Typography, Segmented, Modal } from 'antd'
import { db } from '../../../app/boot'
import { updateExpenseState } from '../../../app/redux/expense/expense.slice'
import { useAppDispatch, useAppSelector } from '../../../app/store'
import { EXPENSE_REPOSITORY } from '../../../data/repositories/constants'
import {
    collection,
    query,
    where,
    orderBy,
    limit,
    onSnapshot,
    getDocs,
} from 'firebase/firestore'
import React, { useEffect, useState } from 'react'
import { shallowEqual } from 'react-redux'
import moment from 'moment'
import { Expense } from '@/domain/entities/SystemSettings'

function FinancialReport() {
    const { activeTeam } = useAppSelector(
        (state) => ({
            styles: state.styles,
            // totalExpenses:
            //     state.team.selectedTeamData?.financialPerformance?.totalExpense,
            //     totalCollection:
            //         state.team.selectedTeamData?.financialPerformance?.totalCollection || 0,
            // expenses: state.expense.expenses,
            activeTeam: state.team.selectedTeamData.partnerCode,
        }),
        shallowEqual
    )
    const [currentFilter, setCurrentFilter] = useState('month')
    const [reports, setReports] = useState<any>({
        revenue: [],
        expense: [],
        start: 0,
        end: 0,
        totalExpense: 0,
        totalCollection: 0,
        expenseBreakdown: [],
        revenueBreakdown: [],
        expenseReport: {},
        collectionReport: {},
    })
    const dispatch = useAppDispatch()
    useEffect(() => {
        if (!activeTeam) return
        // dispatch(getTeamSavings(activeTeam))
        const ref = collection(db, EXPENSE_REPOSITORY)
        const q = query(
            ref,
            where('partnerCode', '==', activeTeam),
            where('isRemoved', '==', false),
            orderBy('creation', 'desc'),
            limit(10)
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
    const onSelect = async (data: any) => {
        setCurrentFilter(data)
    }
    function getStartOfMonthUnix(formattedDate: string) {
        const startDate = moment(formattedDate, 'MMMM YYYY').startOf('month')
        return startDate.unix()
    }
    function formatNumberWithCommas(numberString: string) {
        const parts = numberString.split('.')
        const integerPart = parts[0]
        const decimalPart = parts[1] || '00'

        const formattedIntegerPart = integerPart.replace(
            /\B(?=(\d{3})+(?!\d))/g,
            ','
        )

        return `${formattedIntegerPart}.${decimalPart}`
    }
    useEffect(() => {
        const main = async () => {
            const endOfDay = moment().endOf('day').unix() // Today
            const startOfDay =
                currentFilter === 'today'
                    ? moment().startOf('day').unix()
                    : currentFilter === 'week'
                    ? moment().subtract(7, 'days').startOf('day').unix()
                    : currentFilter === 'month'
                    ? getStartOfMonthUnix(moment().format('MMMM YYYY'))
                    : moment().subtract(31, 'days').startOf('day').unix()
            const ref = collection(db, 'expense')

            const q = query(
                ref,
                where('requestDate', '>=', startOfDay),
                where('requestDate', '<=', endOfDay),
                where('partnerCode', '==', activeTeam)
            )

            // const categories: string[] = []
            const snapshot = await getDocs(q)
            const financialReport: any = {
                totalExpense: 0,
                totalCollection: 0,
            }
            const expenseReport: any = {}
            const collectionReport: any = {}
            const expenseBreakdown: any = {}
            const revenueBreakdown: any = {}
            snapshot.docs.forEach((doc) => {
                const data = doc.data()
                // if(!categories.includes(data.category)) categories.push(data.category)
                // const monthly = moment.unix(data.requestDate).format('MMM-YYYY')
                // eslint-disable-next-line no-console
                // console.log(data);

                const name =
                    data.type === 'payable' ? 'totalExpense' : 'totalCollection'
                const amount = data.amount
                if (data.type === 'payable') {
                    if (!expenseReport[data.category]) {
                        expenseReport[data.category] = 0
                    }
                    if (!expenseBreakdown[data.category]) {
                        expenseBreakdown[data.category] = []
                    }
                    expenseBreakdown[data.category].push(data)
                    expenseReport[data.category] += amount

                    financialReport[name] += amount
                } else {
                    if (!collectionReport[data.category]) {
                        collectionReport[data.category] = 0
                    }
                    collectionReport[data.category] += amount
                    financialReport[name] += amount

                    if (!revenueBreakdown[data.category]) {
                        revenueBreakdown[data.category] = []
                    }
                    revenueBreakdown[data.category].push(data)
                }
            })
            // eslint-disable-next-line no-console
            console.log(collectionReport, expenseReport)
            setReports({
                revenue: Object.keys(collectionReport).map((key) => {
                    const mainData = collectionReport[key]
                    // const data = Object.keys(collectionReport[key])
                    // const values: any = []

                    // data.forEach((dataKey)=> {
                    //     values.push({label: dataKey, value: mainData[dataKey]})
                    // })
                    return {
                        label: key,
                        value: mainData,
                    }
                }),
                expense: Object.keys(expenseReport).map((key) => {
                    const mainData = expenseReport[key]
                    // const data = Object.keys(expenseReport[key])
                    // const values: any = []

                    // data.forEach((dataKey)=> {
                    //     values.push({label: dataKey, value: mainData[dataKey]})
                    // })
                    return {
                        label: key,
                        value: mainData,
                    }
                }),
                expenseBreakdown,
                revenueBreakdown,
                expenseReport,
                collectionReport,
                start: startOfDay,
                end: endOfDay,
                ...financialReport,
            })
        }
        main()
    }, [currentFilter, activeTeam])
    // eslint-disable-next-line no-console
    console.log(currentFilter, reports)

    const cellStyle = {
        width: 300,
    }

    const [openBreakdown, setOpenbreakdown] = useState<any>({
        open: false,
        data: [],
        label: '',
        type: '',
        total: 0,
    })

    const handleShowBreakdown = (
        label: string,
        type: 'expense' | 'revenue'
    ) => {
        const obj =
            type === 'expense'
                ? reports.expenseBreakdown
                : reports.revenueBreakdown
        const expObj =
            type === 'expense'
                ? reports.expenseReport
                : reports.collectionReport
        setOpenbreakdown({
            open: true,
            data: obj[label] ? obj[label] : [],
            label,
            type,
            total: expObj[label],
        })
    }

    const handleCancelBreakdown = () => {
        setOpenbreakdown({
            open: false,
            data: [],
            label: '',
            type: '',
            total: 0,
        })
    }
    // eslint-disable-next-line no-console
    console.log(openBreakdown)

    return (
        <div className="page-layout">
            <Row>
                <Col>
                    {/* <ProFormSelect
                        fieldProps={{
                            onSelect: onSelect,
                            value: currentFilter,
                            allowClear: false,
                        }}
                        label={'Time Range'}
                        name="gender"
                        options={[
                            {
                                value: 'daily',
                                label: 'Daily',
                            },
                            {
                                value: 'week',
                                label: 'Last 7 days',
                            },
                            {
                                value: 'month',
                                label: 'Current Month',
                            },
                            {
                                value: 'thirtyDays',
                                label: 'Last 30 days',
                            },
                        ]}
                    /> */}
                    <Segmented
                        value={currentFilter}
                        size="large"
                        onChange={onSelect}
                        options={[
                            {
                                value: 'today',
                                label: 'Today',
                            },
                            {
                                value: 'month',
                                label: 'Current Month',
                            },
                            {
                                value: 'week',
                                label: 'Last 7 days',
                            },
                            {
                                value: 'thirtyDays',
                                label: 'Last 30 days',
                            },
                        ]}
                    />
                </Col>
            </Row>
            <Modal
                footer={false}
                title={
                    <Typography.Title
                        level={3}
                        style={{ textTransform: 'capitalize' }}
                    >
                        {openBreakdown.label}
                    </Typography.Title>
                }
                open={openBreakdown.open}
                onCancel={handleCancelBreakdown}
            >
                <table style={{ width: '100%' }}>
                    <tr>
                        <th
                            style={{
                                textAlign: 'left',
                                textTransform: 'capitalize',
                            }}
                        >
                            Date
                        </th>
                        <th style={{ textAlign: 'left' }}>
                            {openBreakdown.type === 'expense'
                                ? 'Vendor'
                                : 'Name'}
                        </th>
                        <th style={{ textAlign: 'right' }}></th>
                    </tr>
                    {openBreakdown.data.map((expense: Expense) => {
                        return (
                            <tr>
                                <td
                                    style={{
                                        textAlign: 'left',
                                        textTransform: 'capitalize',
                                    }}
                                >
                                    {moment
                                        .unix(expense.requestDate)
                                        .format('MMM DD')}
                                </td>
                                <td
                                    style={{
                                        textAlign: 'left',
                                        textTransform: 'capitalize',
                                    }}
                                >
                                    {expense.title}
                                </td>
                                <td style={{ textAlign: 'right' }}>
                                    <Typography.Text
                                        style={{ fontWeight: 'normal' }}
                                    >
                                        {' '}
                                        {formatNumberWithCommas(
                                            expense.amount.toFixed(2)
                                        )}
                                    </Typography.Text>
                                </td>
                            </tr>
                        )
                    })}
                    <tr>
                        <th style={{ textAlign: 'left' }}></th>
                        <th></th>

                        <th style={{ textAlign: 'right' }}>
                            <hr />
                        </th>
                    </tr>
                    <tr>
                        <th style={{ textAlign: 'left' }}>Total</th>
                        <th></th>
                        <th style={{ textAlign: 'right' }}>
                            ₱
                            {formatNumberWithCommas(
                                openBreakdown.total.toFixed(2)
                            )}{' '}
                        </th>
                    </tr>
                </table>
            </Modal>
            <br />
            <Row justify={'center'}>
                <Col>
                    <Typography.Title level={3}>
                        Income statement: From{' '}
                        {moment.unix(reports.start).format('MMM DD')} to{' '}
                        {moment.unix(reports.end).format('MMM DD, YYYY')}
                    </Typography.Title>
                </Col>
            </Row>
            <Row>
                <Col span={12}>
                    <table>
                        <tr>
                            <th
                                style={{
                                    textAlign: 'left',
                                    ...cellStyle,
                                    textTransform: 'capitalize',
                                }}
                            >
                                Revenue
                            </th>
                            <th style={{ textAlign: 'right' }}></th>
                        </tr>
                        {reports.revenue.map((revenue: any) => {
                            return (
                                <tr>
                                    <td
                                        className=""
                                        onClick={() =>
                                            handleShowBreakdown(
                                                revenue.label,
                                                'revenue'
                                            )
                                        }
                                        style={{
                                            textAlign: 'left',
                                            ...cellStyle,
                                            textTransform: 'capitalize',
                                            cursor: 'pointer',
                                        }}
                                    >
                                        <Typography.Link>
                                            {revenue.label}
                                        </Typography.Link>
                                    </td>
                                    <td style={{ textAlign: 'right' }}>
                                        <Typography.Text
                                            style={{ fontWeight: 'normal' }}
                                        >
                                            {' '}
                                            {formatNumberWithCommas(
                                                revenue.value.toFixed(2)
                                            )}
                                        </Typography.Text>
                                    </td>
                                </tr>
                            )
                        })}
                        <tr>
                            <th
                                style={{ textAlign: 'left', ...cellStyle }}
                            ></th>
                            <th style={{ textAlign: 'right' }}>
                                <hr />
                            </th>
                        </tr>
                        <tr>
                            <th style={{ textAlign: 'left', ...cellStyle }}>
                                Total Revenue
                            </th>
                            <th style={{ textAlign: 'right' }}>
                                ₱
                                {formatNumberWithCommas(
                                    reports.totalCollection.toFixed(2)
                                )}{' '}
                            </th>
                        </tr>
                    </table>
                </Col>
                <Col>
                    <table>
                        <tr>
                            <th
                                style={{
                                    textAlign: 'left',
                                    ...cellStyle,
                                    textTransform: 'capitalize',
                                }}
                            >
                                Expense
                            </th>
                            <th style={{ textAlign: 'right' }}></th>
                        </tr>
                        {reports.expense
                            .sort((a: any, b: any) =>
                                a.label.localeCompare(b.label)
                            )
                            .map((expense: any) => {
                                return (
                                    <tr>
                                        <td
                                            onClick={() =>
                                                handleShowBreakdown(
                                                    expense.label,
                                                    'expense'
                                                )
                                            }
                                            style={{
                                                textAlign: 'left',
                                                ...cellStyle,
                                                textTransform: 'capitalize',
                                                cursor: 'pointer',
                                            }}
                                        >
                                            <Typography.Link>
                                                {expense.label}
                                            </Typography.Link>
                                        </td>
                                        <td style={{ textAlign: 'right' }}>
                                            <Typography.Text
                                                style={{ fontWeight: 'normal' }}
                                            >
                                                {' '}
                                                {formatNumberWithCommas(
                                                    expense.value.toFixed(2)
                                                )}
                                            </Typography.Text>
                                        </td>
                                    </tr>
                                )
                            })}

                        <tr>
                            <th
                                style={{ textAlign: 'left', ...cellStyle }}
                            ></th>
                            <th style={{ textAlign: 'right' }}>
                                <hr />
                            </th>
                        </tr>
                        <tr>
                            <th style={{ textAlign: 'left', ...cellStyle }}>
                                Total Expense
                            </th>
                            <th style={{ textAlign: 'right' }}>
                                ₱
                                {formatNumberWithCommas(
                                    reports.totalExpense.toFixed(2)
                                )}{' '}
                            </th>
                        </tr>
                    </table>
                </Col>
            </Row>

            <br />
            {/* <Typography.Paragraph style={{marginLeft: -10, fontWeight: 'bold', marginBottom: 0}}>
        Expense
        </Typography.Paragraph> */}
        </div>
    )
}

export default FinancialReport
