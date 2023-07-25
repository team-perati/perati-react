/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from 'react'
import { useAppDispatch, useAppSelector } from '../../store'
import { shallowEqual } from 'react-redux'
import { ProCard } from '@ant-design/pro-components'
import {
    Button,
    Card,
    Col,
    Divider,
    Grid,
    Layout,
    Menu,
    Row,
    Segmented,
    Tabs,
    Typography,
} from 'antd'
import { CarFilled, PlusOutlined } from '@ant-design/icons'
import // getSystemConfig,
'../../redux/system.slice'
import {
    collection,
    query,
    where,
    onSnapshot,
    getDoc,
    doc,
    limit,
    getDocs,
} from 'firebase/firestore'
import { db } from '../../boot'
import { MdPerson } from 'react-icons/md'
// import moment from 'moment'
import { useNavigate } from 'react-router-dom'
import { Driver, Vehicle } from '../../../domain/entities/Transport'
import ActiveTrip from './Trip/ActiveTrip'
import {
    DRIVERS_REPOSITORY,
    TRIPS_REPOSITORY,
    VEHICLE_REPOSITORY,
} from '../../../data/repositories/constants'
import { updateTeamState } from '../../redux/team/team.slice'
import TripSchedules from './Trip/TripSchedules'
import VehicleContainer from './Vehicle'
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
    const { styles, activeTeam } = useAppSelector(
        (state) => ({
            styles: state.styles,
            activeTeam: state.team.selectedTeamData.partnerCode,
        }),
        shallowEqual
    )
    const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | undefined>(
        undefined
    )

    const navigate = useNavigate()
    // const [yearlyExpenses, setYearlyExpenses] = useState<number>(0)
    const [vehicles, setVehicles] = useState<Vehicle[]>([])
    const [filterVehicles, setFilterVehicles] = useState<Vehicle[]>([])
    const [currentTab, setCurrentTab] = useState('Active Trip')
    // const dispatch = useAppDispatch()
    const handleNewVehicle = (e: any) => {
        e.preventDefault()
        e.stopPropagation()
        navigate(`new-vehicle`)
    }
    const handleNewDriver = (e: any) => {
        e.preventDefault()
        e.stopPropagation()
        navigate(`new-driver`)
    }
    const handleTabChange = (tab: string) => {
        // eslint-disable-next-line no-console
        console.log(tab)
        setCurrentTab(tab)
    }

    const handleSelectVehicle = (data: Vehicle) => {
        // eslint-disable-next-line no-console
        console.log(data)
        setSelectedVehicle(data)
    }
    const [vehicleTypes, setVehicleType] = useState('All')
    const handleSelectVehicleType = (type: any) => {
        // eslint-disable-next-line no-console
        console.log(type)
        setVehicleType(type)
    }
    const dispatch = useAppDispatch()
    useEffect(() => {
        const main = async () => {
            const ref = collection(db, DRIVERS_REPOSITORY)
            const q = await getDocs(
                query(ref, where('partnerCode', '==', activeTeam))
            )
            const data = q.docs.map((docSnap) => {
                const driverData = docSnap.data()
                return {
                    ...driverData,
                    id: docSnap.id,
                } as Driver
            })
            // eslint-disable-next-line no-console
            console.log(data, activeTeam, q.size)
            dispatch(
                updateTeamState({
                    drivers: data,
                })
            )
        }
        main()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTeam])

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
            const source = docSnap.metadata.fromCache ? 'local cache' : 'server'
            // eslint-disable-next-line no-console
            console.log('Data came from ' + source)
            const data = docSnap.docs.map(async (docSnaps) => {
                const vehicleData = docSnaps.data()
                const tripId = vehicleData.activeTripId
                // eslint-disable-next-line no-console
                console.log(vehicleData)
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
            const datum = await Promise.all(data)
            const first = datum[0]
            if (first) {
                setSelectedVehicle(first)
            }
            // eslint-disable-next-line no-console
            console.log(datum)
            setVehicles(datum)
        })

        return () => unsub()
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

    return (
        <div className="page-layout">
            {xs && <br />}
            <ProCard.Group direction={'row'}>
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
            </ProCard.Group>
            <Divider />
            <Layout>
                <Layout.Sider style={siderStyle} title="Vehicles">
                    <Segmented
                        value={vehicleTypes}
                        onChange={handleSelectVehicleType}
                        options={['All', 'Available', 'Occupied']}
                    />
                    <Menu
                        selectedKeys={
                            selectedVehicle
                                ? [selectedVehicle.id as string]
                                : undefined
                        }
                    >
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
                                'Active Trip',
                                'Reserved Schedule',
                                'Recent trips',
                                'Vehicle Settings',
                            ].map((tabName) => {
                                // const id = String(i + 1);

                                return {
                                    label: <span>{tabName}</span>,
                                    key: tabName,
                                }
                            })}
                        />
                        {selectedVehicle && currentTab === 'Active Trip' && (
                            <ActiveTrip data={selectedVehicle} />
                        )}
                        {selectedVehicle &&
                            currentTab === 'Reserved Schedule' && (
                                <TripSchedules
                                    data={selectedVehicle}
                                    status="waiting"
                                />
                            )}
                        {selectedVehicle && currentTab === 'Recent trips' && (
                            <TripSchedules
                                data={selectedVehicle}
                                status="done"
                            />
                        )}
                        {selectedVehicle &&
                            currentTab === 'Vehicle Settings' && (
                                <VehicleContainer data={selectedVehicle} />
                            )}
                    </Layout.Content>
                </Layout>
            </Layout>
        </div>
    )
}

export default VehiclesDriversContainer
