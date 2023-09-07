import React, { useEffect, useRef, useState } from 'react'
import { useAppDispatch, useAppSelector } from '../../store'
import { shallowEqual } from 'react-redux'
import {
    ProCard,
    ProFormDateRangePicker,
    WaterMark,
    // WaterMark,
} from '@ant-design/pro-components'
import {
    Badge,
    Button,
    Col,
    Divider,
    Grid,
    Layout,
    Menu,
    Modal,
    Row,
    Segmented,
    Tabs,
    Typography,
    message,
} from 'antd'
import { CarFilled, PrinterFilled } from '@ant-design/icons'
// import // getSystemConfig,
// '../../redux/system.slice'

import html2canvas from 'html2canvas'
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
import moment from 'moment'
import { FaPrint } from 'react-icons/fa'
import jsPDF from 'jspdf'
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

interface ForPrint {
    driver: string
    assistant: string
    title: string
    route: string
}
// const footerStyle: React.CSSProperties = {
//     textAlign: 'center',
//     color: '#fff',
//     backgroundColor: '#7dbcea',
// };
function VehiclesDriversContainer() {
    const { styles, activeTeam, teamData, selectedVehicleId } = useAppSelector(
        (state) => ({
            styles: state.styles,
            activeTeam: state.team.selectedTeamData.partnerCode,
            teamData: state.team.selectedTeamData,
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
    const [showPrint, setShowPrint] = useState(false)
    // useEffect(() => {
    //     const main = async () => {

    //         const end =  moment().endOf('day').unix()
    //         const start =  moment().startOf('day').unix()
    //         const ref = collection(db, 'trips')
    //     }

    //     main()

    // }, [])
    const handlePrintCancel = () => {
        setShowPrint(false)
        // setDates([])
    }
    const handlePrintShow = () => {
        setShowPrint(true)
    }

    const [dates, setDates] = useState<any[]>([])
    function generateDatePairs(
        startDate: moment.Moment,
        endDate: moment.Moment
    ) {
        let datePairs = []
        let currentDate = moment(startDate).startOf('day')
        const endMoment = moment(endDate).endOf('day')
        const categorizedDates = []
        const doneDates: any = []
        while (
            currentDate.isBefore(endMoment) ||
            currentDate.isSame(endMoment)
        ) {
            // eslint-disable-next-line no-console

            const nextDate = moment(currentDate).add(1, 'days')
            datePairs.push({
                start: currentDate.startOf('day').unix(),
                end: currentDate.endOf('day').unix() - 1,
            })

            if (datePairs.length === 2) {
                categorizedDates.push(datePairs)
                datePairs = []
            }
            // eslint-disable-next-line no-console
            // console.log(doneDates, doneDates.includes(nextDate.format("MM-DD-YYYY")));
            // eslint-disable-next-line no-console
            // console.log(currentDate.format(),nextDate.format(), endMoment.format(), datePairs.length);

            if (currentDate.isSame(endMoment) && datePairs.length === 1) {
                // datePairs.push({
                //     start: currentDate.startOf('day').unix(),
                //     end: currentDate.endOf('day').unix() - 1,
                // });
                categorizedDates.push(datePairs)
            }
            doneDates.push(currentDate.format('MM-DD-YYYY'))
            currentDate = nextDate
        }

        return categorizedDates
    }
    const [open, setOpen] = useState(false)
    const dateRef = useRef(null)
    function findReservationsInRange(
        vehicles: Vehicle[],
        startUnix: number,
        endUnix: number
    ): ForPrint[] {
        const reservationsInRange: ForPrint[] = []
        const start = moment.unix(startUnix).format('YYYY-MM-DD')
        const end = moment.unix(endUnix).format('YYYY-MM-DD')
        // const dateObjs: any = {}
        // eslint-disable-next-line no-console
        // console.log(moment.unix(startUnix).format('YYYY-MM-DD hh:mmA'), moment.unix(endUnix).format('YYYY-MM-DD hh:mmA'));

        vehicles &&
            vehicles.forEach((vehicle) => {
                const { reservations } = vehicle
                if (!reservations) return
                const obj: {
                    [key: string]: ForPrint
                } = {}
                // const pair = []
                reservations.forEach((reservation) => {
                    // const reservationEnd = moment(reservation.end).unix();
                    // if(!dateObjs[start]) {
                    //     dateObjs[start] = {}
                    // }
                    // if(!dateObjs[start][vehicle.routeName]){
                    //     dateObjs[start][vehicle.routeName] = {}
                    // }
                    // if(!dateObjs[start][vehicle.routeName][vehicle.id as string]){
                    //     dateObjs[start][vehicle.routeName] = {}
                    // }
                    if (
                        reservation.start.includes(start) ||
                        reservation.end.includes(end)
                    ) {
                        if (!obj[vehicle.routeName]) {
                            obj[vehicle.routeName] = {
                                driver: '',
                                assistant: '',
                                title: vehicle.title,
                                route: vehicle.routeName,
                            }
                        }
                        if (reservation.color === '#1890ff') {
                            obj[vehicle.routeName]['driver'] = reservation.title
                        } else {
                            obj[vehicle.routeName]['assistant'] =
                                reservation.title
                        }
                        // dateObjs[start][vehicle.routeName].push()
                        // obj[vehicle.title].push({
                        //     vehicleName: vehicle.title,
                        //     personnel: reservation.title,
                        //     date: moment.unix(startUnix).format("MMMM DD YYYY"),
                        //     route: vehicle.routeName

                        // });
                    }
                })
                if (obj[vehicle.routeName]) {
                    obj[vehicle.routeName].route = vehicle.routeName
                    reservationsInRange.push(obj[vehicle.routeName])
                }
            })
        const newDatesObj: any = {}
        reservationsInRange.forEach((hitReserves) => {
            if (!newDatesObj[hitReserves.route]) {
                newDatesObj[hitReserves.route] = []
            }

            const { route, ...rest } = hitReserves
            newDatesObj[hitReserves.route].push({
                ...rest,
            })
        })
        // eslint-disable-next-line no-console
        // console.log(newDatesObj, start);

        return reservationsInRange
    }
    const [, setPrintingScheds] = useState([])
    const [printingSchedsV2, setPrintingSchedsV2] = useState([])
    useEffect(() => {
        const newDates = generateDatePairs(dates[0], dates[1])
        // eslint-disable-next-line no-console
        // console.log(newDates)
        const main = async () => {
            const pairs: any = []
            const newpairs: any = []
            const obj: any = {}
            newDates.forEach((date) => {
                if (!date[0]) return
                const left = date[0]
                const leftReservations = findReservationsInRange(
                    vehicles,
                    left.start,
                    left.end
                )

                const leftPayload = {
                    data: leftReservations,
                    title: moment.unix(left.start).format('dddd (MMM. DD)'),
                }
                if (!obj[leftPayload.title]) {
                    obj[leftPayload.title] = []
                }
                // obj[left.start] = leftReservations

                let leftNewObj: any = {}
                leftReservations.forEach((hitRight) => {
                    if (!leftNewObj[hitRight.route]) {
                        leftNewObj[hitRight.route] = []
                    }
                    leftNewObj[hitRight.route].push({
                        ...hitRight,
                    })
                })
                // eslint-disable-next-line no-console
                // console.log(leftNewObj)
                Object.keys(leftNewObj).forEach((routeKey) => {
                    if (!obj[leftPayload.title]) {
                        obj[leftPayload.title] = []
                    }
                    obj[leftPayload.title].push({
                        data: leftNewObj[routeKey],
                        name: routeKey,
                    })
                    // obj[left.start].push(data)
                    // return data
                })

                const right = date[1]
                if (right) {
                    const rightReservations = findReservationsInRange(
                        vehicles,
                        right.start,
                        right.end
                    )
                    const rightPayload = {
                        data: rightReservations,
                        title: moment
                            .unix(right.start)
                            .format('dddd (MMM. DD)'),
                    }

                    if (!obj[rightPayload.title]) {
                        obj[rightPayload.title] = []
                    }
                    // obj[rightPayload.title] = rightReservations

                    let rightNewObj: any = {}
                    rightReservations.forEach((hitRight) => {
                        if (!rightNewObj[hitRight.route]) {
                            rightNewObj[hitRight.route] = []
                        }
                        rightNewObj[hitRight.route].push({
                            ...hitRight,
                        })
                    })

                    // eslint-disable-next-line no-console
                    // console.log(rightNewObj)
                    Object.keys(rightNewObj).forEach((routeKey) => {
                        if (!obj[rightPayload.title]) {
                            obj[rightPayload.title] = []
                        }
                        obj[rightPayload.title].push({
                            data: rightNewObj[routeKey],
                            name: routeKey,
                        })
                        // return data
                    })
                }
                // eslint-disable-next-line no-console
                // console.log(rightNewObj)
                // eslint-disable-next-line no-console

                // eslint-disable-next-line no-console
                // console.log(obj)
                // pairs.push({ yesterday: leftPayload, tomorrow: rightPayload })
                // newpairs.push(obj)
            })

            Object.keys(obj).forEach((objKey) => {
                newpairs.push({
                    date: objKey,
                    data: obj[objKey],
                })
                // if (!obj[rightPayload.title]) {
                //     obj[rightPayload.title] = []
                // }
                // obj[rightPayload.title].push({
                //     data: rightNewObj[routeKey],
                //     name: routeKey
                // })
                // return data
            })
            // eslint-disable-next-line no-console
            // console.log(newpairs)
            // eslint-disable-next-line no-console
            // console.log(pairs)
            setPrintingScheds(pairs)
            setPrintingSchedsV2(newpairs)
        }

        main()
    }, [dates, vehicles])
    const [loading, setLoading] = useState(false)
    const handlePrint = async (width: number, height: number) => {
        if (!dates[0] || !dates[1]) {
            message.error('Dates missing. Try again')
            return
        }

        const input = document.getElementById('divToPrint')
        if (!input) return
        setLoading(true)
        const canvas = await html2canvas(input)
        const imgData = canvas.toDataURL('image/png')
        const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm' })
        pdf.addImage({
            imageData: imgData,
            x: 0,
            y: 0,
            width,
            height,
        })
        // pdf.output('dataurlnewwindow');
        pdf.save(
            `${teamData.name}-dispatch schedule for ${dates[0].format(
                'MM-DD-YYYY'
            )} to ${dates[1].format('MM-DD-YYYY')}.pdf`
        )
        setLoading(false)
    }
    // eslint-disable-next-line no-console
    // console.log(dates,printingSchedsV2)
    return (
        <div className="page-layout">
            <Modal
                open={showPrint}
                onCancel={handlePrintCancel}
                footer={false}
                bodyStyle={{
                    padding: 24,
                }}
                width={'310mm'}
                closeIcon={null}
                title={
                    <div style={{ marginTop: 24 }}>
                        <Row justify={'space-around'} align={'middle'}>
                            <Col>
                                <Row gutter={[12, 12]} align={'middle'}>
                                    <Col>Select dates to print</Col>
                                    <Col>
                                        <ProFormDateRangePicker
                                            proFieldProps={{}}
                                            formItemProps={{
                                                style: {
                                                    marginBottom: 0,
                                                },
                                            }}
                                            fieldProps={{
                                                ref: dateRef,
                                                open: open,
                                                value: dates as any,
                                                style: {
                                                    marginBottom: 0,
                                                },
                                                format: 'MMM DD, YYYY',
                                                onOpenChange: (val) =>
                                                    setOpen(val),
                                                allowClear: true,
                                                onChange: (vals, format) => {
                                                    // eslint-disable-next-line no-console
                                                    // console.log(vals, format)
                                                    if (!vals) {
                                                        setDates([])
                                                        return
                                                    }
                                                    // setReports({
                                                    //     ...reports,
                                                    //     start: vals[0]?.startOf('day').unix() || 0,
                                                    //     end: vals[1]?.endOf('day').unix() || 0,
                                                    // })
                                                    setDates(vals)
                                                    // setCurrentFilter('')
                                                    setOpen(false)
                                                    if (dateRef.current) {
                                                        // @ts-ignore
                                                        dateRef.current.blur()
                                                    }
                                                },
                                            }}
                                        />
                                    </Col>
                                </Row>
                            </Col>
                            <Col>
                                <Button
                                    onClick={() => handlePrint(297, 210)}
                                    icon={
                                        <FaPrint style={{ marginRight: 5 }} />
                                    }
                                    type="primary"
                                    size="large"
                                    shape="round"
                                    style={{ zIndex: 999 }}
                                    loading={loading}
                                >
                                    Download as PDF
                                </Button>
                            </Col>
                        </Row>
                    </div>
                }
            >
                {/* <Row
                    justify={'center'}
                    style={
                        dates[0]
                            ? {
                                  position: 'absolute',
                                  width: '100%',
                                  top: 68,
                                  zIndex: 99,
                              }
                            : undefined
                    }
                >
                    <Col>
                        
                    </Col>
                </Row> */}
                {dates[0] && dates[1] ? (
                    <>
                        <Row
                            justify={'center'}
                            style={{ overflow: xs ? 'scroll' : undefined }}
                        >
                            <Col>
                                <div
                                    id="divToPrint"
                                    style={{
                                        backgroundColor: '#fff',
                                        width: '297mm',
                                        minHeight: '210mm',
                                        overflow: 'hidden',
                                    }}
                                >
                                    <WaterMark
                                        image="/logo192.png"
                                        markStyle={{
                                            opacity: 0.05,
                                        }}
                                        content={[
                                            `${teamData.name.toUpperCase()}`,
                                            `${teamData.name.toUpperCase()} ${moment().format(
                                                'MM-DD-YYYY'
                                            )}`,
                                        ]}
                                        style={{ height: '210mm' }}
                                    >
                                        {xs ? (
                                            <Typography.Paragraph
                                                style={{
                                                    textAlign: 'center',
                                                    fontSize: 22,
                                                }}
                                            >
                                                Bus Personnel Schedule
                                            </Typography.Paragraph>
                                        ) : (
                                            <Typography.Title
                                                style={{
                                                    textAlign: 'center',
                                                }}
                                            >
                                                Bus Personnel Schedule
                                            </Typography.Title>
                                        )}
                                        {/* <Typography.Paragraph
                                        style={{
                                            textAlign: 'center',
                                            fontSize: 'larger',
                                        }}
                                    >
                                        From{' '}
                                        <Typography.Text
                                            style={{ fontWeight: 'bold' }}
                                        >
                                            {dates[0]
                                                ? dates[0].format(
                                                      'MMMM DD,'
                                                  )
                                                : null}
                                            {dates[0]
                                                ? dates[0].format(
                                                      ' YYYY'
                                                  )
                                                : null}
                                        </Typography.Text>{' '}
                                        to{' '}
                                        <Typography.Text
                                            style={{ fontWeight: 'bold', marginBottom: 0 }}
                                        >
                                            {dates[1]
                                                ? dates[1].format(
                                                      'MMMM DD, '
                                                  )
                                                : null}
                                            {dates[1]
                                                ? dates[1].format(
                                                      'YYYY'
                                                  )
                                                : null}
                                        </Typography.Text>
                                    </Typography.Paragraph>
                                    
                                    <Typography.Paragraph
                                        style={{
                                            textAlign: 'center',
                                            marginBottom: 0
                                        }}
                                    >
                                        {moment().format("h:mmA • MM/DD/YYYY")}
                                    </Typography.Paragraph> */}
                                        <Row
                                            // key={idx}
                                            style={{ marginBottom: 20 }}
                                        >
                                            {printingSchedsV2.map(
                                                (sched: {
                                                    date: string
                                                    data: {
                                                        name: string
                                                        data: ForPrint[]
                                                    }[]
                                                }) => {
                                                    return (
                                                        <Col
                                                            span={
                                                                printingSchedsV2.length ===
                                                                1
                                                                    ? 24
                                                                    : printingSchedsV2.length ===
                                                                      2
                                                                    ? 12
                                                                    : 8
                                                            }
                                                            key={sched.date}
                                                            style={{
                                                                border: '1px solid #dfdfdf',
                                                            }}
                                                        >
                                                            <Typography.Title
                                                                level={2}
                                                                style={{
                                                                    color: 'white',
                                                                    backgroundColor:
                                                                        styles.primary,
                                                                    textAlign:
                                                                        'center',
                                                                    padding:
                                                                        '6px 0',
                                                                    marginBottom: 0,
                                                                }}
                                                            >
                                                                {sched.date}
                                                            </Typography.Title>
                                                            <Row
                                                                style={
                                                                    {
                                                                        // borderTop: '1px solid #a4a4a4',
                                                                    }
                                                                }
                                                            >
                                                                {sched.data.map(
                                                                    (
                                                                        schedToms
                                                                    ) => {
                                                                        return (
                                                                            <Col
                                                                                span={
                                                                                    24
                                                                                }
                                                                            >
                                                                                <Typography.Title
                                                                                    level={
                                                                                        4
                                                                                    }
                                                                                    style={{
                                                                                        textAlign:
                                                                                            'center',
                                                                                        backgroundColor:
                                                                                            '#D85618',
                                                                                        color: 'white',
                                                                                        padding: 0,
                                                                                        marginBottom: 0,
                                                                                    }}
                                                                                >
                                                                                    {
                                                                                        schedToms.name
                                                                                    }
                                                                                </Typography.Title>

                                                                                {/* <Typography.Title level={2} style={{color: "white", backgroundColor: styles.primary, textAlign: 'center'}}>
                                                                            {sched.yesterday.route}
                                                                        </Typography.Title> */}
                                                                                <Row>
                                                                                    <Col
                                                                                        span={
                                                                                            4
                                                                                        }
                                                                                    >
                                                                                        <Typography.Paragraph
                                                                                            style={{
                                                                                                textAlign:
                                                                                                    'center',
                                                                                                marginBottom: 0,
                                                                                            }}
                                                                                        >
                                                                                            Unit
                                                                                        </Typography.Paragraph>
                                                                                    </Col>
                                                                                    <Col
                                                                                        span={
                                                                                            10
                                                                                        }
                                                                                    >
                                                                                        <Typography.Paragraph
                                                                                            style={{
                                                                                                textAlign:
                                                                                                    'center',
                                                                                                marginBottom: 0,
                                                                                            }}
                                                                                        >
                                                                                            Driver
                                                                                        </Typography.Paragraph>
                                                                                    </Col>
                                                                                    <Col
                                                                                        span={
                                                                                            10
                                                                                        }
                                                                                    >
                                                                                        <Typography.Paragraph
                                                                                            style={{
                                                                                                textAlign:
                                                                                                    'center',
                                                                                                marginBottom: 0,
                                                                                            }}
                                                                                        >
                                                                                            Assistant
                                                                                        </Typography.Paragraph>
                                                                                    </Col>
                                                                                </Row>
                                                                                {schedToms.data.map(
                                                                                    (
                                                                                        schedData
                                                                                    ) => {
                                                                                        return (
                                                                                            <Row
                                                                                                key={
                                                                                                    schedData.title
                                                                                                }
                                                                                            >
                                                                                                <Col
                                                                                                    span={
                                                                                                        4
                                                                                                    }
                                                                                                >
                                                                                                    <Typography.Paragraph
                                                                                                        style={{
                                                                                                            fontWeight:
                                                                                                                'bolder',
                                                                                                            textAlign:
                                                                                                                'center',
                                                                                                            fontSize: 20,
                                                                                                            marginBottom: 0,
                                                                                                        }}
                                                                                                    >
                                                                                                        {
                                                                                                            schedData.title
                                                                                                        }
                                                                                                    </Typography.Paragraph>
                                                                                                </Col>
                                                                                                <Col
                                                                                                    span={
                                                                                                        10
                                                                                                    }
                                                                                                >
                                                                                                    <Typography.Paragraph
                                                                                                        style={{
                                                                                                            fontWeight:
                                                                                                                'bolder',
                                                                                                            textAlign:
                                                                                                                'center',
                                                                                                            fontSize: 20,
                                                                                                            marginBottom: 0,
                                                                                                        }}
                                                                                                    >
                                                                                                        {
                                                                                                            schedData.driver
                                                                                                        }
                                                                                                    </Typography.Paragraph>
                                                                                                </Col>
                                                                                                <Col
                                                                                                    span={
                                                                                                        10
                                                                                                    }
                                                                                                >
                                                                                                    <Typography.Paragraph
                                                                                                        style={{
                                                                                                            fontWeight:
                                                                                                                'bolder',
                                                                                                            textAlign:
                                                                                                                'center',
                                                                                                            fontSize: 20,
                                                                                                            marginBottom: 0,
                                                                                                        }}
                                                                                                    >
                                                                                                        {
                                                                                                            schedData.assistant
                                                                                                        }
                                                                                                    </Typography.Paragraph>
                                                                                                </Col>
                                                                                            </Row>
                                                                                        )
                                                                                    }
                                                                                )}
                                                                            </Col>
                                                                        )
                                                                    }
                                                                )}
                                                            </Row>
                                                        </Col>
                                                    )
                                                }
                                            )}
                                        </Row>
                                        <Typography.Paragraph
                                            style={{ fontSize: 24 }}
                                        >
                                            Prepared by:
                                        </Typography.Paragraph>
                                        <Row>
                                            <Col style={{ width: 250 }}>
                                                <Typography.Paragraph
                                                    style={{
                                                        fontSize: 24,
                                                        marginBottom: 0,
                                                    }}
                                                >
                                                    ________________________
                                                </Typography.Paragraph>
                                                <Typography.Paragraph
                                                    style={{
                                                        fontSize: 18,
                                                        textAlign: 'center',
                                                    }}
                                                >
                                                    DISPATCHING OFFICER
                                                </Typography.Paragraph>
                                            </Col>
                                        </Row>
                                    </WaterMark>
                                </div>
                            </Col>
                        </Row>
                    </>
                ) : null}
            </Modal>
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
                        <Row
                            justify={'center'}
                            align={'middle'}
                            style={{ height: 34 }}
                        >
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
                        <Row
                            justify={'center'}
                            align={'middle'}
                            style={{ height: 34 }}
                        >
                            <Col>
                                <MdEventAvailable
                                    style={{
                                        fontSize: xs ? 16 : 32,
                                        color: styles.primary,
                                        marginTop: 2,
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
                        onClick={handlePrintShow}
                        colSpan={xs ? 100 : '200px'}
                    >
                        <Row
                            justify={'center'}
                            align={'middle'}
                            style={{ height: 34 }}
                        >
                            <Col>
                                <PrinterFilled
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
                                    onClick={handlePrintShow}
                                >
                                    Print Schedule
                                </Button>
                            </Col>
                        </Row>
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
                                    borderBottom: '1px solid #a4a4a4',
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
