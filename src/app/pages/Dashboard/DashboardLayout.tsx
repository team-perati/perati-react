import React, { useEffect, useRef, useState } from 'react'
import { useAppSelector } from '../../../app/store'
import { shallowEqual } from 'react-redux'

import {
    Button,
    Card,
    Col,
    Divider,
    Grid,
    // Divider,
    // Grid,
    Modal,
    Row,
    Segmented,
    Statistic,
    Tag,
    Tooltip,
    Typography,
    message,
} from 'antd'
import // ProFormDateRangePicker,
// ProFormSelect,
'@ant-design/pro-components'
import moment, { Moment } from 'moment'
import {
    arrayUnion,
    collection,
    doc,
    // getDoc,
    getDocs,
    increment,
    query,
    updateDoc,
    where,
} from 'firebase/firestore'
import { db } from '../../../app/boot'
import {
    EXPENSE_REPOSITORY,
    // PERSONNEL_REPOSITORY,
    TEAM_REPOSITORY,
    // VEHICLE_REPOSITORY,
} from '../../../data/repositories/constants'
// import { FaMedal } from 'react-icons/fa'
// import { useNavigate } from 'react-router-dom'
// import { EllipsisOutlined,  } from '@ant-design/icons';
import // checkForDuplicates,
// createPeerMentorPairs,
'../Scheduling/suggestUtil'
import ExpenseChart from '../../../app/components/ExpenseChart'
import {
    ExpenseCharting,
    expenseScript,
    getQuarterDates,
    getQuarterFromDate,
} from '../../../app/components/script'
import Table from '../../../app/components/Table'
import { Expense } from '../../../domain/entities/SystemSettings'
import InventoryChart from '../../../app/components/InventoryChart'
import { MinusOutlined } from '@ant-design/icons'
import {
    ProForm,
    ProFormDatePicker,
    ProFormDateRangePicker,
    ProFormDigit,
    ProFormTextArea,
} from '@ant-design/pro-components'
import SalesChart from '../../../app/components/SalesChart'
import {
    VictoryChart,
    VictoryTheme,
    VictoryGroup,
    VictoryTooltip,
    VictoryBar,
    VictoryScatter,
    VictoryAxis,
    VictoryLabel,
    VictoryLegend,
    VictoryVoronoiContainer,
    VictoryLine,
} from 'victory'
import { calculateDates } from './FinancialReport'
// import { utils, writeFile } from 'xlsx'
import PDFPrinter from '../../../app/components/PDFPrinter'
// import { PhoneInput } from 'react-international-phone'

// Get an instance of PhoneNumberUtil
// const phoneUtil = PhoneNumberUtil.getInstance();

type FinanceFilter = 'inventory' | 'sales' | 'expenses'
const DashboardLayout = () => {
    const {
        activeTeam,
        capExCategories,
        expenseCategories,
        collectionCategories,
        styles,
    } = useAppSelector(
        (state) => ({
            styles: state.styles,
            activeTeam: state.auth.user.activeTeam,
            capExCategories: state.team.selectedTeamData?.capExCategories || [],
            expenseCategories:
                state.team.selectedTeamData?.expenseCategories || [],
            collectionCategories:
                state.team.selectedTeamData?.collectionCategories || [],
            // data: state.vehicle.selectedVehicleId
            //     ? state.vehicle.vehicles.entities[
            //           state.vehicle.selectedVehicleId
            //       ]
            //     : undefined,
            // selectedVehicleId: state.vehicle.selectedVehicleId,
        }),
        shallowEqual
    )

    // const [data] = useState<{
    //     revenue: any[]
    //     expense: any[]
    //     transport: any[]
    //     totalExpense: number
    //     totalRevenue: number
    //     totalSalary: number
    //     profitMargin: number
    // }>({
    //     revenue: [],
    //     expense: [],
    //     transport: [],
    //     totalExpense: 0,
    //     totalRevenue: 0,
    //     totalSalary: 0,
    //     profitMargin: 0,
    // })

    // useEffect(() => {
    //     // const financialPerformance: any = selectedTeamData.transportPerformance
    //     const transportRevenuePie: any = {
    //         Cash:
    //             selectedTeamData.transportPerformance?.totalCashCollected || 0,
    //         Card: selectedTeamData.transportPerformance?.totalCardRevenue || 0,
    //     }
    //     const revenuePie: any = {
    //         'Loans Revenue':
    //             selectedTeamData?.financialPerformance?.totalPaymentsReceived ||
    //             0,
    //         'Fare Revenue':
    //             transportRevenuePie['Cash'] + transportRevenuePie['Card'],
    //     }

    //     const expensePie: any = {
    //         Driver:
    //             selectedTeamData.transportPerformance?.totalDriverSalary || 0,
    //         Assistant:
    //             selectedTeamData.transportPerformance?.totalAssistantSalary ||
    //             0,
    //         Incentives:
    //             selectedTeamData.transportPerformance?.totalQuotaIncentives ||
    //             0,
    //         Operations:
    //             selectedTeamData?.financialPerformance?.totalExpense || 0,
    //     }
    //     const totalSalary =
    //         expensePie['Driver'] +
    //         expensePie['Assistant'] +
    //         expensePie['Incentives']
    //     const totalExpense =
    //         totalSalary +
    //             selectedTeamData?.financialPerformance?.totalExpense || 0
    //     const totalRevenue =
    //         selectedTeamData?.transportPerformance?.totalRevenue ||
    //         0 + selectedTeamData?.financialPerformance?.totalPaymentsReceived ||
    //         0
    //     const totalTransportRevenue =
    //         transportRevenuePie['Cash'] + transportRevenuePie['Card']

    //     const transportRevenueArr = Object.keys(transportRevenuePie).map(
    //         (key) => {
    //             const label = transportRevenuePie[key] / totalTransportRevenue
    //             const beutified = (label * 100).toFixed(2)

    //             return {
    //                 x: key,
    //                 y: transportRevenuePie[key],
    //                 label: `${beutified}%`,
    //             }
    //         }
    //     )
    //     const revenueArr = Object.keys(revenuePie).map((key) => {
    //         const label = revenuePie[key] / totalRevenue
    //         const beutified = (label * 100).toFixed(2)

    //         return { x: key, y: revenuePie[key], label: `${beutified}%` }
    //     })
    //     const expenseArr = Object.keys(expensePie).map((key) => {
    //         const label = expensePie[key] / totalExpense
    //         const beutified = (label * 100).toFixed(2)
    //         return { x: key, y: expensePie[key], label: `${beutified}%` }
    //     })
    //     const net = totalRevenue - totalExpense
    //     const profitMargin = net / totalRevenue
    //     onSelect('week')
    //     const payloadData = {
    //         expense: expenseArr,
    //         revenue: revenueArr,
    //         transport: transportRevenueArr,
    //         totalExpense,
    //         totalRevenue,
    //         totalSalary,
    //         profitMargin: profitMargin * 100,
    //     }
    //     setData(payloadData)
    //     // eslint-disable-next-line react-hooks/exhaustive-deps
    // }, [selectedTeamData, activeTeam])
    const [revenueHistData, setRevenueHistData] = useState<any>([])
    // const [expenseHistData, setExpenseHistData] = useState<any>([])
    const [drivers, setDrivers] = useState<any>([])
    const [assistants, setAssistants] = useState<any>([])
    // const [, setSchedule] = useState<any>([])
    // const [suggestions, setSuggestions] = useState<any>([])
    // const [dates, setDates] = useState<any>([])
    // eslint-disable-next-line no-unused-vars
    // const onSelect = async (data: any) => {
    //     setCurrentFilter(data || '')
    //     const endOfDay = moment().endOf('day').unix() // Today
    //     const startOfDay =
    //         data === 'today'
    //             ? moment().startOf('day').unix()
    //             : data === 'week'
    //             ? moment().subtract(7, 'days').startOf('day').unix()
    //             : moment().subtract(31, 'days').startOf('day').unix() // 7 days ago
    //     // Query Firestore
    //     const ref = collection(db, 'trips')

    //     const q = query(
    //         ref,
    //         where('shiftStartTime', '>=', startOfDay),
    //         where('shiftStartTime', '<=', endOfDay),
    //         where('status', '==', 'done'),
    //         where('partnerCode', '==', activeTeam),
    //         where('isRemoved', '==', false)
    //     )
    //     // setDates([startOfDay, endOfDay])
    //     // const query = db.collection("yourCollection")
    //     //   .where("created_at", ">=", startOfDay)
    //     //   .where("created_at", "<=", endOfDay);

    //     const snapshot = await getDocs(q)
    //     const objs: any = {}
    //     const objsExpenses: any = {}
    //     const objArrs: any[] = []
    //     const objArrs2: any[] = []

    //     const driverEarnings: any = {}
    //     const assistantEarnings: any = {}
    //     const vehiclePerformance: any = {}
    //     snapshot.docs.forEach((doc) => {
    //         const trip = doc.data()
    //         if (!trip.driver.firstName) return
    //         const x = moment.unix(trip.shiftStartTime).format('MMM DD')
    //         const y = trip.totalRevenue || 0
    //         // const tripId = doc.id
    //         if (!vehiclePerformance[trip.vehicleId]) {
    //             vehiclePerformance[trip.vehicleId] = 0
    //         }
    //         // eslint-disable-next-line no-console
    //         // console.log(trip)

    //         vehiclePerformance[trip.vehicleId] += trip.totalRevenue
    //         // const driverName = `${trip.driver.firstName ? trip.driver.firstName[0] : ''}. ${trip?.driver?.lastName || ''}`
    //         // const assistantName = `${trip.assistant.firstName[0]}. ${trip.assistant?.lastName || ''}`
    //         if (!driverEarnings[trip.driverId]) {
    //             driverEarnings[trip.driverId] = 0
    //         }
    //         driverEarnings[trip.driverId] += trip.totalRevenue
    //         if (!assistantEarnings[trip.assistantId]) {
    //             assistantEarnings[trip.assistantId] = 0
    //         }
    //         assistantEarnings[trip.assistantId] += trip.totalRevenue

    //         const yExpense = trip.totalExpenses || 0
    //         // eslint-disable-next-line no-console
    //         // console.log(trip.assistant, trip.driver)

    //         // const tripId = doc.id
    //         const driverName = `${trip.driver.firstName[0]}. ${trip.driver.lastName}`
    //         const assistantName = `${trip.assistant.firstName[0]}. ${trip.assistant.lastName}`
    //         objArrs.push([driverName, trip.totalRevenue])
    //         if (trip.assistant.firstName) {
    //             objArrs2.push([assistantName, trip.totalRevenue])
    //         }
    //         if (!objs[x]) {
    //             objs[x] = y
    //         } else {
    //             objs[x] += y
    //         }
    //         if (!objsExpenses[x]) {
    //             objsExpenses[x] = yExpense
    //         } else {
    //             objsExpenses[x] += yExpense
    //         }

    //         return {
    //             x,
    //             y: trip.totalRevenue || 0,
    //         }
    //     })
    //     const sortableEarningsDriver = Object.keys(driverEarnings).map(
    //         (driverId, idx) => ({
    //             id: driverId,
    //             totalEarnings: driverEarnings[driverId],
    //             type: 'driver',
    //         })
    //     )
    //     const sortableEarningsAssistant = Object.keys(assistantEarnings).map(
    //         (assistantId, idx) => ({
    //             id: assistantId,
    //             totalEarnings: assistantEarnings[assistantId],
    //             type: 'assistant',
    //         })
    //     )
    //     const vehicleSortable = Object.keys(vehiclePerformance).map(
    //         (vehicleId, idx) => ({
    //             id: vehicleId,
    //             totalEarnings: vehiclePerformance[vehicleId],
    //         })
    //     )
    //     const sortedDrivers = sortableEarningsDriver
    //         .sort((a: any, b: any) => b.totalEarnings - a.totalEarnings)
    //         .map((earning, idx) => ({ ...earning, rank: idx + 1 }))
    //     const sortedAssistant = sortableEarningsAssistant
    //         .sort((a: any, b: any) => b.totalEarnings - a.totalEarnings)
    //         .map((earning, idx) => ({ ...earning, rank: idx + 1 }))
    //     const sortedVehicles = vehicleSortable
    //         .sort((a: any, b: any) => a.totalEarnings - b.totalEarnings)
    //         .map((earning, idx) => ({ ...earning, rank: idx + 1 }))

    //     const pairs = createPeerMentorPairs(sortedDrivers, sortedAssistant)
    //     const updatedPairs = checkForDuplicates(pairs)
    //     const revenueArr = Object.keys(objs).map((key) => {
    //         return { x: key, y: objs[key] }
    //     })

    //     const expenseArr = Object.keys(objsExpenses).map((key) => {
    //         return { x: key, y: objsExpenses[key] }
    //     })
    //     setDrivers(objArrs)
    //     setAssistants(objArrs2)
    //     const suggestions = sortedVehicles.map((vehicle, idx) => {
    //         const pair = updatedPairs[idx]
    //         // const newObjs: any = {}
    //         if (!pair) return false
    //         const pairKeys = Object.keys(pair)
    //         const obj: any = {}
    //         pairKeys.forEach((key) => {
    //             const type = key
    //                 .toLowerCase()
    //                 .replace('top', '')
    //                 .replace('low', '')
    //             if (!obj[type]) {
    //                 obj[type] = pair[key]
    //             }
    //         })
    //         return {
    //             ...obj,
    //             ...vehicle,
    //         }
    //     })

    //     // eslint-disable-next-line no-console
    //     // console.log(sortedVehicles, updatedPairs, suggestions)
    //     setSuggestions(suggestions.filter(Boolean))
    //     // setSchedule(updatedPairs)
    //     setRevenueHistData(revenueArr)
    //     setExpenseHistData(expenseArr)
    // }

    // const getData = (percent: number) => {
    //     return [
    //         { x: 1, y: percent },
    //         { x: 2, y: 100 - percent },
    //     ]
    // }
    // const [datum, setDatum] = useState({
    //     percent: 0,
    //     data: getData(0),
    // })

    // useEffect(() => {
    //     const main = async () => {
    //         const mapped = suggestions.map(async (suggest: any) => {
    //             const ref = doc(db, VEHICLE_REPOSITORY, suggest.id as string)
    //             const snap = await getDoc(ref)
    //             const data = snap.data()

    //             const driverRef = doc(
    //                 db,
    //                 PERSONNEL_REPOSITORY,
    //                 suggest.driver.id as string
    //             )
    //             const driversnap = await getDoc(driverRef)
    //             const assistantRef = doc(
    //                 db,
    //                 PERSONNEL_REPOSITORY,
    //                 suggest.assistant.id as string
    //             )
    //             const assistantSnap = await getDoc(assistantRef)
    //             return {
    //                 ...data,
    //                 driver: {
    //                     ...driversnap.data(),
    //                     rank: suggest.driver.rank,
    //                     id: driversnap.id,
    //                 },
    //                 assistant: {
    //                     ...assistantSnap.data(),
    //                     rank: suggest.assistant.rank,
    //                     id: assistantSnap.id,
    //                 },
    //                 totalEarnings: suggest.totalEarnings,
    //                 id: snap.id,
    //             }
    //         })
    //         const promises = await Promise.all(mapped)
    //         setSchedule(promises)
    //     }

    //     main()
    // }, [suggestions])

    // useEffect(() => {
    //     if (!data.profitMargin) return
    //     const percent = data.profitMargin
    //     // setDatum({
    //     //     percent,
    //     //     data: getData(percent),
    //     // })
    //     // return () => {
    //     //     setDatum({
    //     //         percent: 0,
    //     //         data: [],
    //     //     })
    //     // }
    // }, [data.profitMargin])

    // const data2 = drivers
    //     .map(([driverId, revenue]: any) => {
    //         return { x: driverId, y: revenue }
    //     })
    //     .sort((a: any, b: any) => b.y - a.y)

    // const assistants2 = assistants
    //     .map(([assistantId, revenue]: any) => {
    //         return { x: assistantId, y: revenue }
    //     })
    //     .sort((a: any, b: any) => b.y - a.y)

    // eslint-disable-next-line no-console

    // const navigate = useNavigate()
    // const { xs } = Grid.useBreakpoint()
    // const [open, setOpen] = useState(false)
    // const ref = useRef(null)
    const [dates, setDates] = useState<[Moment, Moment]>([
        moment().startOf('month'),
        moment().endOf('day'),
    ])

    const [currentFilter, setCurrentFilter] = useState<FinanceFilter>('sales')
    const [qFilter, setQFilter] = useState(getQuarterFromDate())
    const [categories, setCategories] = useState<string[]>([])
    const [filteredExpenses, setFilteredExpenses] = useState<Expense[]>([])
    const [filteredChart, setFilteredChart] = useState<
        ExpenseCharting['chart']
    >([])
    const [selectedCategories, setSelectedCategories] = useState<string[]>([])
    const onQFilter = (data: any) => {
        setQFilter(data)
    }
    const selectFilter = (filter: FinanceFilter) => {
        setCurrentFilter(filter)
    }
    const onSelectCategory = (category: string) => {
        if (category === 'all') {
            setSelectedCategories([])
            return
        }
        if (selectedCategories.includes(category)) {
            onDeselectCategory(category)
            return
        }
        setSelectedCategories([...selectedCategories, category])
    }
    const onDeselectCategory = (category: string) => {
        const copies = [...selectedCategories]
        const idx = copies.findIndex((categ) => categ === category)
        if (idx >= 0) {
            copies.splice(idx, 1)
            setSelectedCategories(copies)
        }
    }

    function getStartOfMonthUnix(formattedDate: string) {
        const startDate = moment(formattedDate, 'MMMM YYYY').startOf('month')
        return startDate
    }
    useEffect(() => {
        // eslint-disable-next-line no-console
        console.log(qFilter)
        if (typeof qFilter === 'number') {
            const dates = getQuarterDates(qFilter)
            setDates(dates)
            return
        }

        const dates = calculateDates(1)
        const endOfDay =
            qFilter === 'lastMonth'
                ? moment.unix(dates.end)
                : moment().endOf('day') // Today

        const startOfDay =
            qFilter === 'today'
                ? moment().startOf('day')
                : qFilter === 'week'
                ? moment().subtract(7, 'days').startOf('day')
                : qFilter === 'month'
                ? getStartOfMonthUnix(moment().format('MMMM YYYY'))
                : qFilter === 'lastMonth'
                ? moment.unix(dates.start)
                : moment().subtract(31, 'days').startOf('day')
        setDates([startOfDay, endOfDay])
    }, [qFilter])

    const [expenses, setExpenses] = useState<Expense[]>([])
    const [chartExpense, setChartExpense] = useState<ExpenseCharting['chart']>(
        []
    )

    const [, setTotalChartAmount] = useState(0)

    useEffect(() => {
        if (!dates[0]) return
        const main = async () => {
            // eslint-disable-next-line no-console
            // console.log(dates[0].unix(), dates[1].unix());
            const resp = await expenseScript(
                activeTeam,
                dates[0].unix(),
                dates[1].unix(),
                'all'
            )
            setExpenses(resp.data)
            setChartExpense(resp.chart)
            // eslint-disable-next-line no-console
            // console.log(resp, dates[0].unix());
        }
        main()
    }, [activeTeam, dates])
    // const print = (filteredExpenses: any[]) => {
    // const data = filteredExpenses

    //       // Create a worksheet
    //       const ws = utils.json_to_sheet(data, {
    //       });

    //       // Create a workbook
    //       const wb = utils.book_new();
    //       utils.book_append_sheet(wb, ws, 'Sheet1');

    //       // Write workbook to disk
    //       writeFile(wb, 'output.xlsx');
    // }
    useEffect(() => {
        const obj = {
            inventory: capExCategories,
            expenses: expenseCategories,
            sales: collectionCategories,
        }
        // eslint-disable-next-line no-console
        // console.log(chartExpense)
        const filtered: Expense[] = []
        expenses.forEach((expense: Expense) => {
            if (currentFilter === 'expenses' && expense.type === 'payable') {
                filtered.push(expense)
            }
            if (currentFilter === 'inventory' && expense.isCapEx) {
                filtered.push(expense)
            }
            if (currentFilter === 'sales' && expense.type === 'receivable') {
                filtered.push(expense)
            }
        })
        // const filteredData = filtered.filter((item) =>
        //     selectedCategories.includes(item.category)
        // )

        setFilteredExpenses(
            selectedCategories.length
                ? filtered.filter((item) =>
                      selectedCategories.includes(item.category)
                  )
                : filtered
        )

        const charts = chartExpense.filter((item) =>
            selectedCategories.includes(item.item.toLowerCase())
        )

        const totalNewCharts: any = []
        let totalCharts = 0
        charts.forEach((chart) => {
            chart.data.forEach((chartObj) => {
                // @ts-ignore
                totalCharts += chartObj.total
                totalNewCharts.push(chartObj)
            })
        })
        // const newPercent = totalNewCharts.map()
        // eslint-disable-next-line no-console
        // console.log(totalNewCharts, charts, chartExpense)
        const updatedCharts = totalNewCharts.map((totals: any) => {
            const percentage = totals.total / totalCharts
            return {
                item: totals.item,
                percent: percentage,
                total: totals.total,
            }
        })
        // eslint-disable-next-line no-console
        // console.log(updatedCharts, chartExpense)
        setFilteredChart(
            selectedCategories.length ? updatedCharts : chartExpense
        )
        // setTotalChartAmount(totalCharts)
        setCategories(obj[currentFilter])

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentFilter, expenses, selectedCategories, chartExpense])
    useEffect(() => {
        let totals = 0
        filteredChart.forEach((chartData) => {
            totals += chartData.total
        })
        setTotalChartAmount(totals)
    }, [filteredChart])
    // eslint-disable-next-line no-console
    // console.log(filteredExpenses)
    useEffect(() => {
        const main = async () => {
            const ref = collection(db, 'trips')
            const startOfDay = dates[0]
            const endOfDay = dates[1]

            const q = query(
                ref,
                where('shiftStartTime', '>=', startOfDay.startOf('day').unix()),
                where('shiftStartTime', '<=', endOfDay.endOf('day').unix()),
                where('isRemoved', '==', false),
                where('partnerCode', '==', activeTeam),
                // where('tallied', '==', true),
                where('status', '==', 'done'),
                where('paymentStatus', '==', 'pending')
            )
            const snapshot = await getDocs(q)
            const objs: any = {}
            const objsExpenses: any = {}
            const objArrs: any[] = []
            const objArrs2: any[] = []

            const driverEarnings: any = {}
            const assistantEarnings: any = {}
            const vehiclePerformance: any = {}

            snapshot.docs.forEach((doc) => {
                const trip = doc.data()
                // eslint-disable-next-line no-console
                // console.log(trip.modifiedBy)
                const driverName = `${trip.driver.lastName}, ${trip.driver.firstName[0]}`
                const x = moment
                    .unix(trip.shiftStartTime)
                    .format('ddd • MMM DD')
                const y = trip.totalRevenue || 0
                // const tripId = doc.id
                if (!vehiclePerformance[trip.vehicleId]) {
                    vehiclePerformance[trip.vehicleId] = 0
                }
                vehiclePerformance[trip.vehicleId] += trip.totalRevenue

                if (!driverEarnings[driverName]) {
                    driverEarnings[driverName] = 0
                }
                driverEarnings[driverName] += trip.totalRevenue

                const yExpense = trip.totalExpenses || 0
                // const tripId = doc.id
                objArrs.push([trip.driver.displayName, trip.totalRevenue])
                if (trip.assistant || trip.withAssistant) {
                    const assistantName = `${trip.assistant.lastName}, ${trip.assistant.firstName[0]}`

                    if (!assistantEarnings[assistantName]) {
                        assistantEarnings[assistantName] = 0
                    }
                    assistantEarnings[assistantName] += trip.totalRevenue
                    objArrs2.push([trip.assistant.lastName, trip.totalRevenue])
                }
                if (!objs[x]) {
                    objs[x] = y
                } else {
                    objs[x] += y
                }
                if (!objsExpenses[x]) {
                    objsExpenses[x] = yExpense
                } else {
                    objsExpenses[x] += yExpense
                }

                return {
                    x,
                    y: trip.totalRevenue || 0,
                }
            })
            const sortableEarningsDriver = Object.keys(driverEarnings).map(
                (driverId, idx) => ({
                    x: driverId,
                    y: driverEarnings[driverId],
                })
            )
            const sortableEarningsAssistant = Object.keys(
                assistantEarnings
            ).map((assistantId, idx) => ({
                x: assistantId,
                y: assistantEarnings[assistantId],
            }))

            // const vehicleSortable = Object.keys(vehiclePerformance).map(
            //     (vehicleId, idx) => ({
            //         id: vehicleId,
            //         totalEarnings: vehiclePerformance[vehicleId],
            //     })
            // )
            const sortedDrivers = sortableEarningsDriver
                .sort((a: any, b: any) => b.y - a.y)
                .map((earning, idx) => ({ ...earning, rank: idx + 1 }))
            const sortedAssistant = sortableEarningsAssistant
                .sort((a: any, b: any) => b.y - a.y)
                .map((earning, idx) => ({ ...earning, rank: idx + 1 }))
            // const sortedVehicles = vehicleSortable
            //     .sort((a: any, b: any) => a.totalEarnings - b.totalEarnings)
            //     .map((earning, idx) => ({ ...earning, rank: idx + 1 }))

            // eslint-disable-next-line no-console
            // console.log(sortedDrivers, sortedAssistant, sortedVehicles, graphs)
            // eslint-disable-next-line no-console
            // console.log(objArrs, objArrs2)

            setDrivers(sortedDrivers)
            setAssistants(sortedAssistant)
            const revenueArr = Object.keys(objs).map((key) => {
                return { x: key, y: objs[key] }
            })
            setRevenueHistData(revenueArr)
        }
        main()
    }, [activeTeam, dates])
    const [productInventory, setProductInventory] = useState<any>({
        open: false,
        data: undefined,
    })

    const showProductUsage = (data: any) => {
        setProductInventory({
            open: true,
            data,
        })
    }

    const closeProductUsage = () => {
        setProductInventory({
            open: false,
            data: undefined,
        })
    }

    // eslint-disable-next-line no-console
    // console.log(productInventory.data)
    const [form] = ProForm.useForm()
    const [loading, setLoading] = useState(false)
    const onFinishWriteOff = async (data: any) => {
        try {
            // eslint-disable-next-line no-console
            // console.log(productInventory.data, data)
            setLoading(true)
            const expenseData = productInventory.data as Expense

            // let obj = team.product || {}
            // let remaining = 0
            // if(obj && obj[expenseData.category]){
            //     remaining = obj[expenseData.category]
            // }

            const productWriteOffPayload = {
                date: moment(data.date, 'MMMM DD, YYYY').unix(),
                total: -data.numberOfProductsReduced,
            }

            // const toAdd = [{
            //     date: moment(data.date, "MMMM DD, YYYY").unix(),
            //     numberOfProductsReduced: expenseData.remainingQuantity,
            //     notes: "remaining balance"
            // }, productWriteOffPayload]
            // eslint-disable-next-line no-console
            // console.log(toAdd);

            const ref = doc(db, EXPENSE_REPOSITORY, expenseData.id as string)
            const teamref = doc(
                db,
                TEAM_REPOSITORY,
                expenseData.partnerCode as string
            )
            await updateDoc(ref, {
                productHistory: arrayUnion(productWriteOffPayload),
                remainingQuantity: increment(-data.numberOfProductsReduced),
            })
            await updateDoc(teamref, {
                [`product.${expenseData.category}`]: arrayUnion(
                    productWriteOffPayload
                ),
            })
            message.success('Successfully reduced product quantity.')
            setLoading(false)
            closeProductUsage()
        } catch (err) {
            // eslint-disable-next-line no-console
            console.log(err)
        }
    }

    const { xs } = Grid.useBreakpoint()
    // eslint-disable-next-line no-console
    console.log(filteredExpenses)

    const [open, setOpen] = useState(false)
    const ref = useRef(null)
    return (
        <div className="page-layout-wide">
            <Modal
                title={
                    productInventory.data
                        ? `Inventory write-down: ${productInventory.data?.category}`
                        : undefined
                }
                open={productInventory.open}
                onCancel={closeProductUsage}
                footer={null}
                confirmLoading={loading}
            >
                <ProForm form={form} onFinish={onFinishWriteOff}>
                    <Row gutter={[12, 12]}>
                        <Col span={12}>
                            <ProFormDatePicker
                                rules={[
                                    {
                                        required: true,
                                        message: 'This field is required',
                                    },
                                ]}
                                name="date"
                                label="Date"
                                fieldProps={{
                                    format: 'MMMM DD, YYYY',
                                    style: {
                                        width: '100%',
                                    },
                                }}
                            />
                        </Col>
                        <Col span={12}>
                            <ProFormDigit
                                rules={[
                                    {
                                        required: true,
                                        message: 'This field is required',
                                    },
                                ]}
                                name="numberOfProductsReduced"
                                label="No. of Products Reduced/Used"
                                max={
                                    productInventory?.data?.remainingQuantity ||
                                    0
                                }
                            />
                        </Col>
                    </Row>
                    <ProFormTextArea
                        rules={[
                            {
                                required: true,
                                message: 'This field is required',
                            },
                        ]}
                        name="notes"
                        label="Notes"
                    />
                </ProForm>
            </Modal>
            <Row justify={'center'}>
                <Col>
                    <ProFormDateRangePicker
                        fieldProps={{
                            size: 'large',
                            value: dates,
                            ref: ref,
                            open: open,
                            format: 'MMMM DD',
                            onOpenChange: (val) => setOpen(val),
                            onChange: (vals: any, format) => {
                                // eslint-disable-next-line no-console
                                // console.log(vals, format, ref.current)
                                if (!vals) {
                                    return
                                }
                                setDates(vals)
                                // setCurrentFilter('')
                                setOpen(false)
                                if (ref.current) {
                                    // @ts-ignore
                                    ref.current.blur()
                                }
                            },
                        }}
                    />
                </Col>
                <Col>
                    <Segmented
                        value={qFilter}
                        size="large"
                        onChange={onQFilter}
                        options={[
                            {
                                value: 'today',
                                label: 'Today',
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
                                value: 'lastMonth',
                                label: 'Last Month',
                            },
                            {
                                value: 1,
                                label: 'Q1',
                            },
                            {
                                value: 2,
                                label: 'Q2',
                            },
                            {
                                value: 3,
                                label: 'Q3',
                            },
                            {
                                value: 4,
                                label: 'Q4',
                            },
                        ]}
                    />
                </Col>
            </Row>
            <br />
            <Row justify={'space-around'}>
                <Col span={8}>
                    <Button
                        block
                        type={currentFilter === 'sales' ? 'primary' : undefined}
                        size="large"
                        onClick={() => {
                            selectFilter('sales')
                            setSelectedCategories([])
                        }}
                    >
                        Sales
                    </Button>
                </Col>
                <Col span={8}>
                    <Button
                        block
                        type={
                            currentFilter === 'expenses' ? 'primary' : undefined
                        }
                        size="large"
                        onClick={() => {
                            selectFilter('expenses')
                            setSelectedCategories([])
                        }}
                    >
                        Expenses
                    </Button>
                </Col>
                <Col span={8}>
                    <Button
                        block
                        type={
                            currentFilter === 'inventory'
                                ? 'primary'
                                : undefined
                        }
                        size="large"
                        onClick={() => {
                            selectFilter('inventory')
                            setSelectedCategories([])
                        }}
                    >
                        Inventory
                    </Button>
                </Col>
            </Row>

            <Card bodyStyle={{ padding: 0 }}>
                <Row
                    gutter={[3, 3]}
                    style={{
                        backgroundColor: '#f3f3f3',
                        padding: '12px 6px',
                    }}
                >
                    <Col>
                        <Button type="link" style={{ padding: 0, margin: 0 }}>
                            <Tag
                                onClick={() => onSelectCategory('all')}
                                style={{
                                    padding: '0 6px',
                                    fontSize: 14,
                                    backgroundColor:
                                        selectedCategories.length === 0
                                            ? styles.primary
                                            : undefined,
                                    color:
                                        selectedCategories.length === 0
                                            ? 'white'
                                            : undefined,
                                    margin: 0,
                                    textTransform: 'capitalize',
                                    borderRadius: 10,
                                }}
                            >
                                All
                            </Tag>
                        </Button>
                    </Col>
                    {categories.map((category) => {
                        return (
                            <Col key={category}>
                                <Button
                                    type="link"
                                    style={{ padding: 0, margin: 0 }}
                                >
                                    <Tag
                                        onClick={() => {
                                            // if(currentFilter === 'inventory'){
                                            //     setSelectedCategories([category])
                                            //     return
                                            // }
                                            onSelectCategory(category)
                                        }}
                                        style={{
                                            padding: '0 6px',
                                            fontSize: 14,
                                            backgroundColor:
                                                selectedCategories.includes(
                                                    category
                                                )
                                                    ? styles.primary
                                                    : undefined,
                                            color: selectedCategories.includes(
                                                category
                                            )
                                                ? 'white'
                                                : undefined,
                                            margin: 0,
                                            textTransform: 'capitalize',
                                            borderRadius: 10,
                                        }}
                                    >
                                        {category}
                                    </Tag>
                                </Button>
                            </Col>
                        )
                    })}
                </Row>
                <br />

                {currentFilter === 'expenses' && (
                    <div>
                        <Row
                            justify={'center'}
                            align={'middle'}
                            gutter={[12, 12]}
                        >
                            <Col>
                                <Typography.Title
                                    level={3}
                                    style={{
                                        textAlign: 'center',
                                        marginBottom: 0,
                                    }}
                                >
                                    From{' '}
                                    <Typography.Text
                                        style={{ fontWeight: 'bold' }}
                                    >
                                        {dates[0].format('MMM DD')}
                                    </Typography.Text>{' '}
                                    to{' '}
                                    <Typography.Text
                                        style={{ fontWeight: 'bold' }}
                                    >
                                        {dates[1].format('MMM DD, ')}
                                    </Typography.Text>
                                    {dates[1].format('YYYY')}
                                </Typography.Title>
                            </Col>
                        </Row>
                        {filteredExpenses.length > 0 ? (
                            <ExpenseChart data={filteredChart} />
                        ) : null}
                    </div>
                )}
                {currentFilter === 'inventory' && (
                    <div>
                        {filteredExpenses.length > 0 ? (
                            <InventoryChart data={filteredExpenses} />
                        ) : null}
                        <br />
                        <Row justify={'center'} gutter={[12, 12]}>
                            <Col>
                                <PDFPrinter
                                    dates={dates}
                                    title={
                                        <Typography.Title
                                            level={3}
                                            style={{
                                                textAlign: 'center',
                                                marginBottom: 0,
                                            }}
                                        >
                                            Product Inventory Report: From{' '}
                                            <Typography.Text
                                                style={{ fontWeight: 'bold' }}
                                            >
                                                {dates[0].format('MMM DD')}
                                            </Typography.Text>{' '}
                                            to{' '}
                                            <Typography.Text
                                                style={{ fontWeight: 'bold' }}
                                            >
                                                {dates[1].format('MMM DD, ')}
                                            </Typography.Text>
                                            {dates[1].format('YYYY')}
                                        </Typography.Title>
                                    }
                                    dataSource={filteredExpenses}
                                >
                                    PRINT PRODUCT INVENTORY
                                </PDFPrinter>
                            </Col>
                        </Row>
                    </div>
                )}
                {currentFilter === 'sales' && (
                    <div>
                        {filteredExpenses.length > 0 ? (
                            <SalesChart data={filteredExpenses} />
                        ) : null}
                    </div>
                )}
                <br />

                <Table
                    toolBarRender={false}
                    dataSource={filteredExpenses}
                    columns={[
                        {
                            title: 'Date',
                            dataIndex: 'requestDate',
                            width: 100,
                            sorter: (a, b) => b.requestDate - a.requestDate,
                            renderText: (
                                text: any
                                // record: MemberReceivable,
                                // index: number,
                                // action: ProCoreActionType
                            ) => {
                                return `${moment
                                    .unix(text)
                                    .format('MMM DD, YYYY')}`
                            },
                        },
                        {
                            title: 'Category',
                            dataIndex: 'category',
                            order: 2,
                            width: 150,
                            // onFilter: (value: string, record: any) =>
                            //     record.role.indexOf(value) === 0,
                            sorter: (a: Expense, b: Expense) =>
                                a.category.localeCompare(b.category),
                            // specify the condition of filtering result
                            // here is that finding the name started with `value`
                            // render: (text: string) => {
                            //     return <div>{text}</div>
                            // },
                        },
                        {
                            title:
                                currentFilter === 'inventory'
                                    ? 'Supplier'
                                    : currentFilter === 'expenses'
                                    ? 'Vendor'
                                    : 'Title',
                            dataIndex: 'title',
                            width: 150,
                        },
                        {
                            title: 'Amount',
                            dataIndex: 'amount',
                            sorter: (a, b) => b.amount - a.amount,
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
                            title:
                                currentFilter === 'inventory'
                                    ? 'Remaining Quantity'
                                    : 'Reference No.',
                            dataIndex:
                                currentFilter === 'inventory'
                                    ? 'remainingQuantity'
                                    : 'referenceNumber',
                            // sorter: (a, b) => a.referenceNumber.localeCompare(b.referenceNumber),
                            // defaultSortOrder: "descend"

                            renderText: (
                                text: any,
                                record: any
                                // index: number,
                                // action: ProCoreActionType
                            ) => {
                                return (
                                    <Row gutter={[12, 12]} justify={'center'}>
                                        <Col>{text}</Col>
                                        {record.isCapEx &&
                                        record.remainingQuantity >= 0 ? (
                                            <Col>
                                                <Tooltip title="Product usage">
                                                    <Button
                                                        danger
                                                        size="small"
                                                        onClick={() =>
                                                            showProductUsage(
                                                                record
                                                            )
                                                        }
                                                    >
                                                        <MinusOutlined />
                                                    </Button>
                                                </Tooltip>
                                            </Col>
                                        ) : null}
                                    </Row>
                                )
                            },
                        },
                        {
                            title: 'Purpose',
                            dataIndex: 'purpose',
                            width: 200,
                            render(text) {
                                return (
                                    <Typography.Paragraph
                                        ellipsis={{
                                            rows: 1,
                                            expandable: true,
                                            symbol: 'More',
                                        }}
                                        style={{ maxWidth: 200 }}
                                    >
                                        {text}
                                    </Typography.Paragraph>
                                )
                            },
                        },
                    ]}
                />
            </Card>
            <br />
            <br />
            <br />
            <Divider />
            <Row>
                <Col span={24}>
                    <Row justify={'center'}>
                        <Col>
                            <Typography.Title style={{ marginBottom: 0 }}>
                                Driver's KPI
                            </Typography.Title>
                        </Col>
                    </Row>
                    <VictoryChart
                        theme={VictoryTheme.material}
                        width={900}
                        style={{
                            parent: {
                                height: xs ? 200 : 400,
                            },
                        }}
                    >
                        <VictoryGroup
                            color="#1890ff"
                            labels={({ datum }) =>
                                `₱${(datum.y || 0).toFixed(2)}`
                            }
                            labelComponent={
                                <VictoryTooltip style={{ fontSize: 14 }} />
                            }
                            data={drivers}
                        >
                            <VictoryBar x="x" y="y" barWidth={10} />

                            <VictoryScatter
                                size={({ active }) => (active ? 5 : 3)}
                            />
                        </VictoryGroup>
                        <VictoryAxis
                            tickLabelComponent={
                                <VictoryLabel
                                    dx={0}
                                    dy={-12}
                                    angle={-30}
                                    textAnchor={'end'}
                                />
                            }
                        />
                        <VictoryAxis dependentAxis label="Total Revenue" />
                    </VictoryChart>
                </Col>
                <Col span={24}>
                    <Row justify={'center'}>
                        <Col>
                            <Typography.Title style={{ marginBottom: 0 }}>
                                Conductor's KPI
                            </Typography.Title>
                        </Col>
                    </Row>
                    <VictoryChart
                        theme={VictoryTheme.material}
                        width={900}
                        style={{
                            parent: {
                                height: xs ? 200 : 400,
                            },
                        }}
                    >
                        <VictoryGroup
                            color="#CAC601"
                            labels={({ datum }) =>
                                `₱${(datum.y || 0).toFixed(2)}`
                            }
                            labelComponent={
                                <VictoryTooltip style={{ fontSize: 14 }} />
                            }
                            data={assistants}
                        >
                            <VictoryBar x="x" y="y" barWidth={10} />

                            <VictoryScatter
                                size={({ active }) => (active ? 5 : 3)}
                            />
                        </VictoryGroup>
                        <VictoryAxis
                            tickLabelComponent={
                                <VictoryLabel
                                    dx={0}
                                    dy={-12}
                                    angle={-30}
                                    textAnchor={'end'}
                                />
                            }
                        />
                        <VictoryAxis dependentAxis />
                    </VictoryChart>
                </Col>
            </Row>

            <Row justify={'center'}>
                <Col>
                    <Typography.Title style={{ marginBottom: -38 }}>
                        Vehicle's KPI
                    </Typography.Title>
                </Col>
            </Row>
            <VictoryChart
                title="Vehicle Performance"
                theme={VictoryTheme.material}
                width={900}
                style={{
                    parent: {
                        height: xs ? 200 : 400,
                    },
                }}
                containerComponent={<VictoryVoronoiContainer />}
            >
                <VictoryGroup
                    color="blue"
                    labels={({ datum }) => `₱${(datum.y || 0).toFixed(2)}`}
                    labelComponent={<VictoryTooltip style={{ fontSize: 14 }} />}
                    data={revenueHistData}
                >
                    <VictoryLine
                        style={{
                            data: { stroke: 'blue' },
                            parent: { border: '1px solid #ccc' },
                        }}
                    />
                    <VictoryScatter size={({ active }) => (active ? 5 : 3)} />
                </VictoryGroup>
                {/* <VictoryGroup
                        color="red"
                        labels={({ datum }) => `₱${(datum.y || 0).toFixed(2)}`}
                        labelComponent={
                            <VictoryTooltip style={{ fontSize: 14 }} />
                        }
                        data={expenseHistData}
                    >
                        <VictoryLine
                            style={{
                                data: { stroke: 'red' },
                                parent: { border: '1px solid #ccc' },
                            }}

                        />
                        <VictoryScatter
                            size={({ active }) => (active ? 5 : 3)}
                        />
                    </VictoryGroup> */}

                <VictoryBar
                    style={{
                        data: {
                            fill: 'blue',
                            width: 40,
                            display: 'none',
                        },
                    }}
                    data={revenueHistData}
                />
                {/* <VictoryBar
                        style={{
                            data: {
                                fill: 'red',
                                width: 40,
                                display: 'none',
                            },
                        }}
                        data={expenseHistData}
                    /> */}
                <VictoryLegend
                    x={110}
                    y={40}
                    orientation="horizontal"
                    gutter={20}
                    style={{ border: { stroke: 'black' } }}
                    data={[
                        { name: 'Revenue', symbol: { fill: 'blue' } },
                        { name: 'Expenses', symbol: { fill: 'red' } },
                    ]}
                />
                <VictoryAxis
                    tickValues={revenueHistData.length}
                    tickFormat={(t) => `${t}`}
                    tickLabelComponent={
                        <VictoryLabel dx={0} angle={-20} textAnchor={'end'} />
                    }
                />
                <VictoryAxis
                    tickLabelComponent={<VictoryLabel dx={0} />}
                    dependentAxis
                    tickFormat={(t) => `₱${t}`}
                />
            </VictoryChart>
            {/* 
            {revenueHistData.length ? (
                
            ) : null}
            <Divider />
            <Row>
                <Col xs={24} lg={8}></Col>
                <Col xs={24} lg={8}></Col>
                <Col xs={24} lg={8}></Col>
            </Row>
            <Row>
                <Col xs={24} lg={8}>
                    <Typography.Title level={3} style={{ textAlign: 'center' }}>
                        Overall Revenue
                    </Typography.Title>
                    <VictoryContainer
                        title="Overall Revenue"
                        height={400}
                        width={400}
                    >
                        <VictoryPie
                            colorScale={['tomato', 'orange', 'gold', 'navy']}
                            data={data.revenue}
                            standalone={false}
                            style={{
                                labels: {
                                    fill: 'white',
                                    fontWeight: 'bold',
                                    fontSize: 'larger',
                                },
                            }}
                            innerRadius={68}
                            labelRadius={80}
                        />

                        <VictoryLegend
                            standalone={false} 
                            y={0}
                            x={50}
                            orientation="horizontal"
                            gutter={12}
                            colorScale={['tomato', 'orange', 'gold', 'navy']}
                            style={{ labels: { fontSize: 16 } }}
                            data={data.revenue.map((data) => ({
                                name: data.x,
                            }))}
                        />
                        <VictoryLabel
                            textAnchor="middle"
                            style={{ fontSize: 20 }}
                            x={200}
                            y={200}
                            text={`₱${(data.totalRevenue || 0).toFixed(2)}`}
                        />
                    </VictoryContainer>
                </Col>
                <Col xs={24} lg={8}>
                    <Typography.Title level={3} style={{ textAlign: 'center' }}>
                        Overall Expense
                    </Typography.Title>
                    <VictoryContainer height={400} width={400}>
                        <VictoryPie
                            colorScale={['tomato', 'orange', 'gold', 'navy']}
                            data={data.expense}
                            standalone={false}
                            style={{
                                labels: { fill: 'white', fontWeight: 'bold' },
                            }}
                            innerRadius={68}
                            labelRadius={80}
                        />

                        <VictoryLegend
                            standalone={false} 
                            y={0}
                            x={0}
                            orientation="horizontal"
                            gutter={12}
                            style={{ labels: { fontSize: 16 } }}
                            colorScale={['tomato', 'orange', 'gold', 'navy']}
                            data={data.expense.map((expense) => ({
                                name: expense.x,
                            }))}
                        />
                        <VictoryLabel
                            textAnchor="middle"
                            style={{ fontSize: 20 }}
                            x={200}
                            y={200}
                            text={`₱${data.totalExpense || 0}`}
                        />
                    </VictoryContainer>
                </Col>
                <Col xs={24} lg={8}>
                    <div style={{ height: '100%' }}>
                        <Typography.Title
                            level={3}
                            style={{ textAlign: 'center', marginBottom: -20 }}
                        >
                            Overall Profit Margins
                        </Typography.Title>
                        <VictoryContainer width={400} height={400}>
                            <VictoryPie
                                standalone={false}
                                animate={{ duration: 1000 }}
                                data={datum.data}
                                innerRadius={120}
                                cornerRadius={25}
                                labels={() => null}
                                style={{
                                    data: {
                                        fill: ({ datum }) => {
                                            const color =
                                                datum.y > 60
                                                    ? 'green'
                                                    : datum.y > 30
                                                    ? 'yellow'
                                                    : 'red'
                                            return datum.x === 1
                                                ? color
                                                : 'transparent'
                                        },
                                    },
                                }}
                            />

                            <VictoryLabel
                                textAnchor="middle"
                                verticalAnchor="middle"
                                x={200}
                                y={200}
                                text={`${Math.round(datum.percent)}%`}
                                style={{ fontSize: 45 }}
                            />
                        </VictoryContainer>
                    </div>
                    
                </Col>
            </Row> */}
        </div>
    )
}

export default DashboardLayout
