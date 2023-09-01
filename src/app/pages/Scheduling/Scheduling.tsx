import {
    Avatar,
    Button,
    Card,
    Col,
    Dropdown,
    Grid,
    Menu,
    Modal,
    Row,
    Statistic,
    Tooltip,
    Typography,
    message,
} from 'antd'
import React, { useEffect, useState } from 'react'
import { useAppDispatch, useAppSelector } from '../../../app/store'
// import { VEHICLE_REPOSITORY, PERSONNEL_REPOSITORY } from '../../../data/repositories/constants'
import {
    ArrowUpOutlined,
    ArrowDownOutlined,
    EllipsisOutlined,
    UserOutlined,
} from '@ant-design/icons'
import {
    ProForm,
    ProFormSelect,
    ProFormTextArea,
    ProFormDateTimePicker,
    ProFormDigit,
} from '@ant-design/pro-components'
import {
    collection,
    query,
    where,
    getDoc,
    doc,
    updateDoc,
    addDoc,
    onSnapshot,
    getDocs,
} from 'firebase/firestore'
import { PhoneNumberFormat } from 'google-libphonenumber'
import moment from 'moment'
import { BiStopCircle } from 'react-icons/bi'
import { FaMedal } from 'react-icons/fa'
import { PhoneNumberUtil } from 'google-libphonenumber'
import { MdOutlineChangeCircle, MdOutlinePayments } from 'react-icons/md'
import { shallowEqual } from 'react-redux'
import { useNavigate } from 'react-router-dom'
// import { createPeerMentorPairs, checkForDuplicates } from './suggestUtil'
import { Personnel, Trip, Vehicle } from '../../../domain/entities/Transport'
import { db } from '../../../app/boot'
import {
    PERSONNEL_REPOSITORY,
    TRIPS_REPOSITORY,
    VEHICLE_REPOSITORY,
} from '../../../data/repositories/constants'
import { updateTeamState } from '../../../app/redux/team/team.slice'
// import { getUserRoute } from '../../../app/routes/helpers'
// import { updateVehicleState } from '../../../app/redux/vehicle/vehicle.slice'
const phoneUtil = PhoneNumberUtil.getInstance()

function Scheduling(props: any) {
    const { activeTeam, email, drivers, assistants, styles } = useAppSelector(
        (state) => ({
            email: state.auth.user.email,
            activeTeam: state.auth.user.activeTeam,
            drivers: state.team.drivers,
            assistants: state.team.assistants,
            selectedTeamData: state.team.selectedTeamData,
            styles: state.styles,
            data: state.vehicle.selectedVehicleId
                ? state.vehicle.vehicles.entities[
                      state.vehicle.selectedVehicleId
                  ]
                : undefined,
            selectedVehicleId: state.vehicle.selectedVehicleId,
        }),
        shallowEqual
    )

    const [loading, setLoading] = useState(false)
    const [vehicle, setVehicle] = useState<Vehicle | undefined>(undefined)
    const [suggestions, setSuggestions] = useState<any>([])
    const [schedule] = useState<any>([])
    // const [dates, setDates] = useState<any>([])
    const [selectedTrip, setSelectedTrip] = useState<any | undefined>(undefined)
    const navigate = useNavigate()

    const [startForm] = ProForm.useForm()
    const [endDrawerOpen, setEndDrawerOpen] = useState(false)
    const [startDrawerOpen, setStartDrawerOpen] = useState(false)
    const [endForm] = ProForm.useForm()

    const closeEndDrawer = () => {
        setEndDrawerOpen(false)
    }

    const closeStartDrawer = () => {
        setStartDrawerOpen(false)
    }
    const handleStartActiveTrip = async (vehicle: Vehicle) => {
        // eslint-disable-next-line no-console
        console.log(vehicle)
        setSelectedTrip(vehicle)
        setVehicle(vehicle)
        // startForm.resetFields()
        // startForm.setFieldValue('date', vehicle.date)

        // startForm.setFieldValue('notes', vehicle.notes)
        // if(vehicle.currentDriverId){
        //     startForm.setFieldValue('driverId', vehicle.currentDriverId)
        //     startForm.setFieldValue('assistantId', vehicle.currentAssistantId)
        // }
        setStartDrawerOpen(true)
    }
    const endVehicleTrip = async (vehicle: Vehicle) => {
        // eslint-disable-next-line no-console
        console.log(vehicle)
        setSelectedTrip(vehicle)
        endForm.resetFields()
        // @ts-ignore
        const driverData = vehicle?.driver
        // @ts-ignore
        const assistantData = vehicle?.assistant
        // endForm.setFieldValue('notes', data?.activeTrip?.notes)
        if (driverData && !driverData.salary) {
            message.error('Driver has no salary')
        }
        if (assistantData && !assistantData.salary) {
            message.error('Conductor has no salary')
        }
        endForm.setFieldsValue({
            notes: '',
            driverSalary: driverData?.salary,
            assistantSalary: assistantData?.salary,
        })
        setEndDrawerOpen(true)
    }

    const onSubmitStartTrip = async (values: any) => {
        // eslint-disable-next-line no-console
        console.log(values)

        setLoading(true)

        await updateDoc(doc(db, VEHICLE_REPOSITORY, vehicle?.id as string), {
            ...values,
            status: 'occupied',
            modified: moment().unix(),
            modifiedBy: email,
        })
        // await updateDoc(
        //     doc(db, TRIPS_REPOSITORY, trip.id as string),
        //     {
        //         // timeI
        //         timeIn: datum.timeIn,
        //         status: 'active',
        //         modified: moment().unix(),
        //         modifiedBy: email,
        //     }
        // )
        setLoading(false)
        message.success('Successfully changed driver/assistant.')
        setStartDrawerOpen(false)
    }

    const getDriverAssistantTripExpense = () => {
        const driverSalary = parseFloat(selectedTrip?.driver?.salary || '0')
        const assistantSalary = parseFloat(
            selectedTrip?.assistant?.salary || '0'
        )
        const driverAllowance = parseFloat(
            selectedTrip?.driver?.dailyAllowance || '0'
        )
        const assistantAllowance = parseFloat(
            selectedTrip?.assistant?.dailyAllowance || '0'
        )

        return (
            driverSalary +
            assistantSalary +
            driverAllowance +
            assistantAllowance
        )
    }

    const onSubmitEndTrip = async (values: any) => {
        setLoading(true)
        // eslint-disable-next-line no-unreachable
        // await updateDoc(doc(db, VEHICLE_REPOSITORY, data?.id as string), {
        //     activeTripId: '',
        //     status: 'available',
        //     modified: moment().unix(),
        //     modifiedBy: email,
        // })

        // const fieldName =
        //     data?.activeTrip?.status === 'overtime'
        //         ? {
        //               endOvertime: values.endOvertime,
        //           }
        //         : {
        //               timeOut: values.timeOut,
        //           }
        //                   driverSalary
        // assistantSalary
        const cash = parseFloat(values?.cashCollected || '0')
        const card = parseFloat(values?.cardRevenue || '0')
        const gasCost = parseFloat(values?.totalGasCost || '0')
        const totalGasConsumed = parseFloat(values?.totalGasConsumed || '0')
        const driverSalary = parseFloat(selectedTrip?.driver?.salary || '0')
        const assistantSalary = parseFloat(
            selectedTrip?.assistant?.salary || '0'
        )
        const driverAllowance = parseFloat(
            selectedTrip?.driver?.dailyAllowance || '0'
        )
        const assistantAllowance = parseFloat(
            selectedTrip?.assistant?.dailyAllowance || '0'
        )
        const dispatchingCost = parseFloat(values?.dispatchingCost || '0')
        const dailyQuotaIncentives =
            parseFloat(values?.dailyQuotaIncentives || '0') * 2

        const totalRevenue = cash + card
        // const dt = moment(data?.activeTrip?.date)
        const strt = moment(values?.shiftStartTime, 'MMMM DD, YYYY h:mmA')
        const end = moment(values?.shiftEndTime, 'MMMM DD, YYYY h:mmA')

        const totalExpenses =
            gasCost +
            dailyQuotaIncentives +
            driverSalary +
            assistantSalary +
            dispatchingCost +
            driverAllowance +
            assistantAllowance

        const payload: Trip = {
            creation: moment().unix(),
            modified: moment().unix(),
            timeOut: '',
            startOvertime: '',
            endOvertime: '',
            totalRoundTrips: 0,
            paymentStatus: 'pending',
            status: 'done',
            amountCollected: 0,
            isRemoved: false,
            modifiedBy: email,
            partnerCode: activeTeam,
            timeIn: '',
            date: strt.format('ddd, MMMM DD, YYYY'),
            driverId: selectedTrip?.currentAssistantId as string,
            assistantId: selectedTrip?.currentAssistantId as string,
            vehicleId: selectedTrip?.id as string,
            notes: values.notes,
            driverPayoutStatus: 'pending',
            assistantPayoutStatus: 'pending',
            hours: 0,
            shiftStartTime: strt.unix(),
            totalGasConsumed,
            totalGasCost: gasCost,
            distanceTraveled: 0,
            totalPassengers: 0,
            shiftEndTime: end.unix(),
            totalExpenses,
            cashCollected: cash,
            miscellaneousExpenses: 0,
            maintenanceFee: 0,
            totalRevenue,
            cardRevenue: card,
            driverSalary,
            assistantSalary,
            dailyQuotaIncentives,
            dispatchingCost,
            assistant: selectedTrip.assistant,
            driver: selectedTrip.driver,
            driverAllowance,
            assistantAllowance,
        }
        // eslint-disable-next-line no-console
        console.log(payload)
        await addDoc(collection(db, TRIPS_REPOSITORY), payload)

        await updateDoc(
            doc(db, VEHICLE_REPOSITORY, selectedTrip?.id as string),
            {
                ...values,
                status: 'available',
                currentDriverId: '',
                currentAssistantId: '',
                modified: moment().unix(),
                modifiedBy: email,
            }
        )
        setLoading(false)
        setEndDrawerOpen(false)
        endForm.resetFields()
        // await updateDoc(
        //     doc(db, TRIPS_REPOSITORY, data?.activeTrip?.id as string),
        //     {
        //         // timeI
        //         ...values,
        //         status: 'done',
        //         cashCollected: cash,
        //         driver: driverData,
        //         dailyQuotaIncentives,
        //         assistant: assistantData,
        //         modified: moment().unix(),
        //         modifiedBy: email,
        //         shiftEndTime: end.unix(),
        //         totalRevenue: cash + card,
        //         totalExpenses,
        //         ...fieldName,
        //     }
        // )
        // closeEndDrawer()
        // endForm.resetFields()
        // message.success('Successfully end trip')
    }

    const [tomorrowSched, setTomorrowSched] = useState(0)
    useEffect(() => {
        const main = () => {
            const ref = collection(db, 'vehicles')

            // const endOfDay = moment().endOf('day').unix() // Today
            // const startOfDay = moment()
            //     .subtract(7, 'days')
            //     .startOf('day')
            //     .unix() // 7 days ago
            const tomorrow = moment().add(1, 'day').unix()
            setTomorrowSched(tomorrow)
            const q = query(
                ref,
                // where('shiftStartTime', '>=', startOfDay),
                // where('shiftStartTime', '<=', endOfDay),
                // where('status', '==', 'done'),
                where('partnerCode', '==', activeTeam)
            )
            // setDates([startOfDay, endOfDay])
            // const query = db.collection("yourCollection")
            //   .where("created_at", ">=", startOfDay)
            //   .where("created_at", "<=", endOfDay);

            // const snapshot = await getDocs(q)
            const resp = onSnapshot(q, async (snapshot) => {
                const data = snapshot.docs.map(async (docSnap) => {
                    const data = docSnap.data()

                    let trip: any = {
                        // ...data,
                    }
                    if (data.currentDriverId) {
                        const driverRef = doc(
                            db,
                            'personnel',
                            data.currentDriverId
                        )
                        const snap = await getDoc(driverRef)
                        const driverData = snap.data()

                        trip.driver = {
                            ...driverData,
                            id: snap.id,
                        }
                    }
                    if (data.currentAssistantId) {
                        const assistantRef = doc(
                            db,
                            'personnel',
                            data.currentAssistantId
                        )
                        const snap = await getDoc(assistantRef)
                        const assistantData = snap.data()

                        trip.assistant = {
                            ...assistantData,
                            id: snap.id,
                        }
                    }
                    return {
                        ...data,
                        ...trip,
                        id: docSnap.id,
                    }
                })
                const promises = await Promise.all(data)

                setSuggestions(
                    promises.sort((a: any, b: any) => {
                        const titleA = parseInt(a.title)
                        const titleB = parseInt(b.title)
                        if (isNaN(titleA) || isNaN(titleB)) {
                            return b.creation - a.creation
                        }
                        return titleA - titleB
                    })
                )
            })
            return resp
        }
        const listener = main()

        return () => listener()
    }, [activeTeam])
    // useEffect(() => {
    //     const suggest = async () => {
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
    //                 driverId: driversnap.id,
    //                 assistantId: assistantSnap.id,
    //                 id: snap.id,
    //             }
    //         })
    //         const promises = await Promise.all(mapped)
    //         setSchedule(
    //             promises.sort((a: any, b: any) => {
    //                 const titleA = parseInt(a.title)
    //                 const titleB = parseInt(b.title)
    //                 if (isNaN(titleA) || isNaN(titleB)) {
    //                     return b.creation - a.creation
    //                 }
    //                 return titleA - titleB
    //             })
    //         )
    //     }

    //     suggest()
    // }, [suggestions])

    // eslint-disable-next-line no-console
    console.log(schedule, suggestions)
    const [short, setShort] = useState(0)
    const [totalRevenue, setTotalRevenue] = useState(0)
    const [totalExpense, setTotalExpense] = useState(0)
    const dispatch = useAppDispatch()
    useEffect(() => {
        const main = async () => {
            const ref = collection(db, PERSONNEL_REPOSITORY)
            const q = await getDocs(
                query(
                    ref,
                    where('partnerCode', '==', activeTeam),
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

    const { xs } = Grid.useBreakpoint()
    return (
        <div className="page-layout">
            <Modal
                destroyOnClose
                footer={false}
                title={`${selectedTrip?.title} | ${selectedTrip?.routeName}`}
                onCancel={closeStartDrawer}
                open={startDrawerOpen}
                getContainer={false}
            >
                <ProForm
                    initialValues={{
                        // driverPayoutStatus: false,
                        // assistantPayoutStatus: false,
                        notes: '',
                        date: moment(),
                    }}
                    form={startForm}
                    onFinish={onSubmitStartTrip}
                    submitter={{
                        resetButtonProps: {
                            style: {
                                display: 'none',
                            },
                        },
                    }}
                >
                    <Row wrap={false} gutter={[24, 24]}>
                        <Col span={12}>
                            <ProFormSelect
                                style={{
                                    width: '100%',
                                }}
                                placeholder={'Select driver'}
                                label={'Driver'}
                                fieldProps={{
                                    showSearch: true,
                                }}
                                rules={[
                                    {
                                        required: true,
                                        message: 'This field is required',
                                    },
                                ]}
                                name={'currentDriverId'}
                                options={drivers.map((driver) => ({
                                    value: driver.id,
                                    label:
                                        driver.displayName ||
                                        driver.firstName +
                                            ' ' +
                                            driver.lastName,
                                }))}
                            />
                        </Col>
                        <Col span={12}>
                            <ProFormSelect
                                style={{
                                    width: '100%',
                                }}
                                fieldProps={{
                                    showSearch: true,
                                }}
                                placeholder={'Select Conductor'}
                                label={'Conductor'}
                                name={'currentAssistantId'}
                                options={assistants.map((driver) => ({
                                    value: driver.id,
                                    label:
                                        driver.displayName ||
                                        driver.firstName +
                                            ' ' +
                                            driver.lastName,
                                }))}
                                rules={[
                                    {
                                        required: true,
                                        message: 'This field is required',
                                    },
                                ]}
                            />
                        </Col>
                    </Row>
                    {/* <ProFormTextArea name="notes" label="Notes" /> */}
                </ProForm>
            </Modal>
            <Modal
                footer={false}
                title={`${selectedTrip?.title || ''}-${
                    selectedTrip?.routeName || ''
                }`}
                onCancel={closeEndDrawer}
                open={endDrawerOpen}
                getContainer={false}
                okButtonProps={{
                    loading,
                }}
                cancelButtonProps={{
                    loading,
                }}
                centered
            >
                <ProForm
                    initialValues={
                        {
                            // driverPayoutStatus: false,
                            // assistantPayoutStatus: false,
                        }
                    }
                    form={endForm}
                    onFinish={onSubmitEndTrip}
                    onValuesChange={(changed, vals) => {
                        // console.log(changed, vals)
                        if (
                            vals['cashCollected'] &&
                            vals['totalCashReceived']
                        ) {
                            setShort(
                                vals['totalCashReceived'] -
                                    vals['cashCollected']
                            )
                        }
                        if (vals['cashCollected'] && vals['cardRevenue']) {
                            setTotalRevenue(
                                vals['cashCollected'] + vals['cardRevenue']
                            )
                        }
                        if (
                            vals['totalGasCost'] !== undefined &&
                            vals['dispatchingCost'] !== undefined &&
                            vals['dailyQuotaIncentives'] !== undefined
                        ) {
                            setTotalExpense(
                                vals['totalGasCost'] +
                                    vals['dispatchingCost'] +
                                    vals['dailyQuotaIncentives'] +
                                    getDriverAssistantTripExpense()
                            )
                        }
                    }}
                >
                    {selectedTrip && selectedTrip.driver && (
                        <Row gutter={[0, 12]}>
                            <Col xs={24} md={12}>
                                <Card.Meta
                                    className="transport"
                                    avatar={
                                        <div
                                            style={{
                                                position: 'relative',
                                            }}
                                        >
                                            {selectedTrip.driver.idUrl ? (
                                                <Avatar
                                                    src={
                                                        selectedTrip.driver
                                                            .idUrl
                                                    }
                                                    style={{
                                                        width: 64,
                                                        height: 64,
                                                        backgroundColor:
                                                            '#1890ff',
                                                    }}
                                                />
                                            ) : (
                                                <Avatar
                                                    style={{
                                                        width: 64,
                                                        height: 64,
                                                        // backgroundColor:
                                                        //     '#1890ff',
                                                    }}
                                                    icon={
                                                        <UserOutlined
                                                            sizes="64px"
                                                            style={{
                                                                fontSize: 46,
                                                                marginTop: 8,
                                                            }}
                                                        />
                                                    }
                                                />
                                            )}
                                            {selectedTrip.driver.rank <= 3 ? (
                                                <div
                                                    style={{
                                                        position: 'absolute',
                                                        bottom: -32,
                                                        left: 6,
                                                        padding: 8,
                                                    }}
                                                >
                                                    <FaMedal
                                                        style={{
                                                            fontSize: 36,
                                                            padding: 2,
                                                            borderRadius: 24,
                                                            backgroundColor:
                                                                'rgba(255, 255, 255, 1)',
                                                            border: '1px solid rgba(0, 0, 0, 0.3)',
                                                            color:
                                                                selectedTrip
                                                                    .driver
                                                                    .rank === 1
                                                                    ? '#FFD700'
                                                                    : selectedTrip
                                                                          .driver
                                                                          .rank ===
                                                                      2
                                                                    ? 'silver'
                                                                    : selectedTrip
                                                                          .driver
                                                                          .rank ===
                                                                      3
                                                                    ? '#cd7f32'
                                                                    : '',
                                                        }}
                                                    />
                                                </div>
                                            ) : null}
                                        </div>
                                    }
                                    title={
                                        <Typography.Text
                                            style={{
                                                fontSize: 18,
                                                fontWeight: 'bold',
                                            }}
                                        >
                                            {selectedTrip.driver.firstName[0]}.{' '}
                                            {selectedTrip.driver.lastName}
                                        </Typography.Text>
                                    }
                                    description={
                                        <div>
                                            <Row>
                                                <Typography.Text style={{}}>
                                                    {selectedTrip.driver.phone}
                                                </Typography.Text>
                                            </Row>
                                            <Row>
                                                <Typography.Text type="secondary">
                                                    ₱
                                                    {selectedTrip.driver.salary}{' '}
                                                    / Daily
                                                </Typography.Text>
                                                <br />
                                                <Typography.Text type="secondary">
                                                    ₱
                                                    {
                                                        selectedTrip.driver
                                                            .dailyAllowance
                                                    }{' '}
                                                    Allowance
                                                </Typography.Text>
                                            </Row>
                                        </div>
                                    }
                                />
                            </Col>
                            <Col xs={24} md={12}>
                                <Card.Meta
                                    className="transport"
                                    avatar={
                                        <div
                                            style={{
                                                position: 'relative',
                                            }}
                                        >
                                            {selectedTrip.assistant.idUrl ? (
                                                <Avatar
                                                    src={
                                                        selectedTrip.assistant
                                                            .idUrl
                                                    }
                                                    style={{
                                                        width: 64,
                                                        height: 64,
                                                        backgroundColor:
                                                            '#CAC601',
                                                    }}
                                                />
                                            ) : (
                                                <Avatar
                                                    style={{
                                                        width: 64,
                                                        height: 64,
                                                        // backgroundColor:
                                                        //     '#CAC601',
                                                    }}
                                                    icon={
                                                        <UserOutlined
                                                            sizes="64px"
                                                            style={{
                                                                fontSize: 46,
                                                                marginTop: 8,
                                                            }}
                                                        />
                                                    }
                                                />
                                            )}
                                            {selectedTrip.assistant.rank <=
                                            3 ? (
                                                <div
                                                    style={{
                                                        position: 'absolute',
                                                        bottom: -32,
                                                        left: 6,
                                                        padding: 8,
                                                    }}
                                                >
                                                    <FaMedal
                                                        style={{
                                                            fontSize: 36,
                                                            padding: 2,
                                                            borderRadius: 24,
                                                            backgroundColor:
                                                                'rgba(255, 255, 255, 1)',
                                                            border: '1px solid rgba(0, 0, 0, 0.3)',

                                                            color:
                                                                selectedTrip
                                                                    .assistant
                                                                    .rank === 1
                                                                    ? '#FFD700'
                                                                    : selectedTrip
                                                                          .assistant
                                                                          .rank ===
                                                                      2
                                                                    ? 'silver'
                                                                    : selectedTrip
                                                                          .assistant
                                                                          .rank ===
                                                                      3
                                                                    ? '#cd7f32'
                                                                    : '',
                                                        }}
                                                    />
                                                </div>
                                            ) : null}
                                        </div>
                                    }
                                    title={
                                        <Typography.Text
                                            style={{
                                                fontSize: 18,
                                                fontWeight: 'bold',
                                            }}
                                        >
                                            {
                                                selectedTrip.assistant
                                                    .firstName[0]
                                            }
                                            . {selectedTrip.assistant.lastName}
                                        </Typography.Text>
                                    }
                                    description={
                                        <div>
                                            <Row>
                                                <Typography.Text style={{}}>
                                                    {
                                                        selectedTrip.assistant
                                                            .phone
                                                    }
                                                </Typography.Text>
                                            </Row>

                                            <Row>
                                                <Typography.Text type="secondary">
                                                    ₱
                                                    {
                                                        selectedTrip.assistant
                                                            .salary
                                                    }{' '}
                                                    / Daily
                                                </Typography.Text>
                                                <br />
                                                <Typography.Text type="secondary">
                                                    ₱
                                                    {
                                                        selectedTrip.driver
                                                            .dailyAllowance
                                                    }{' '}
                                                    Allowance
                                                </Typography.Text>
                                            </Row>
                                        </div>
                                    }
                                />
                            </Col>
                        </Row>
                    )}
                    <br />
                    <Row gutter={[12, 0]}>
                        <Col xs={24} md={12}>
                            <ProFormDateTimePicker
                                fieldProps={{
                                    format: 'MMMM DD, YYYY h:mmA',
                                    use12Hours: true,
                                    style: {
                                        width: '100%',
                                    },
                                }}
                                width={216}
                                name={'shiftStartTime'}
                                label={'Departed'}
                                rules={[
                                    {
                                        required: true,
                                        message: 'This field is required',
                                    },
                                ]}
                            />
                        </Col>
                        <Col xs={24} md={12}>
                            <ProFormDateTimePicker
                                fieldProps={{
                                    format: 'MMMM DD, YYYY h:mmA',
                                    use12Hours: true,
                                    style: {
                                        width: '100%',
                                    },
                                }}
                                name={'shiftEndTime'}
                                label={'Arrived'}
                                rules={[
                                    {
                                        required: true,
                                        message: 'This field is required',
                                    },
                                ]}
                            />
                        </Col>
                    </Row>
                    <Row gutter={[12, 0]}>
                        <Col xs={24} md={12}>
                            <ProFormDigit
                                addonBefore={'₱'}
                                name="cashCollected"
                                label="Total cash collected"
                            />
                        </Col>
                        <Col xs={24} md={12}>
                            <ProFormDigit
                                addonBefore={<div>₱</div>}
                                name="cardRevenue"
                                label="Total card revenue"
                            />
                        </Col>
                    </Row>
                    <Row gutter={[12, 0]}>
                        <Col xs={24} md={12}>
                            <ProFormDigit
                                addonBefore={<div>₱</div>}
                                name="totalGasCost"
                                label="Total gas cost"
                            />
                        </Col>
                        <Col xs={24} md={12}>
                            <ProFormDigit
                                addonAfter={'Liter'}
                                name="totalGasConsumed"
                                label="Gas Equivalent in Liters"
                            />
                        </Col>
                    </Row>
                    {/* <Row gutter={[12, 12]}>
                        <Col span={12}>
                            <ProFormDigit
                                addonBefore={<div>₱</div>}
                                name="driverSalary"
                                label="Driver Salary"
                            />
                        </Col>
                        <Col span={12}>
                            <ProFormDigit
                                addonBefore={<div>₱</div>}
                                name="assistantSalary"
                                label="Assistant Salary"
                            />
                        </Col>
                    </Row> */}
                    <Row gutter={[12, 0]}>
                        <Col xs={24} md={12}>
                            <ProFormDigit
                                addonBefore={<div>₱</div>}
                                name="dailyQuotaIncentives"
                                label="Daily Quota Incentives"
                                addonAfter={<b>each</b>}
                            />
                        </Col>
                        <Col xs={24} md={12}>
                            <ProFormDigit
                                addonBefore={<div>₱</div>}
                                name="dispatchingCost"
                                label="Dispatching Cost"
                            />
                        </Col>
                    </Row>
                    <Row gutter={[12, 0]}>
                        <Col xs={24} md={12}>
                            <ProFormDigit
                                addonBefore={<div>₱</div>}
                                name="totalCashReceived"
                                label="Total Cash Received"
                                // addonAfter={'each'}
                            />
                        </Col>
                        <Col xs={24} md={12}></Col>
                    </Row>

                    <ProFormTextArea
                        name="notes"
                        label="Notes"
                        formItemProps={{
                            style: {
                                marginBottom: 0,
                            },
                        }}
                    />
                    <ProForm.Item>
                        <Row>
                            <Col xs={24} md={8}>
                                <Card
                                    bordered={false}
                                    bodyStyle={{
                                        padding: 12,
                                    }}
                                >
                                    <Statistic
                                        title={
                                            <Typography.Text>
                                                Short
                                            </Typography.Text>
                                        }
                                        value={short}
                                        precision={2}
                                        valueStyle={{
                                            color:
                                                short >= 0 ? '#3f8600' : 'red',
                                        }}
                                        prefix={
                                            <span>
                                                {short > 0 ? (
                                                    <ArrowUpOutlined />
                                                ) : short === 0 ? null : (
                                                    <ArrowDownOutlined />
                                                )}
                                                ₱
                                            </span>
                                        }
                                    />
                                </Card>
                            </Col>
                            <Col xs={24} md={8}>
                                <Card
                                    bordered={false}
                                    bodyStyle={{
                                        padding: 12,
                                    }}
                                >
                                    <Statistic
                                        title={
                                            <Typography.Text>
                                                Total Revenue
                                            </Typography.Text>
                                        }
                                        value={totalRevenue}
                                        precision={2}
                                        valueStyle={{
                                            color: '#3f8600',
                                        }}
                                        prefix={'₱'}
                                    />
                                </Card>
                            </Col>
                            <Col xs={24} md={8}>
                                <Card
                                    bordered={false}
                                    bodyStyle={{
                                        padding: 12,
                                    }}
                                >
                                    <Tooltip
                                        title={
                                            selectedTrip &&
                                            selectedTrip.driver &&
                                            selectedTrip.assistant && (
                                                <table>
                                                    <tbody>
                                                        <tr>
                                                            <td>
                                                                <Typography.Text
                                                                    type="secondary"
                                                                    style={{
                                                                        color: 'white',
                                                                    }}
                                                                >
                                                                    Driver
                                                                    Salary +
                                                                    Allowance
                                                                </Typography.Text>
                                                            </td>
                                                            <td
                                                                style={{
                                                                    textAlign:
                                                                        'right',
                                                                }}
                                                            >
                                                                <Typography.Text
                                                                    style={{
                                                                        color: 'white',
                                                                        fontWeight:
                                                                            'bolder',
                                                                    }}
                                                                >
                                                                    ₱
                                                                    {selectedTrip
                                                                        .driver
                                                                        .salary +
                                                                        selectedTrip
                                                                            .driver
                                                                            .dailyAllowance ||
                                                                        '---'}
                                                                </Typography.Text>
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <td>
                                                                <Typography.Text
                                                                    type="secondary"
                                                                    style={{
                                                                        color: 'white',
                                                                    }}
                                                                >
                                                                    Conductor
                                                                    Salary +
                                                                    Allowance
                                                                </Typography.Text>
                                                            </td>
                                                            <td
                                                                style={{
                                                                    textAlign:
                                                                        'right',
                                                                }}
                                                            >
                                                                <Typography.Text
                                                                    style={{
                                                                        color: 'white',
                                                                        fontWeight:
                                                                            'bolder',
                                                                    }}
                                                                >
                                                                    ₱
                                                                    {selectedTrip
                                                                        .assistant
                                                                        .salary +
                                                                        selectedTrip
                                                                            .assistant
                                                                            .dailyAllowance ||
                                                                        '---'}
                                                                </Typography.Text>
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            {/* <td
                                                                        style={{
                                                                            textAlign:
                                                                                'right',
                                                                        }}
                                                                    >
                                                                        <Typography.Text
                                                                            style={{
                                                                                color: 'white',
                                                                                fontWeight:
                                                                                    'bolder',
                                                                            }}
                                                                        >
                                                                            ₱
                                                                            {schedule.totalGasCost ||
                                                                                '---'}
                                                                        </Typography.Text>
                                                                    </td> */}
                                                            <td>
                                                                <Typography.Text
                                                                    type="secondary"
                                                                    style={{
                                                                        color: 'white',
                                                                    }}
                                                                >
                                                                    + Gas cost
                                                                </Typography.Text>
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <td>
                                                                <Typography.Text
                                                                    type="secondary"
                                                                    style={{
                                                                        color: 'white',
                                                                    }}
                                                                >
                                                                    + Quota
                                                                    Incentives
                                                                </Typography.Text>
                                                            </td>
                                                        </tr>
                                                    </tbody>
                                                </table>
                                            )
                                        }
                                    >
                                        <Statistic
                                            title={
                                                <Typography.Text>
                                                    Total Expense
                                                </Typography.Text>
                                            }
                                            value={totalExpense}
                                            precision={2}
                                            valueStyle={{
                                                color: 'red',
                                            }}
                                            prefix={'₱'}
                                        />
                                    </Tooltip>
                                </Card>
                            </Col>
                        </Row>
                    </ProForm.Item>
                    {/* <Row gutter={[12, 12]}>
                        <Col span={12}>
                            <ProFormDigit
                                name="totalRoundTrips"
                                label="Total round trips"
                            />
                        </Col>
                        <Col span={12}></Col>
                    </Row> */}
                    {/* <ProFormCheckbox name="driverPayoutStatus">
                        Check this box if the <b>Driver</b> has already been
                        paid.
                    </ProFormCheckbox>
                    <ProFormCheckbox name="assistantPayoutStatus">
                        Check this box if the <b>Assistant</b> has already been
                        paid.
                    </ProFormCheckbox> */}
                </ProForm>
            </Modal>
            <Typography.Title
                level={xs ? 2 : 1}
                style={{ textAlign: 'center', fontWeight: '400' }}
            >
                {moment.unix(tomorrowSched).format('MMMM DD, YYYY')}
            </Typography.Title>
            <Row gutter={[24, 46]}>
                {suggestions.map((sched: any) => {
                    const driverPhoneNumber = sched?.driver?.phone
                        ? phoneUtil.parse(sched.driver.phone, 'PH')
                        : ''
                    const driverPhone = driverPhoneNumber
                        ? phoneUtil.format(
                              driverPhoneNumber,
                              PhoneNumberFormat.INTERNATIONAL
                          )
                        : ''
                    const assistantPhoneNumber = sched?.assistant?.phone
                        ? phoneUtil.parse(sched.assistant.phone, 'PH')
                        : ''
                    const assistantPhone = assistantPhoneNumber
                        ? phoneUtil.format(
                              assistantPhoneNumber,
                              PhoneNumberFormat.INTERNATIONAL
                          )
                        : ''

                    return (
                        <Col xs={24} md={12} key={sched.id}>
                            <Card
                                headStyle={{
                                    padding: '0 12px',
                                    textAlign: 'center',
                                    fontSize: 24,
                                    fontWeight: 'bold',
                                }}
                                extra={
                                    <Dropdown
                                        trigger={['click']}
                                        overlay={
                                            <Menu>
                                                <Menu.Item
                                                    key="change-driver"
                                                    icon={
                                                        <MdOutlineChangeCircle
                                                            style={{
                                                                fontSize: 24,
                                                                color: '#1890ff',
                                                            }}
                                                        />
                                                    }
                                                    onClick={() =>
                                                        handleStartActiveTrip(
                                                            sched
                                                        )
                                                    }
                                                >
                                                    {sched.status ===
                                                    'available'
                                                        ? 'Assign'
                                                        : 'Change'}{' '}
                                                    Driver/Conductor
                                                </Menu.Item>
                                                <Menu.Item
                                                    key="add-remittance"
                                                    icon={
                                                        <MdOutlinePayments
                                                            style={{
                                                                fontSize: 24,
                                                                color: '#1890ff',
                                                            }}
                                                        />
                                                    }
                                                    onClick={() => endVehicleTrip(
                                                                sched
                                                            )}
                                                >
                                                    Add Remittance
                                                </Menu.Item>
                                                {sched.status === 'occupied' ? (
                                                    <Menu.Item
                                                        key="end-shift"
                                                        icon={
                                                            <BiStopCircle
                                                                style={{
                                                                    fontSize: 24,
                                                                    color: '#1890ff',
                                                                }}
                                                            />
                                                        }
                                                        onClick={() =>
                                                            endVehicleTrip(
                                                                sched
                                                            )
                                                        }
                                                    >
                                                        End Shift
                                                    </Menu.Item>
                                                ) : null}
                                            </Menu>
                                        }
                                    >
                                        <Button
                                            style={{
                                                padding: '4px 0',
                                                marginLeft: 6,
                                                border: '1px solid #d3d3d3',
                                            }}
                                            type="link"
                                            size="large"
                                        >
                                            <EllipsisOutlined
                                                style={{ fontSize: 32 }}
                                                rotate={90}
                                            />
                                        </Button>
                                    </Dropdown>
                                }
                                bodyStyle={{
                                    padding: '24px 12px',
                                }}
                                title={
                                    <Row justify="space-between">
                                        <Col>
                                            {sched.title} - {sched.routeName}
                                        </Col>
                                        {/* <Col>
                                            <Tooltip
                                                title={
                                                    dates.length
                                                        ? `${moment
                                                              .unix(dates[0])
                                                              .format(
                                                                  'MMM DD'
                                                              )}-${moment
                                                              .unix(dates[1])
                                                              .format(
                                                                  'MMM DD, YYYY'
                                                              )}`
                                                        : null
                                                }
                                            >
                                                <Statistic
                                                    value={sched.totalEarnings}
                                                    valueStyle={{
                                                        fontSize: 16,
                                                        fontWeight: 500,
                                                    }}
                                                    // title={<Typography.Text style={{
                                                    //     fontSize: 11,
                                                    //     color: "rgba(0,0,0,.45)",
                                                    //     margin: 0
                                                    // }}>Avg. Revenue</Typography.Text>}
                                                    prefixCls="p"
                                                    precision={2}
                                                    valueRender={(node) => (
                                                        <Typography.Text type="secondary">
                                                            ₱{node}
                                                        </Typography.Text>
                                                    )}
                                                />
                                            </Tooltip>
                                        </Col> */}
                                    </Row>
                                }
                            >
                                {sched && sched.driver ? (
                                    <Row gutter={[0, 12]}>
                                        <Col xs={24} md={12}>
                                            <Card.Meta
                                                className="transport"
                                                avatar={
                                                    <div
                                                        style={{
                                                            position:
                                                                'relative',
                                                        }}
                                                    >
                                                        {sched.driver.idUrl ? (
                                                            <Avatar
                                                                src={
                                                                    sched.driver
                                                                        .idUrl
                                                                }
                                                                style={{
                                                                    width: 64,
                                                                    height: 64,
                                                                    backgroundColor:
                                                                        '#1890ff',
                                                                }}
                                                            />
                                                        ) : (
                                                            <Avatar
                                                                style={{
                                                                    width: 64,
                                                                    height: 64,
                                                                    // backgroundColor:
                                                                    //     '#1890ff',
                                                                }}
                                                                icon={
                                                                    <UserOutlined
                                                                        sizes="64px"
                                                                        style={{
                                                                            fontSize: 46,
                                                                            marginTop: 8,
                                                                        }}
                                                                    />
                                                                }
                                                            />
                                                        )}
                                                        {sched.driver.rank <=
                                                        3 ? (
                                                            <div
                                                                style={{
                                                                    position:
                                                                        'absolute',
                                                                    bottom: -32,
                                                                    left: 6,
                                                                    padding: 8,
                                                                }}
                                                            >
                                                                <FaMedal
                                                                    style={{
                                                                        fontSize: 36,
                                                                        padding: 2,
                                                                        borderRadius: 24,
                                                                        backgroundColor:
                                                                            'rgba(255, 255, 255, 1)',
                                                                        border: '1px solid rgba(0, 0, 0, 0.3)',
                                                                        color:
                                                                            sched
                                                                                .driver
                                                                                .rank ===
                                                                            1
                                                                                ? '#FFD700'
                                                                                : sched
                                                                                      .driver
                                                                                      .rank ===
                                                                                  2
                                                                                ? 'silver'
                                                                                : sched
                                                                                      .driver
                                                                                      .rank ===
                                                                                  3
                                                                                ? '#cd7f32'
                                                                                : '',
                                                                    }}
                                                                />
                                                            </div>
                                                        ) : null}
                                                    </div>
                                                }
                                                title={
                                                    <Typography.Link
                                                        style={{ fontSize: 18 }}
                                                        onClick={() =>
                                                            navigate(
                                                                `personnel/${sched.driver.id}`
                                                            )
                                                        }
                                                    >
                                                        {
                                                            sched.driver
                                                                .firstName[0]
                                                        }
                                                        .{' '}
                                                        {sched.driver.lastName}
                                                    </Typography.Link>
                                                }
                                                description={
                                                    <div>
                                                        <Row>
                                                            <Typography.Text
                                                                style={{}}
                                                            >
                                                                {driverPhone}
                                                            </Typography.Text>
                                                        </Row>
                                                        <Row>
                                                            <Typography.Text type="secondary">
                                                                Driver
                                                            </Typography.Text>
                                                        </Row>
                                                    </div>
                                                }
                                            />
                                        </Col>
                                        <Col xs={24} md={12}>
                                            <Card.Meta
                                                className="transport"
                                                avatar={
                                                    <div
                                                        style={{
                                                            position:
                                                                'relative',
                                                        }}
                                                    >
                                                        {sched.assistant
                                                            .idUrl ? (
                                                            <Avatar
                                                                src={
                                                                    sched
                                                                        .assistant
                                                                        .idUrl
                                                                }
                                                                style={{
                                                                    width: 64,
                                                                    height: 64,
                                                                    backgroundColor:
                                                                        '#CAC601',
                                                                }}
                                                            />
                                                        ) : (
                                                            <Avatar
                                                                style={{
                                                                    width: 64,
                                                                    height: 64,
                                                                    // backgroundColor:
                                                                    //     '#CAC601',
                                                                }}
                                                                icon={
                                                                    <UserOutlined
                                                                        sizes="64px"
                                                                        style={{
                                                                            fontSize: 46,
                                                                            marginTop: 8,
                                                                        }}
                                                                    />
                                                                }
                                                            />
                                                        )}
                                                        {sched.assistant.rank <=
                                                        3 ? (
                                                            <div
                                                                style={{
                                                                    position:
                                                                        'absolute',
                                                                    bottom: -32,
                                                                    left: 6,
                                                                    padding: 8,
                                                                }}
                                                            >
                                                                <FaMedal
                                                                    style={{
                                                                        fontSize: 36,
                                                                        padding: 2,
                                                                        borderRadius: 24,
                                                                        backgroundColor:
                                                                            'rgba(255, 255, 255, 1)',
                                                                        border: '1px solid rgba(0, 0, 0, 0.3)',

                                                                        color:
                                                                            sched
                                                                                .assistant
                                                                                .rank ===
                                                                            1
                                                                                ? '#FFD700'
                                                                                : sched
                                                                                      .assistant
                                                                                      .rank ===
                                                                                  2
                                                                                ? 'silver'
                                                                                : sched
                                                                                      .assistant
                                                                                      .rank ===
                                                                                  3
                                                                                ? '#cd7f32'
                                                                                : '',
                                                                    }}
                                                                />
                                                            </div>
                                                        ) : null}
                                                    </div>
                                                }
                                                title={
                                                    <Typography.Link
                                                        style={{ fontSize: 18 }}
                                                        onClick={() =>
                                                            navigate(
                                                                `personnel/${sched.assistant.id}`
                                                            )
                                                        }
                                                    >
                                                        {
                                                            sched.assistant
                                                                .firstName[0]
                                                        }
                                                        .{' '}
                                                        {
                                                            sched.assistant
                                                                .lastName
                                                        }
                                                    </Typography.Link>
                                                }
                                                description={
                                                    <div>
                                                        <Row>
                                                            <Typography.Text
                                                                style={{}}
                                                            >
                                                                {assistantPhone}
                                                            </Typography.Text>
                                                        </Row>
                                                        <Row>
                                                            <Typography.Text type="secondary">
                                                                Conductor
                                                            </Typography.Text>
                                                        </Row>
                                                    </div>
                                                }
                                            />
                                        </Col>
                                    </Row>
                                ) : (
                                    <Row>
                                        <Col span={24}>
                                            <Typography.Title
                                                level={5}
                                                style={{
                                                    textAlign: 'center',
                                                    fontWeight: 400,
                                                }}
                                            >
                                                Assign a personnel to this
                                                vehicle!
                                            </Typography.Title>

                                            <Row justify={'center'}>
                                                <Col>
                                                    <Button
                                                        size="large"
                                                        onClick={() => {
                                                            handleStartActiveTrip(
                                                                sched
                                                            )
                                                        }}
                                                        shape="round"
                                                        style={{
                                                            backgroundColor:
                                                                styles.primary,
                                                            color: 'white',
                                                        }}
                                                    >
                                                        Assign now
                                                    </Button>
                                                </Col>
                                            </Row>
                                        </Col>
                                    </Row>
                                )}
                            </Card>
                        </Col>
                    )
                })}
            </Row>
        </div>
    )
}

export default Scheduling
