import React, { useEffect, useState } from 'react'
import { useAppDispatch, useAppSelector } from '../../store'
import { shallowEqual } from 'react-redux'
import { ProCard } from '@ant-design/pro-components'
import {
    Badge,
    Button,
    Col,
    Divider,
    Grid,
    Layout,
    Menu,
    Row,
    Segmented,
    Statistic,
    Tabs,
    Typography,
} from 'antd'
import { CarFilled } from '@ant-design/icons'
// import // getSystemConfig,
// '../../redux/system.slice'

import {
    collection,
    query,
    where,
    onSnapshot,
    getDoc,
    doc,
    getDocs,
} from 'firebase/firestore'
import { db } from '../../boot'
// import moment from 'moment'
import { useNavigate } from 'react-router-dom'
import { Personnel, Vehicle } from '../../../domain/entities/Transport'
import ActiveTrip from './Trip/ActiveTrip'
import {
    PERSONNEL_REPOSITORY,
    TRIPS_REPOSITORY,
    VEHICLE_REPOSITORY,
} from '../../../data/repositories/constants'
import TripSchedules from './Trip/TripSchedules'
import VehicleContainer from './Vehicle'
import { updateTeamState } from '../../../app/redux/team/team.slice'
import {
    restoreVehicleState,
    setAllVehicles,
    updateVehicleState,
} from '../../../app/redux/vehicle/vehicle.slice'
import { MdEventAvailable } from 'react-icons/md'
// import moment from 'moment'
// import Scheduling from '../Scheduling/Scheduling'
// import { updateSharesState } from '../../redux/shares/shares.slice'
// const headerStyle: React.CSSProperties = {
//     paddingInline: 24,
//     backgroundColor: 'transparent',
// };

const contentStyle: React.CSSProperties = {
    minHeight: 120,
    backgroundColor: 'transparent',
    padding: '0 24px',
}

const siderStyle: React.CSSProperties = {
    backgroundColor: 'transparent',
}

// const footerStyle: React.CSSProperties = {
//     textAlign: 'center',
//     color: '#fff',
//     backgroundColor: '#7dbcea',
// };
function VehiclesDriversContainer() {
    const { styles, activeTeam, selectedVehicleId } = useAppSelector(
        (state) => ({
            styles: state.styles,
            activeTeam: state.team.selectedTeamData.partnerCode,
            selectedVehicleId: state.vehicle.selectedVehicleId,
        }),
        shallowEqual
    )
    // const [selectedVehicle, setSelectedVehicle] = useState<string>('')

    const navigate = useNavigate()
    // const [yearlyExpenses, setYearlyExpenses] = useState<number>(0)
    const [vehicles, setVehicles] = useState<Vehicle[]>([])
    const [filterVehicles, setFilterVehicles] = useState<Vehicle[]>([])
    const [currentTab, setCurrentTab] = useState('Shift Assignment')
    // const dispatch = useAppDispatch()
    const handleNewVehicle = (e: any) => {
        e.preventDefault()
        e.stopPropagation()
        navigate(`new-vehicle`, {
            state: {
                new: true,
            },
        })
    }
    const handleViewScheduling = (e: any) => {
        e.preventDefault()
        e.stopPropagation()
        navigate(`scheduling`, {
            state: {
                new: true,
            },
        })
    }
    // const handleNewDriver = (e: any) => {
    //     e.preventDefault()
    //     e.stopPropagation()
    //     navigate(`new-personnel`)
    // }
    const handleTabChange = (tab: string) => {
        setCurrentTab(tab)
    }

    const handleSelectVehicle = (data: Vehicle) => {
        dispatch(
            updateVehicleState({
                selectedVehicleId: data.id,
            })
        )
        // setSelectedVehicle(data)
    }
    const [vehicleTypes, setVehicleType] = useState('Occupied')
    const handleSelectVehicleType = (type: any) => {
        setVehicleType(type)
    }

    const [vehicleCounts, setVehicleCounts] = useState({
        available: 0,
        occupied: 0,
    })

    useEffect(() => {
        if (!activeTeam) return
        // dispatch(getTeamSavings(activeTeam))
        const ref = collection(db, VEHICLE_REPOSITORY)
        const q = query(
            ref,
            where('partnerCode', '==', activeTeam),
            where('isRemoved', '==', false)
        )

        const unsub = onSnapshot(q, async (docSnap) => {
            // setLoading(true)
            // const source = docSnap.metadata.fromCache ? 'local cache' : 'server'
            const obj: any = {}
            const data = docSnap.docs.map(async (docSnaps) => {
                const vehicleData = docSnaps.data()
                if (!obj[vehicleData.status]) {
                    obj[vehicleData.status] = 0
                }
                obj[vehicleData.status] += 1
                const tripId = vehicleData.activeTripId
                if (tripId) {
                    const docData = (
                        await getDoc(doc(db, TRIPS_REPOSITORY, tripId))
                    ).data()
                    return {
                        ...vehicleData,
                        activeTrip: {
                            ...docData,
                            id: tripId,
                        },
                        id: docSnaps.id,
                    } as Vehicle
                }
                return {
                    ...vehicleData,
                    id: docSnaps.id,
                } as Vehicle
            })
            const promises = await Promise.all(data)
            const datum = promises.sort((a, b) => {
                // Compare the names
                const nameA = a.title.toUpperCase() // Convert to uppercase for case-insensitive sorting
                const nameB = b.title.toUpperCase()

                if (nameA < nameB) {
                    return -1 // a should come before b in the sorted order
                }
                if (nameA > nameB) {
                    return 1 // a should come after b in the sorted order
                }
                return 0 // names are equal, maintain their relative order
            })
            const first = datum[0]
            if (first && vehicles.length === 0 && !selectedVehicleId) {
                // setSelectedVehicle(first.id)
                dispatch(
                    updateVehicleState({
                        selectedVehicleId: first.id,
                    })
                )
            }
            setVehicleCounts(obj)
            dispatch(setAllVehicles(datum))
            setVehicles(datum)
            // setLoading(false)
        })

        return () => {
            unsub()
            dispatch(restoreVehicleState())
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTeam])

    useEffect(() => {
        if (vehicleTypes === 'All') {
            setFilterVehicles(vehicles)
            return
        }
        const data = [...vehicles].filter(
            (vehicle) => vehicle.status === vehicleTypes.toLowerCase()
        )
        setFilterVehicles(data)
    }, [vehicles, vehicleTypes])
    const { xs } = Grid.useBreakpoint()

    const dispatch = useAppDispatch()
    useEffect(() => {
        const main = async () => {
            const ref = collection(db, PERSONNEL_REPOSITORY)
            const q = await getDocs(
                query(
                    ref,
                    where('partnerCode', '==', activeTeam),
                    where('isRemoved', '==', false),
                    where('role', '==', 'driver')
                )
            )
            const data = q.docs.map((docSnap) => {
                const driverData = docSnap.data()
                return {
                    ...driverData,
                    id: docSnap.id,
                } as Personnel
            })
            dispatch(
                updateTeamState({
                    drivers: data,
                })
            )
        }
        main()
        const assistantData = async () => {
            const ref = collection(db, PERSONNEL_REPOSITORY)
            const q = await getDocs(
                query(
                    ref,
                    where('partnerCode', '==', activeTeam),
                    where('isRemoved', '==', false),
                    where('role', '==', 'assistant')
                )
            )
            const data = q.docs.map((docSnap) => {
                const driverData = docSnap.data()
                return {
                    ...driverData,
                    id: docSnap.id,
                } as Personnel
            })
            dispatch(
                updateTeamState({
                    assistants: data,
                })
            )
        }
        assistantData()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTeam])
    // const [totalCashReceviedToday, setTotalCashReceivedToday] = useState(0)
    // useEffect(() => {
    //     const main = async () => {

    //         const end =  moment().endOf('day').unix()
    //         const start =  moment().startOf('day').unix()
    //         const ref = collection(db, 'trips')
    //     }

    //     main()
        
    // }, [])
    return (
        <div className="page-layout">
            {/* <Scheduling /> */}
            {xs && <br />}
            <Row>
                <Col xs={12} md={6} lg={4}>
                    <ProCard
                        hoverable
                        style={{
                            maxHeight: 100,
                            cursor: 'pointer',
                        }}
                        bodyStyle={{
                            maxHeight: 100,
                            padding: 16,
                        }}
                        onClick={handleNewVehicle}
                        colSpan={xs ? 100 : '200px'}
                    >
                        <Row justify={'center'} align={'middle'}>
                            <Col>
                                <CarFilled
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
                                    onClick={handleNewVehicle}
                                >
                                    New Vehicle
                                </Button>
                            </Col>
                        </Row>
                    </ProCard>
                </Col>
                <Col xs={12} md={6} lg={4}>
                    <ProCard
                        hoverable
                        style={{
                            maxHeight: 100,
                            cursor: 'pointer',
                        }}
                        bodyStyle={{
                            maxHeight: 100,
                            padding: 16,
                        }}
                        onClick={handleViewScheduling}
                        colSpan={xs ? 100 : '200px'}
                    >
                        <Row justify={'center'} align={'middle'}>
                            <Col>
                                <MdEventAvailable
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
                                    onClick={handleViewScheduling}
                                >
                                    Dispatching
                                </Button>
                            </Col>
                        </Row>
                    </ProCard>
                </Col>
                <Col xs={12} md={6} lg={4}>
                    <ProCard
                        hoverable
                        style={{
                            maxHeight: 100,
                            cursor: 'pointer',
                        }}
                        bodyStyle={{
                            maxHeight: 100,
                            padding: 16,
                        }}
                        onClick={handleViewScheduling}
                        colSpan={xs ? 100 : '200px'}
                    >
                        <Statistic
                            title="Total Cash Received"
                            value={0}
                        />
                    </ProCard>
                </Col>

                {/* <ProCard.Divider type={'vertical'} /> */}

                {/* <ProCard
                    hoverable
                    style={{
                        maxHeight: 100,
                        cursor: 'pointer',
                    }}
                    bodyStyle={{
                        maxHeight: 100,
                        padding: 16,
                    }}
                    onClick={handleNewDriver}
                    colSpan={xs ? 100 : '200px'}
                >
                    <Row justify={'center'} align={'middle'}>
                        <Col>
                            <MdPerson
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
                                onClick={handleNewDriver}
                            >
                                New Personnel
                            </Button>
                        </Col>
                    </Row>
                </ProCard> */}
            </Row>
            <Divider />
            <Layout>
                <Layout.Sider style={siderStyle} title="Vehicles">
                    <Segmented
                        value={vehicleTypes}
                        onChange={handleSelectVehicleType}
                        options={[
                            {
                                className:
                                    vehicleTypes === 'Occupied'
                                        ? 'ant-segmented-item ant-segmented-item-selected badge-show-bold'
                                        : 'ant-segmented-item badge-show',
                                value: 'Occupied',
                                label: (
                                    <Badge
                                        count={vehicleCounts['occupied']}
                                        offset={[0, -8]}
                                    >
                                        Occupied
                                    </Badge>
                                ),
                            },
                            {
                                className:
                                    vehicleTypes === 'Available'
                                        ? 'ant-segmented-item ant-segmented-item-selected badge-show-bold'
                                        : 'ant-segmented-item badge-show',
                                label: (
                                    <Badge
                                        count={vehicleCounts['available']}
                                        offset={[0, -8]}
                                    >
                                        Available
                                    </Badge>
                                ),
                                value: 'Available',
                            },
                        ]}
                    />
                    <Menu selectedKeys={[selectedVehicleId]}>
                        {filterVehicles.map((vehicle) => (
                            <Menu.Item
                                title={vehicle.title}
                                onClick={() => handleSelectVehicle(vehicle)}
                                key={vehicle.id}
                                style={{
                                    height: 80,
                                    paddingBottom: '8px',
                                    borderBottom: '1px solid #f3f3f3',
                                }}
                            >
                                <p style={{ margin: 0, fontSize: 16 }}>
                                    {vehicle.title}
                                </p>
                                <Typography.Text type="secondary">
                                    {vehicle.plate}
                                </Typography.Text>{' '}
                                {' | '}
                                <Typography.Text type="secondary">
                                    {vehicle.routeName}
                                </Typography.Text>
                            </Menu.Item>
                        ))}
                    </Menu>
                </Layout.Sider>
                <Layout>
                    <Layout.Content style={contentStyle}>
                        <Tabs
                            activeKey={currentTab}
                            size="large"
                            onChange={handleTabChange}
                            items={[
                                // 'Active shift',
                                'Shift Assignment',
                                'Recent shifts',
                                // 'Maintenance log',
                                'Vehicle settings',
                            ].map((tabName) => {
                                // const id = String(i + 1);

                                return {
                                    label: <span>{tabName}</span>,
                                    key: tabName,
                                }
                            })}
                        />
                        {currentTab === 'Active shift' && <ActiveTrip />}
                        {currentTab === 'Shift Assignment' && (
                            <TripSchedules status="waiting" />
                        )}
                        {currentTab === 'Recent shifts' && (
                            <TripSchedules status="done" />
                        )}
                        {currentTab === 'Vehicle settings' && (
                            <VehicleContainer />
                        )}
                    </Layout.Content>
                </Layout>
            </Layout>
        </div>
    )
}

export default VehiclesDriversContainer
