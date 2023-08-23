import { useEffect, useState } from 'react'
import { useAppSelector } from '../../../app/store'
import { shallowEqual } from 'react-redux'
import {
    VictoryAxis,
    VictoryChart,
    VictoryLabel,
    VictoryLegend,
    VictoryLine,
    VictoryPie,
    VictoryTheme,
} from 'victory'
import { Col, Divider, Row, Typography } from 'antd'
import { ProFormSelect } from '@ant-design/pro-components'
import moment from 'moment'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { db } from '../../../app/boot'

const DashboardLayout = () => {
    const { selectedTeamData, activeTeam} = useAppSelector(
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
    }>({
        revenue: [],
        salary: [],
    })

    useEffect(() => {
        // const financialPerformance: any = selectedTeamData.transportPerformance

        const revenuePie: any = {
            Cash: selectedTeamData.transportPerformance?.totalCashCollected || 0,
            Card: selectedTeamData.transportPerformance?.totalCardRevenue || 0,
        }

        const salaryPie: any = {
            Driver: selectedTeamData.transportPerformance?.totalDriverSalary || 0,
            Assistant: selectedTeamData.transportPerformance?.totalDriverSalary || 0,
            'Quota Incentives':
                selectedTeamData.transportPerformance?.totalQuotaIncentives || 0,
        }
        const revenueArr = Object.keys(revenuePie).map((key) => {
            return { x: key, y: revenuePie[key] }
        })
        const salaryArr = Object.keys(salaryPie).map((key) => {
            return { x: key, y: salaryPie[key] }
        })
        // eslint-disable-next-line no-console
        console.log(revenueArr)
        setData({
            salary: salaryArr,
            revenue: revenueArr,
        })
    }, [selectedTeamData])
    const [revenueHistData, setRevenueHistData] = useState<any>([])
    const [expenseHistData, setExpenseHistData] = useState<any>([])

    const onSelect = async (data: any) => {
        // eslint-disable-next-line no-console
        console.log(data)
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

        setRevenueHistData(data === 'today' ? [ ...revenueArr, {x: 1, y: 0},] : revenueArr)
        setExpenseHistData(data === 'today' ? [ ...expenseArr, {x: 1, y: 0},] : expenseArr)
    }
    return (
        <div className="page-layout">
            <Row>
                <Col>
                    <ProFormSelect
                        fieldProps={{
                            onSelect: onSelect,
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
                                label: 'Week',
                            },
                            {
                                value: 'month',
                                label: 'month',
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
                    theme={VictoryTheme.material}
                    width={700}
                    style={{
                        parent: {
                            height: 400,
                        },
                    }}
                >
                    
                <VictoryLegend
                    x={150}
                    y={60}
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
                    <VictoryLine
                        data={revenueHistData}
                        labels={({ datum }) => '₱' + datum.y}
                        style={{
                            data: { stroke: 'blue' },
                            parent: { border: '1px solid #ccc' },
                        }}
                        
                        // y={(d) => Math.sin(5 * Math.PI * d.y)}
                    />
                    <VictoryLine
                        data={expenseHistData}
                        labels={({ datum }) => '₱' + datum.y}
                        style={{
                            data: { stroke: 'red' },
                            parent: { border: '1px solid #ccc' },
                        }}
                        
                        // y={(d) => Math.sin(5 * Math.PI * d.y)}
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
                <Col span={11}>
                    <Typography.Title level={3} style={{ textAlign: 'center' }}>
                        Overall Expense
                    </Typography.Title>
                </Col>
                <Col span={12}>
                    <Typography.Title level={3} style={{ textAlign: 'center' }}>
                        Overall Revenue
                    </Typography.Title>
                </Col>
            </Row>
            <Row>
                <Col span={12}>
                    <VictoryPie
                        data={data.salary}
                        style={{
                            parent: {
                                width: 400,
                            },
                            labels: { fill: 'white', fontWeight: 'bold' },
                        }}
                        innerRadius={0}
                        labelRadius={80}
                    />
                </Col>
                <Col span={12}>
                    <VictoryPie
                        data={data.revenue}
                        style={{
                            parent: {
                                width: 400,
                            },
                            labels: { fill: 'white', fontWeight: 'bold' },
                        }}
                        innerRadius={50}
                        labelRadius={80}
                    />
                </Col>
            </Row>
        </div>
    )
}

export default DashboardLayout
