/* eslint-disable no-console */
import {
    ArrowDownOutlined,
    ArrowUpOutlined,
    EllipsisOutlined,
    UserOutlined,
} from '@ant-design/icons'
import {
    Typography,
    Row,
    Col,
    Card,
    Dropdown,
    Menu,
    Button,
    Tooltip,
    Statistic,
    Avatar,
    message,
    Modal,
} from 'antd'
import moment from 'moment'
import React, { useEffect, useState } from 'react'
import { FaMedal } from 'react-icons/fa'
import { PhoneNumberUtil, PhoneNumberFormat } from 'google-libphonenumber'
import { useNavigate } from 'react-router-dom'
import {
    VEHICLE_REPOSITORY,
    PERSONNEL_REPOSITORY,
} from '../../../data/repositories/constants'
import {
    getDoc,
    doc,
    collection,
    getDocs,
    query,
    where,
} from 'firebase/firestore'
import { db } from '../../../app/boot'
import { useAppSelector } from '../../../app/store'
import { shallowEqual } from 'react-redux'
import { checkForDuplicates, createPeerMentorPairs } from './suggestUtil'
import {
    ProForm,
    ProFormDateTimePicker,
    ProFormDigit,
    ProFormSelect,
    ProFormTextArea,
} from '@ant-design/pro-components'
import { Trip, Vehicle } from '@/domain/entities/Transport'
import { MdCarRepair, MdOutlineChangeCircle } from 'react-icons/md'
import { BiStopCircle } from 'react-icons/bi'

interface AutoSuggestProps {
    vehicles?: Vehicle[]
}
const phoneUtil = PhoneNumberUtil.getInstance()
function AutoSuggest({ vehicles }: AutoSuggestProps) {
    const { activeTeam, email, drivers, assistants } = useAppSelector(
        (state) => ({
            email: state.auth.user.email,
            activeTeam: state.auth.user.activeTeam,
            drivers: state.team.drivers,
            assistants: state.team.assistants,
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

    const [loading, setLoading] = useState(false)
    const [suggestions, setSuggestions] = useState<any>([])
    const [schedule, setSchedule] = useState<any>([])
    const [dates, setDates] = useState<any>([])
    const [selectedTrip, setSelectedTrip] = useState<
        (Trip & { title?: string; routeName?: string }) | undefined
    >(undefined)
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
    const handleStartActiveTrip = async (trip: Trip) => {
        // console.log(trip)

        setSelectedTrip(trip)
        startForm.resetFields()
        startForm.setFieldValue('date', trip.date)

        startForm.setFieldValue('notes', trip.notes)
        startForm.setFieldValue('driverId', trip.driverId)
        startForm.setFieldValue('assistantId', trip.assistantId)
        setStartDrawerOpen(true)
    }
    const endVehicleTrip = async (trip: Trip) => {
        setSelectedTrip(trip)
        endForm.resetFields()
        const driverData = trip.driver
        const assistantData = trip.assistant
        // endForm.setFieldValue('notes', data?.activeTrip?.notes)
        if (driverData && !driverData.salary) {
            message.error('Driver has no salary')
        }
        if (assistantData && !assistantData.salary) {
            message.error('Conductor has no salary')
        }
        endForm.setFieldsValue({
            notes: trip.notes,
            driverSalary: driverData?.salary,
            assistantSalary: assistantData?.salary,
        })
        setEndDrawerOpen(true)
    }

    const onSubmitStartTrip = async (trip: Trip) => {
        setLoading(true)

        // await updateDoc(doc(db, VEHICLE_REPOSITORY, trip?.id as string), {
        //     status: 'occupied',
        //     modified: moment().unix(),
        //     modifiedBy: email,
        // })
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
        message.success('Successfully started trip.')
        setStartDrawerOpen(false)
    }

    const onSubmitEndTrip = async (values: any) => {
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
        const overtimeHours = parseFloat(values?.overtimeHours || '0')
        const cash = parseFloat(values?.cashCollected || '0')
        const card = parseFloat(values?.cardRevenue || '0')
        const gasCost = parseFloat(values?.totalGasCost || '0')
        const driverSalary = parseFloat(values?.driverSalary || '0')
        const totalCashReceived = parseFloat(values?.totalCashReceived || '0')
        const assistantSalary = parseFloat(values?.assistantSalary || '0')
        const dispatchingCost = parseFloat(values?.dispatchingCost || '0')
        const driverAllowance = selectedTrip?.driver?.dailyAllowance || 0
        const assistantAllowance = selectedTrip?.assistant?.dailyAllowance || 0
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

        // eslint-disable-next-line no-unused-vars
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
            driverId: values.driverId,
            assistantId: values.assistantId,
            vehicleId: selectedTrip?.vehicleId as string,
            notes: values.notes,
            driverPayoutStatus: 'pending',
            assistantPayoutStatus: 'pending',
            hours: 0,
            shiftStartTime: strt.unix(),
            totalGasConsumed: 0,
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
            driverAllowance,
            assistantAllowance,
            shiftHistory: [],
            totalCashReceived,
            overtimeHours,
            driverIncentives: 0,
            driverOvertimeHours: 0,
            driverOvertimePay: 0,
            assistantIncentives: 0,
            assistantOvertimeHours: 0,
            assistantOvertimePay: 0,
        }
        // eslint-disable-next-line no-console
        // console.log(payload)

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
        const main = async () => {
            const ref = collection(db, 'trips')

            const endOfDay = moment().endOf('day').unix() // Today
            const startOfDay = moment()
                .subtract(7, 'days')
                .startOf('day')
                .unix() // 7 days ago
            const tomorrow = moment().add(1, 'day').unix()
            setTomorrowSched(tomorrow)
            const q = query(
                ref,
                where('shiftStartTime', '>=', startOfDay),
                where('isRemoved', '==', false),
                where('shiftStartTime', '<=', endOfDay),
                where('status', '==', 'done'),
                where('partnerCode', '==', activeTeam)
            )
            setDates([startOfDay, endOfDay])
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
                const x = moment.unix(trip.shiftStartTime).format('MMM DD')
                const y = trip.totalRevenue || 0
                // const tripId = doc.id
                if (!vehiclePerformance[trip.vehicleId]) {
                    vehiclePerformance[trip.vehicleId] = 0
                }
                vehiclePerformance[trip.vehicleId] += trip.totalRevenue

                if (!driverEarnings[trip.driverId]) {
                    driverEarnings[trip.driverId] = 0
                }
                if (!assistantEarnings[trip.assistantId]) {
                    assistantEarnings[trip.assistantId] = 0
                }
                assistantEarnings[trip.assistantId] += trip.totalRevenue
                driverEarnings[trip.driverId] += trip.totalRevenue

                const yExpense = trip.totalExpenses || 0
                // const tripId = doc.id
                objArrs.push([trip.driver.displayName, trip.totalRevenue])
                if (trip.assistant) {
                    objArrs2.push([
                        trip.assistant.displayName,
                        trip.totalRevenue,
                    ])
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
            const sortableEarningsAssistant = Object.keys(
                assistantEarnings
            ).map((assistantId, idx) => ({
                id: assistantId,
                totalEarnings: assistantEarnings[assistantId],
                type: 'assistant',
            }))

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
            const suggestions = sortedVehicles.map((vehicle, idx) => {
                const pair = updatedPairs[idx]
                // const newObjs: any = {}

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
            setSuggestions(suggestions)
        }
        main()
    }, [activeTeam])
    useEffect(() => {
        const suggest = async () => {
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
                    driverId: driversnap.id,
                    assistantId: assistantSnap.id,
                    id: snap.id,
                }
            })
            const promises = await Promise.all(mapped)
            setSchedule(
                promises.sort((a: any, b: any) => {
                    const titleA = parseInt(a.title)
                    const titleB = parseInt(b.title)
                    if (isNaN(titleA) || isNaN(titleB)) {
                        return b.creation - a.creation
                    }
                    return titleA - titleB
                })
            )
        }

        suggest()
    }, [suggestions])

    // console.log(vehicles, schedule)
    const [short, setShort] = useState(0)
    const [totalRevenue, setTotalRevenue] = useState(0)
    return (
        <div className="page-layout">
            <Modal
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
                                rules={[
                                    {
                                        required: true,
                                        message: 'This field is required',
                                    },
                                ]}
                                name={'driverId'}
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
                                placeholder={'Select Conductor'}
                                label={'Conductor'}
                                name={'assistantId'}
                                options={assistants.map((driver) => ({
                                    value: driver.id,
                                    label:
                                        driver.displayName ||
                                        driver.firstName +
                                            ' ' +
                                            driver.lastName,
                                }))}
                            />
                        </Col>
                    </Row>
                    <ProFormTextArea name="notes" label="Notes" />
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
                    }}
                >
                    <Row gutter={[12, 12]}>
                        <Col span={12}>
                            <ProFormDateTimePicker
                                fieldProps={{
                                    format: 'MMMM DD, YYYY h:mmA',
                                    use12Hours: true,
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
                        <Col span={12}>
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
                    <Row gutter={[12, 12]}>
                        <Col span={12}>
                            <ProFormDigit
                                addonBefore={<div>₱</div>}
                                name="cashCollected"
                                label="Total cash collected"
                            />
                        </Col>
                        <Col span={12}>
                            <ProFormDigit
                                addonBefore={<div>₱</div>}
                                name="cardRevenue"
                                label="Total card revenue"
                            />
                        </Col>
                    </Row>
                    <Row gutter={[12, 12]}>
                        <Col span={12}>
                            <ProFormDigit
                                addonBefore={<div>₱</div>}
                                name="totalGasCost"
                                label="Total gas cost"
                            />
                        </Col>
                        <Col span={12}>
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
                    <Row gutter={[12, 12]}>
                        <Col span={12}>
                            <ProFormDigit
                                addonBefore={<div>₱</div>}
                                name="dailyQuotaIncentives"
                                label="Daily Quota Incentives"
                                addonAfter={'each'}
                            />
                        </Col>
                        <Col span={12}>
                            <ProFormDigit
                                addonBefore={<div>₱</div>}
                                name="dispatchingCost"
                                label="Dispatching Cost"
                            />
                        </Col>
                    </Row>
                    <Row gutter={[12, 12]}>
                        <Col span={12}>
                            <ProFormDigit
                                addonBefore={<div>₱</div>}
                                name="totalCashReceived"
                                label="Total Cash Received"
                                addonAfter={'each'}
                            />
                        </Col>
                        <Col span={12}></Col>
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
                            <Col>
                                <Card
                                    bordered={false}
                                    bodyStyle={{
                                        padding: 12,
                                    }}
                                >
                                    <Statistic
                                        title={
                                            <Typography.Text>
                                                Gross Revenue
                                            </Typography.Text>
                                        }
                                        value={totalRevenue}
                                        precision={2}
                                        // valueStyle={{
                                        //     color:
                                        //         short >= 0 ? '#3f8600' : 'red',
                                        // }}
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
                            <Col>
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
            <Typography.Title style={{ textAlign: 'center' }}>
                {moment.unix(tomorrowSched).format('MMMM DD, YYYY')}
            </Typography.Title>
            <Row gutter={[24, 46]}>
                {schedule.map((sched: any) => {
                    let driverPhone = sched?.driver?.phone || ''
                    let assistantPhone = sched?.assistant?.phone
                    try {
                        const driverPhoneNumber = phoneUtil.parse(
                            sched.driver.phone,
                            'PH'
                        )
                        driverPhone = phoneUtil.format(
                            driverPhoneNumber,
                            PhoneNumberFormat.INTERNATIONAL
                        )
                        const assistantPhoneNumber = phoneUtil.parse(
                            sched.assistant.phone,
                            'PH'
                        )
                        assistantPhone = phoneUtil.format(
                            assistantPhoneNumber,
                            PhoneNumberFormat.INTERNATIONAL
                        )
                    } catch (err) {
                        if (err instanceof Error) {
                            message.error(err.message)
                        } else {
                            message.error('An unknown error occurred.')
                        }
                    }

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
                                                    Change Driver/Conductor
                                                </Menu.Item>
                                                <Menu.Item
                                                    key="under-maintenance"
                                                    icon={
                                                        <MdCarRepair
                                                            style={{
                                                                fontSize: 24,
                                                                color: '#1890ff',
                                                            }}
                                                        />
                                                    }
                                                >
                                                    Under Maintenance
                                                </Menu.Item>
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
                                                        endVehicleTrip(sched)
                                                    }
                                                >
                                                    End Shift
                                                </Menu.Item>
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
                                        <Col>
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
                                        </Col>
                                    </Row>
                                }
                            >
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
                                                                border: '2px solid #1890ff',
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
                                                    {sched.driver.rank <= 3 ? (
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
                                                    {sched.driver.firstName[0]}.{' '}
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
                                                        position: 'relative',
                                                    }}
                                                >
                                                    {sched.assistant.idUrl ? (
                                                        <Avatar
                                                            src={
                                                                sched.assistant
                                                                    .idUrl
                                                            }
                                                            style={{
                                                                width: 64,
                                                                height: 64,
                                                                backgroundColor:
                                                                    '#CAC601',
                                                                border: '2px solid #CAC601',
                                                            }}
                                                        />
                                                    ) : (
                                                        <Avatar
                                                            style={{
                                                                width: 64,
                                                                height: 64,
                                                                // backgroundColor:
                                                                border: '2px solid #CAC601',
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
                                                    . {sched.assistant.lastName}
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
                            </Card>
                        </Col>
                    )
                })}
            </Row>
        </div>
    )
}

export default AutoSuggest
