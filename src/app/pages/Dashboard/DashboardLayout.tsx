import React, { useEffect, useState } from 'react'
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
import { Col, Divider, Row,  Typography } from 'antd'
import { ProFormSelect } from '@ant-design/pro-components'
import moment from 'moment'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { db } from '../../../app/boot'
const DashboardLayout = () => {
    const { selectedTeamData, } = useAppSelector(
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

    // eslint-disable-next-line no-console
    console.log(selectedTeamData)
    const [data, setData] = useState<{
        revenue: any[]
        salary: any[]
        transport: any[]
        totalExpense: number
        totalRevenue: number
        totalSalary: number
        profitMargin: number
    }>({
        revenue: [],
        salary: [],
        transport: [],
        totalExpense: 0,
        totalRevenue: 0,
        totalSalary: 0,
        profitMargin: 0,
    })

    useEffect(() => {
        // const financialPerformance: any = selectedTeamData.transportPerformance
        const transportRevenuePie: any = {
            Cash: selectedTeamData.transportPerformance?.totalCashCollected || 0,
            Card: selectedTeamData.transportPerformance?.totalCardRevenue || 0,
        }
        const revenuePie: any = {
            "Loans Revenue": selectedTeamData?.financialPerformance?.totalPaymentsReceived || 0,
            "Transport Revenue": transportRevenuePie['Cash'] + transportRevenuePie['Card']
        }

        const salaryPie: any = {
            Driver: selectedTeamData.transportPerformance?.totalDriverSalary || 0,
            Assistant: selectedTeamData.transportPerformance?.totalDriverSalary || 0,
            'Quota Incentives':
                selectedTeamData.transportPerformance?.totalQuotaIncentives || 0,
            // "Others": selectedTeamData?.financialPerformance?.totalExpense || 0,
        }
        const totalSalary = salaryPie['Driver'] + salaryPie['Assistant'] + salaryPie['Quota Incentives']
        const totalExpense = totalSalary + selectedTeamData?.financialPerformance?.totalExpense || 0
        const totalRevenue = selectedTeamData?.transportPerformance?.totalRevenue || 0 + selectedTeamData?.financialPerformance?.totalPaymentsReceived || 0
        const totalTransportRevenue = transportRevenuePie['Cash'] + transportRevenuePie['Card']

        const transportRevenueArr = Object.keys(transportRevenuePie).map((key) => {
            const label = transportRevenuePie[key] / totalTransportRevenue
            const beutified = (label * 100).toFixed(2)

            return { x: key, y: transportRevenuePie[key], label: `${beutified}%` }
        })
        const revenueArr = Object.keys(revenuePie).map((key) => {
            const label = revenuePie[key] / totalRevenue
            const beutified = (label * 100).toFixed(2)

            return { x: key, y: revenuePie[key], label: `${beutified}%` }
        })
        const salaryArr = Object.keys(salaryPie).map((key) => {
            const label = salaryPie[key] / totalSalary
            const beutified = (label * 100).toFixed(2)
            return { x: key, y: salaryPie[key], label:  `${beutified}%`}
        })
        const net = totalRevenue - totalExpense
        const profitMargin = net / totalRevenue
        onSelect('week')
        // eslint-disable-next-line no-console
        console.log(net, profitMargin, totalExpense)
        setData({
            salary: salaryArr,
            revenue: revenueArr,
            transport: transportRevenueArr,
            totalExpense,
            totalRevenue,
            totalSalary,
            profitMargin: profitMargin * 100
        })
    }, [selectedTeamData])
    const [revenueHistData, setRevenueHistData] = useState<any>([])
    const [expenseHistData, setExpenseHistData] = useState<any>([])
    const [currentFilter, setCurrentFilter] = useState('')
    const onSelect = async (data: any) => {
        // eslint-disable-next-line no-console
        console.log(data)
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
            // where('partnerCode', '==', activeTeam),
        )
        // const query = db.collection("yourCollection")
        //   .where("created_at", ">=", startOfDay)
        //   .where("created_at", "<=", endOfDay);

        const snapshot = await getDocs(q)
        const objs: any = {}
        const objsExpenses: any = {}
        const datums = snapshot.docs.map((doc) => {
            const trip = doc.data()
            const x = moment.unix(trip.shiftStartTime).format('MMM DD')
            const y = trip.totalRevenue || 0
            const yExpense = trip.totalExpenses || 0
            if (!objs[x] ) {
                objs[x] = y
            }
            if (!objsExpenses[x] ) {
                objsExpenses[x] = yExpense
            }
            return {
                x,
                y: trip.totalRevenue || 0,
            }
        })

        const revenueArr = Object.keys(objs).map((key) => {
            return { x: key, y: objs[key] }
        })

        const expenseArr = Object.keys(objsExpenses).map((key) => {
            return { x: key, y: objsExpenses[key] }
        })
        // eslint-disable-next-line no-console
        console.log(datums, revenueArr, expenseArr)

        setRevenueHistData(revenueArr)
        setExpenseHistData(expenseArr)
    }

    const getData = (percent: number) => {
        return [{ x: 1, y: percent }, { x: 2, y: 100 - percent }];
      }
    const [datum, setDatum] = useState({
        percent: 0,
        data: getData(0)
    })

    useEffect(() => {
        if(!data.profitMargin) return
        const percent = data.profitMargin
        setDatum({
            percent, data: getData(percent)
        })
    }, [data.profitMargin])
    return (
        <div className="page-layout">
            <Row>
                <Col>
                    <ProFormSelect
                        fieldProps={{
                            onSelect: onSelect,
                            value: currentFilter,
                            allowClear: false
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
            <Row justify={'center'}>
                <Col>
                    <Typography.Title style={{marginBottom: -24}}>
                        Financial Report
                    </Typography.Title>
                </Col>
            </Row>
            {revenueHistData.length ? (
                <VictoryChart
                    title='Unit Performance'
                    theme={currentFilter === 'today' ? undefined : VictoryTheme.material}
                    width={700}
                    style={{
                        parent: {
                            height: 400,
                        },
                    }}
                    
                    containerComponent={<VictoryVoronoiContainer/>}
                >
                    
                    <VictoryGroup
                        color="blue"
                        labels={({ datum }) => `₱${datum.y}`}
                        labelComponent={
                            <VictoryTooltip
                                style={{ fontSize: 14 }}
                            />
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
                            size={({ active }) => active ? 5 : 3}
                        />
                    </VictoryGroup>
                    <VictoryGroup
                        color="red"
                        labels={({ datum }) => `₱${datum.y}`}
                        labelComponent={
                        <VictoryTooltip
                            style={{ fontSize: 14 }}
                        />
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
                        size={({ active }) => active ? 5 : 3}
                        />
                    </VictoryGroup>
                    
                    <VictoryBar
                        style={{ data: { fill: "blue", width: 40, display: currentFilter === 'today' ? 'block' : 'none' } }}
                        data={revenueHistData}
                    />
                    <VictoryBar
                        style={{ data: { fill: "red", width: 40, display: currentFilter === 'today' ? 'block' : 'none' } }}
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
                <Col span={8}>
                    <Typography.Title level={4} style={{ textAlign: 'center' }}>
                        Overall Revenue
                    </Typography.Title>
                </Col>
                <Col span={8}>
                    <Typography.Title level={4} style={{ textAlign: 'center' }}>
                        Overall Unit Expense
                    </Typography.Title>
                </Col>
                <Col span={8}>
                    <Typography.Title level={4} style={{ textAlign: 'center' }}>
                        Overall Profit Margin
                    </Typography.Title>
                </Col>
            </Row>
            <Row>
                <Col span={8}>
                    <VictoryContainer height={400} width={400}>
                        <VictoryPie
                            colorScale={["tomato", "orange", "gold", "cyan", "navy" ]}
                            data={data.revenue}
                            standalone={false}
                            style={{
                                labels: { fill: 'white', fontWeight: 'bold', fontSize: 'larger' },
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
                            data={data.revenue.map(data=> ({name: data.x}))}
                        />
                        <VictoryLabel
                            textAnchor="middle"
                            style={{ fontSize: 20 }}
                            x={200} y={200}
                            text={`₱${data.totalRevenue || 0}`}
                        />
                    </VictoryContainer>
                </Col>
                <Col span={8}>
                    <VictoryContainer height={400} width={400}>
                        <VictoryPie
                            colorScale={["tomato", "orange", "gold", ]}
                            data={data.salary}
                            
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
                            colorScale={['tomato', 'orange', 'gold']}
                            data={data.salary.map(data=> ({name: data.x,}))}
                        />
                        <VictoryLabel
                            textAnchor="middle"
                            style={{ fontSize: 20 }}
                            x={200} y={200}
                            text={`₱${data.totalExpense || 0}`}
                        />
                    </VictoryContainer>
                </Col>
                <Col span={8}>
                    <VictoryContainer width={400} height={400}>
                        <VictoryPie
                            standalone={false}
                            animate={{ duration: 1000 }}
                            width={400} 
                            height={400}
                            data={datum.data}
                            innerRadius={120}
                            cornerRadius={25}
                            labels={() => null}
                            style={{
                                data: { fill: ({ datum }) => {
                                    const color = datum.y > 60 ? 'green' : datum.y > 30 ? "yellow" : "red";
                                    return datum.x === 1 ? color : "transparent";
                                }}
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
