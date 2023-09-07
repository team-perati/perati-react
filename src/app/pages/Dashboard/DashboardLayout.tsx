import React, { useEffect, useRef, useState } from 'react'
import { useAppSelector } from '../../../app/store'
import { shallowEqual } from 'react-redux'
import {
    VictoryAxis,
    VictoryBar,
    VictoryChart,
    VictoryContainer,
    VictoryGroup,
    VictoryLabel,
    VictoryLegend,
    VictoryLine,
    VictoryPie,
    VictoryScatter,
    VictoryTheme,
    VictoryTooltip,
    VictoryVoronoiContainer,
} from 'victory'

import { Col, Divider, Grid, Row, Typography } from 'antd'
import {
    ProFormDateRangePicker,
    ProFormSelect,
} from '@ant-design/pro-components'
import moment from 'moment'
import {
    collection,
    doc,
    getDoc,
    getDocs,
    query,
    where,
} from 'firebase/firestore'
import { db } from '../../../app/boot'
import {
    PERSONNEL_REPOSITORY,
    VEHICLE_REPOSITORY,
} from '../../../data/repositories/constants'
// import { FaMedal } from 'react-icons/fa'
// import { useNavigate } from 'react-router-dom'
// import { EllipsisOutlined,  } from '@ant-design/icons';
import {
    checkForDuplicates,
    createPeerMentorPairs,
} from '../Scheduling/suggestUtil'
// import { PhoneInput } from 'react-international-phone'

// Get an instance of PhoneNumberUtil
// const phoneUtil = PhoneNumberUtil.getInstance();

const DashboardLayout = () => {
    const { selectedTeamData, activeTeam } = useAppSelector(
        (state) => ({
            email: state.auth.user.email,
            activeTeam: state.auth.user.activeTeam,
            selectedTeamData: state.team.selectedTeamData,
            data: state.vehicle.selectedVehicleId
                ? state.vehicle.vehicles.entities[
                      state.vehicle.selectedVehicleId
                  ]
                : undefined,
            selectedVehicleId: state.vehicle.selectedVehicleId,
        }),
        shallowEqual
    )

    const [data, setData] = useState<{
        revenue: any[]
        expense: any[]
        transport: any[]
        totalExpense: number
        totalRevenue: number
        totalSalary: number
        profitMargin: number
    }>({
        revenue: [],
        expense: [],
        transport: [],
        totalExpense: 0,
        totalRevenue: 0,
        totalSalary: 0,
        profitMargin: 0,
    })

    useEffect(() => {
        // const financialPerformance: any = selectedTeamData.transportPerformance
        const transportRevenuePie: any = {
            Cash:
                selectedTeamData.transportPerformance?.totalCashCollected || 0,
            Card: selectedTeamData.transportPerformance?.totalCardRevenue || 0,
        }
        const revenuePie: any = {
            'Loans Revenue':
                selectedTeamData?.financialPerformance?.totalPaymentsReceived ||
                0,
            'Fare Revenue':
                transportRevenuePie['Cash'] + transportRevenuePie['Card'],
        }

        const expensePie: any = {
            Driver:
                selectedTeamData.transportPerformance?.totalDriverSalary || 0,
            Assistant:
                selectedTeamData.transportPerformance?.totalAssistantSalary ||
                0,
            Incentives:
                selectedTeamData.transportPerformance?.totalQuotaIncentives ||
                0,
            Operations:
                selectedTeamData?.financialPerformance?.totalExpense || 0,
        }
        const totalSalary =
            expensePie['Driver'] +
            expensePie['Assistant'] +
            expensePie['Incentives']
        const totalExpense =
            totalSalary +
                selectedTeamData?.financialPerformance?.totalExpense || 0
        const totalRevenue =
            selectedTeamData?.transportPerformance?.totalRevenue ||
            0 + selectedTeamData?.financialPerformance?.totalPaymentsReceived ||
            0
        const totalTransportRevenue =
            transportRevenuePie['Cash'] + transportRevenuePie['Card']

        const transportRevenueArr = Object.keys(transportRevenuePie).map(
            (key) => {
                const label = transportRevenuePie[key] / totalTransportRevenue
                const beutified = (label * 100).toFixed(2)

                return {
                    x: key,
                    y: transportRevenuePie[key],
                    label: `${beutified}%`,
                }
            }
        )
        const revenueArr = Object.keys(revenuePie).map((key) => {
            const label = revenuePie[key] / totalRevenue
            const beutified = (label * 100).toFixed(2)

            return { x: key, y: revenuePie[key], label: `${beutified}%` }
        })
        const expenseArr = Object.keys(expensePie).map((key) => {
            const label = expensePie[key] / totalExpense
            const beutified = (label * 100).toFixed(2)
            return { x: key, y: expensePie[key], label: `${beutified}%` }
        })
        const net = totalRevenue - totalExpense
        const profitMargin = net / totalRevenue
        onSelect('week')
        const payloadData = {
            expense: expenseArr,
            revenue: revenueArr,
            transport: transportRevenueArr,
            totalExpense,
            totalRevenue,
            totalSalary,
            profitMargin: profitMargin * 100,
        }
        setData(payloadData)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedTeamData, activeTeam])
    const [revenueHistData, setRevenueHistData] = useState<any>([])
    const [expenseHistData, setExpenseHistData] = useState<any>([])
    const [currentFilter, setCurrentFilter] = useState('')
    const [drivers, setDrivers] = useState<any>([])
    const [assistants, setAssistants] = useState<any>([])
    const [, setSchedule] = useState<any>([])
    const [suggestions, setSuggestions] = useState<any>([])
    // const [dates, setDates] = useState<any>([])

    const onSelect = async (data: any) => {
        setCurrentFilter(data || '')
        const endOfDay = moment().endOf('day').unix() // Today
        const startOfDay =
            data === 'today'
                ? moment().startOf('day').unix()
                : data === 'week'
                ? moment().subtract(7, 'days').startOf('day').unix()
                : moment().subtract(31, 'days').startOf('day').unix() // 7 days ago
        // Query Firestore
        const ref = collection(db, 'trips')

        const q = query(
            ref,
            where('shiftStartTime', '>=', startOfDay),
            where('shiftStartTime', '<=', endOfDay),
            where('status', '==', 'done'),
            where('partnerCode', '==', activeTeam),
            where('isRemoved', '==', false),

        )
        // setDates([startOfDay, endOfDay])
        // const query = db.collection("yourCollection")
        //   .where("created_at", ">=", startOfDay)
        //   .where("created_at", "<=", endOfDay);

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
            if (!trip.driver.firstName) return
            const x = moment.unix(trip.shiftStartTime).format('MMM DD')
            const y = trip.totalRevenue || 0
            // const tripId = doc.id
            if (!vehiclePerformance[trip.vehicleId]) {
                vehiclePerformance[trip.vehicleId] = 0
            }
            // eslint-disable-next-line no-console
            // console.log(trip)

            vehiclePerformance[trip.vehicleId] += trip.totalRevenue
            // const driverName = `${trip.driver.firstName ? trip.driver.firstName[0] : ''}. ${trip?.driver?.lastName || ''}`
            // const assistantName = `${trip.assistant.firstName[0]}. ${trip.assistant?.lastName || ''}`
            if (!driverEarnings[trip.driverId]) {
                driverEarnings[trip.driverId] = 0
            }
            driverEarnings[trip.driverId] += trip.totalRevenue
            if (!assistantEarnings[trip.assistantId]) {
                assistantEarnings[trip.assistantId] = 0
            }
            assistantEarnings[trip.assistantId] += trip.totalRevenue

            const yExpense = trip.totalExpenses || 0
            // eslint-disable-next-line no-console
            // console.log(trip.assistant, trip.driver)

            // const tripId = doc.id
            const driverName = `${trip.driver.firstName[0]}. ${trip.driver.lastName}`
            const assistantName = `${trip.assistant.firstName[0]}. ${trip.assistant.lastName}`
            objArrs.push([driverName, trip.totalRevenue])
            if (trip.assistant.firstName) {
                objArrs2.push([assistantName, trip.totalRevenue])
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
                id: driverId,
                totalEarnings: driverEarnings[driverId],
                type: 'driver',
            })
        )
        const sortableEarningsAssistant = Object.keys(assistantEarnings).map(
            (assistantId, idx) => ({
                id: assistantId,
                totalEarnings: assistantEarnings[assistantId],
                type: 'assistant',
            })
        )
        const vehicleSortable = Object.keys(vehiclePerformance).map(
            (vehicleId, idx) => ({
                id: vehicleId,
                totalEarnings: vehiclePerformance[vehicleId],
            })
        )
        const sortedDrivers = sortableEarningsDriver
            .sort((a: any, b: any) => b.totalEarnings - a.totalEarnings)
            .map((earning, idx) => ({ ...earning, rank: idx + 1 }))
        const sortedAssistant = sortableEarningsAssistant
            .sort((a: any, b: any) => b.totalEarnings - a.totalEarnings)
            .map((earning, idx) => ({ ...earning, rank: idx + 1 }))
        const sortedVehicles = vehicleSortable
            .sort((a: any, b: any) => a.totalEarnings - b.totalEarnings)
            .map((earning, idx) => ({ ...earning, rank: idx + 1 }))

        const pairs = createPeerMentorPairs(sortedDrivers, sortedAssistant)
        const updatedPairs = checkForDuplicates(pairs)
        const revenueArr = Object.keys(objs).map((key) => {
            return { x: key, y: objs[key] }
        })

        const expenseArr = Object.keys(objsExpenses).map((key) => {
            return { x: key, y: objsExpenses[key] }
        })
        setDrivers(objArrs)
        setAssistants(objArrs2)
        const suggestions = sortedVehicles.map((vehicle, idx) => {
            const pair = updatedPairs[idx]
            // const newObjs: any = {}
            if (!pair) return false
            const pairKeys = Object.keys(pair)
            const obj: any = {}
            pairKeys.forEach((key) => {
                const type = key
                    .toLowerCase()
                    .replace('top', '')
                    .replace('low', '')
                if (!obj[type]) {
                    obj[type] = pair[key]
                }
            })
            return {
                ...obj,
                ...vehicle,
            }
        })

        // eslint-disable-next-line no-console
        // console.log(sortedVehicles, updatedPairs, suggestions)
        setSuggestions(suggestions.filter(Boolean))
        // setSchedule(updatedPairs)
        setRevenueHistData(revenueArr)
        setExpenseHistData(expenseArr)
    }

    const getData = (percent: number) => {
        return [
            { x: 1, y: percent },
            { x: 2, y: 100 - percent },
        ]
    }
    const [datum, setDatum] = useState({
        percent: 0,
        data: getData(0),
    })

    useEffect(() => {
        const main = async () => {
            const mapped = suggestions.map(async (suggest: any) => {
                const ref = doc(db, VEHICLE_REPOSITORY, suggest.id as string)
                const snap = await getDoc(ref)
                const data = snap.data()

                const driverRef = doc(
                    db,
                    PERSONNEL_REPOSITORY,
                    suggest.driver.id as string
                )
                const driversnap = await getDoc(driverRef)
                const assistantRef = doc(
                    db,
                    PERSONNEL_REPOSITORY,
                    suggest.assistant.id as string
                )
                const assistantSnap = await getDoc(assistantRef)
                return {
                    ...data,
                    driver: {
                        ...driversnap.data(),
                        rank: suggest.driver.rank,
                        id: driversnap.id,
                    },
                    assistant: {
                        ...assistantSnap.data(),
                        rank: suggest.assistant.rank,
                        id: assistantSnap.id,
                    },
                    totalEarnings: suggest.totalEarnings,
                    id: snap.id,
                }
            })
            const promises = await Promise.all(mapped)
            setSchedule(promises)
        }

        main()
    }, [suggestions])

    useEffect(() => {
        if (!data.profitMargin) return
        const percent = data.profitMargin
        setDatum({
            percent,
            data: getData(percent),
        })
        return () => {
            setDatum({
                percent: 0,
                data: [],
            })
        }
    }, [data.profitMargin])

    const data2 = drivers
        .map(([driverId, revenue]: any) => {
            return { x: driverId, y: revenue }
        })
        .sort((a: any, b: any) => b.y - a.y)

    const assistants2 = assistants
        .map(([assistantId, revenue]: any) => {
            return { x: assistantId, y: revenue }
        })
        .sort((a: any, b: any) => b.y - a.y)

    // eslint-disable-next-line no-console
    // console.log(schedule)

    // const navigate = useNavigate()
    const { xs } = Grid.useBreakpoint()
    const [open, setOpen] = useState(false)
    const ref = useRef(null)
    const [dates, setDates] = useState<any[]>([
        moment().startOf('month'),
        moment().endOf('day'),
    ])
    return (
        <div className="page-layout">
            <Row>
                <Col>
                    <ProFormSelect
                        fieldProps={{
                            onSelect: onSelect,
                            value: currentFilter,
                            allowClear: false,
                        }}
                        label={'Time Range'}
                        name="gender"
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
                                label: 'Last 30 days',
                            },
                        ]}
                    />
                </Col>
            </Row>

            <Row>
                <Col>
                    <ProFormDateRangePicker
                        fieldProps={{
                            ref: ref,
                            open: open,
                            value: dates as any,
                            onOpenChange: (val) => setOpen(val),
                            onChange: (vals, format) => {
                                // eslint-disable-next-line no-console
                                // console.log(vals, format, ref.current)
                                if (!vals) {
                                    setDates([])
                                    return
                                }
                                setDates([
                                    vals[0]?.startOf('day').unix() || 0,
                                    vals[1]?.endOf('day').unix() || 0,
                                ])
                                // setReports({
                                //     ...reports,
                                //     start: vals[0]?.startOf('day').unix() || 0,
                                //     end: vals[1]?.endOf('day').unix() || 0,
                                // })
                                setCurrentFilter('')
                                setOpen(false)
                                if (ref.current) {
                                    // @ts-ignore
                                    ref.current.blur()
                                }
                            },
                        }}
                    />
                </Col>
            </Row>
            {/* <Typography.Title style={{textAlign: 'center'}}>
                Vehicle-Driver-Conductor Scheduling
            </Typography.Title>
            <Row gutter={[24, 46]}>
                {schedule.map((sched: any) => {
                    const driverPhoneNumber = phoneUtil.parse(sched.driver.phone, 'PH');
                    const driverPhone = phoneUtil.format(driverPhoneNumber, PhoneNumberFormat.INTERNATIONAL);
                    const assistantPhoneNumber = phoneUtil.parse(sched.assistant.phone, 'PH');
                    const assistantPhone = phoneUtil.format(assistantPhoneNumber, PhoneNumberFormat.INTERNATIONAL);

                    return (
                        <Col span={12} key={sched.id}>
                            <Card
                            extra={
                                <Dropdown trigger={['click']} overlay={(
                                    <Menu>
                                        <Menu.Item>
                                            Change Driver/Conductor
                                        </Menu.Item>
                                    </Menu>
                                )}>
                                    <Button  style={{padding: 0, marginLeft: 6, border: "1px solid #d3d3d3"}} type="link" size='large'>
                                        <EllipsisOutlined style={{fontSize: 32}} rotate={90} />
                                    </Button>
                                </Dropdown>
                            }
                            bodyStyle={{
                                padding: "24px 12px",
                            }}
                            title={(
                                <Row justify='space-between' >
                                    <Col >
                                        {sched.title} 
                                    </Col>
                                    <Col >
                                        <Tooltip title={dates.length ? `${moment.unix(dates[0]).format("MMM DD")}-${moment.unix(dates[1]).format("MMM DD, YYYY")}` : null}>
                                            <Statistic value={sched.totalEarnings}  prefix={'₱'} valueStyle={{color: 'green', fontSize: 18}} precision={2}/>
                                        </Tooltip>
                                    </Col>
                                </Row>
                            )} headStyle={{
                                textAlign: 'center',
                                fontSize: 24,
                                fontWeight: 'bold'
                            }}>
                                <Row>
                                    <Col span={12}>
                                        <Card.Meta
                                            avatar={
                                                <div style={{position: 'relative'}}>
                                                    {sched.driver.idUrl ? <Avatar src={sched.driver.idUrl} style={{ width: 64, height: 64, backgroundColor: "#1890ff"}} /> : (
                                                        <Avatar  style={{ width: 64, height: 64, backgroundColor: "#1890ff"}} />
                                                    )}
                                                    {sched.driver.rank <= 3 ? (
                                                        <div style={{position: 'absolute', bottom: -32, left: 6,  padding: 8, }}>
                                                            <FaMedal style={{fontSize: 36, padding:2, borderRadius: 24,  backgroundColor: "rgba(255, 255, 255, 1)", color: sched.driver.rank === 1 ? '#FFD700' : sched.driver.rank === 2 ? 'silver' : sched.driver.rank === 3 ? '#cd7f32' :''}} />
                                                        </div>
                                                    ): null}
                                                </div>
                                            }
                                            title={
                                                <Typography.Link
                                                    style={{ fontSize: 18 }}
                                                    onClick={() =>
                                                        navigate(
                                                            `/teams/${activeTeam}/personnel/${sched.driver.id}`
                                                        )
                                                    }
                                                >
                                                    {sched.driver.firstName[0]}. {sched.driver.lastName}
                                                </Typography.Link>}
                                            description={<Typography.Text>{driverPhone}
                                            
                                            </Typography.Text>}
                                        />
                                    </Col>
                                    <Col span={12}>
                                        <Card.Meta
                                            avatar={(
                                            
                                                <div style={{position: 'relative'}}>
                                                    {sched.assistant.idUrl ? <Avatar src={sched.assistant.idUrl} style={{ width: 64, height: 64, backgroundColor: "#CAC601"}} /> : (
                                                        <Avatar  style={{ width: 64, height: 64, backgroundColor: "#CAC601"}} />
                                                    )}
                                                    {sched.assistant.rank <= 3 ? (
                                                        <div style={{position: 'absolute', bottom: -32, left: 6,  padding: 8, }}>
                                                            <FaMedal style={{fontSize: 36, padding:2, borderRadius: 24,  backgroundColor: "rgba(255, 255, 255, 1)", color: sched.assistant.rank === 1 ? '#FFD700' : sched.assistant.rank === 2 ? 'silver' : sched.assistant.rank === 3 ? '#cd7f32' :''}} />
                                                        </div>
                                                    ) : null}
                                                </div>
                                                )}
                                            title={
                                                <Typography.Link
                                                    style={{ fontSize: 18 }}
                                                    onClick={() =>
                                                        navigate(
                                                            `/teams/${activeTeam}/personnel/${sched.assistant.id}`
                                                        )
                                                    }
                                                >
                                                    {sched.assistant.firstName[0]}. {sched.assistant.lastName}
                                                </Typography.Link>}
                                           
                                            description={<Typography.Text>{assistantPhone}</Typography.Text>}
                                            
                                        />
                                        
                                    </Col>
                                </Row>
                            </Card>
                        </Col>
                    )
                })}
            </Row> */}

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
                        width={700}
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
                            data={data2}
                        >
                            <VictoryBar x="x" y="y" barWidth={20} />

                            <VictoryScatter
                                size={({ active }) => (active ? 5 : 3)}
                            />
                        </VictoryGroup>
                        <VictoryAxis
                            tickLabelComponent={
                                <VictoryLabel
                                    dx={0}
                                    angle={-20}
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
                        width={700}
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
                            data={assistants2}
                        >
                            <VictoryBar x="x" y="y" barWidth={20} />

                            <VictoryScatter
                                size={({ active }) => (active ? 5 : 3)}
                            />
                        </VictoryGroup>
                        <VictoryAxis
                            tickLabelComponent={
                                <VictoryLabel
                                    dx={0}
                                    angle={-20}
                                    textAnchor={'end'}
                                />
                            }
                        />
                        <VictoryAxis dependentAxis label="Total Revenue" />
                    </VictoryChart>
                </Col>
            </Row>

            <Row justify={'center'}>
                <Col>
                    <Typography.Title style={{ marginBottom: -38 }}>
                        Financial Report
                    </Typography.Title>
                </Col>
            </Row>
            {revenueHistData.length ? (
                <VictoryChart
                    title="Vehicle Performance"
                    theme={
                        currentFilter === 'today'
                            ? undefined
                            : VictoryTheme.material
                    }
                    width={700}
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
                        labelComponent={
                            <VictoryTooltip style={{ fontSize: 14 }} />
                        }
                        data={revenueHistData}
                    >
                        <VictoryLine
                            // data={revenueHistData}
                            // labels={({ datum }) => '₱' + datum.y}
                            style={{
                                data: { stroke: 'blue' },
                                parent: { border: '1px solid #ccc' },
                            }}

                            // y={(d) => Math.sin(5 * Math.PI * d.y)}
                        />
                        <VictoryScatter
                            size={({ active }) => (active ? 5 : 3)}
                        />
                    </VictoryGroup>
                    <VictoryGroup
                        color="red"
                        labels={({ datum }) => `₱${(datum.y || 0).toFixed(2)}`}
                        labelComponent={
                            <VictoryTooltip style={{ fontSize: 14 }} />
                        }
                        data={expenseHistData}
                    >
                        <VictoryLine
                            // labels={({ datum }) => '₱' + datum.y}
                            style={{
                                data: { stroke: 'red' },
                                parent: { border: '1px solid #ccc' },
                            }}

                            // y={(d) => Math.sin(5 * Math.PI * d.y)}
                        />
                        <VictoryScatter
                            size={({ active }) => (active ? 5 : 3)}
                        />
                    </VictoryGroup>

                    <VictoryBar
                        style={{
                            data: {
                                fill: 'blue',
                                width: 40,
                                display:
                                    currentFilter === 'today'
                                        ? 'block'
                                        : 'none',
                            },
                        }}
                        data={revenueHistData}
                    />
                    <VictoryBar
                        style={{
                            data: {
                                fill: 'red',
                                width: 40,
                                display:
                                    currentFilter === 'today'
                                        ? 'block'
                                        : 'none',
                            },
                        }}
                        data={expenseHistData}
                    />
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
                            <VictoryLabel
                                dx={0}
                                angle={-20}
                                textAnchor={'end'}
                            />
                        }
                    />
                    <VictoryAxis
                        tickLabelComponent={<VictoryLabel dx={0} />}
                        dependentAxis
                        tickFormat={(t) => `₱${t}`}
                    />
                    {/* <VictoryLine
                        data={histData}
                        style={{ data: { stroke: "red" } }}
                        // y={(d) => Math.cos(5 * Math.PI * d.y)}
                    /> */}
                </VictoryChart>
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
                            standalone={false} // Important to work in the same container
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
                            standalone={false} // Important to work in the same container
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
                    {/* <VictoryContainer width={400} height={400}>
                        <VictoryPie
                            colorScale={["tomato", "orange", "gold", "cyan", "navy" ]}
                            data={data.transport}
                            standalone={false}
                            style={{
                                labels: { fill: 'white', fontWeight: 'bold' },
                            }}
                            innerRadius={68}
                            labelRadius={80}
                        />
                        
                        
                        <VictoryLegend
                            standalone={false} // Important to work in the same container
                             y={0}
                            orientation="horizontal"
                            gutter={20}
                            colorScale={['tomato', 'orange', 'gold', "cyan", "navy"]}
                            data={data.transport.map(data=> ({name: data.x}))}
                        />
                        <VictoryLabel
                            textAnchor="middle"
                            style={{ fontSize: 20 }}
                            x={200} y={200}
                            text={`₱${selectedTeamData?.transportPerformance?.totalRevenue || 0}`}
                        />
                    </VictoryContainer> */}
                </Col>
            </Row>
        </div>
    )
}

export default DashboardLayout
