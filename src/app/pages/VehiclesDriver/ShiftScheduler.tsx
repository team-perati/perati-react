import React, { useEffect, useRef, useState } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin, { Draggable } from '@fullcalendar/interaction'
import moment from 'moment'
import { Button, Col, Row, Typography, message } from 'antd'
import { useAppSelector } from '../../../app/store'
import { shallowEqual } from 'react-redux'
import { randomId } from '../utils'
import {
    PERSONNEL_ATTENDANCE_REPOSITORY,
    VEHICLE_REPOSITORY,
} from '../../../data/repositories/constants'
import {
    addDoc,
    arrayUnion,
    collection,
    doc,
    updateDoc,
} from 'firebase/firestore'
import { db } from '../../../app/boot'
import { Attendance, Reservation } from '@/domain/entities/Attendance'

// interface ShiftSchedulerProps {
//     vehicle: Vehicle
// }

function ShiftScheduler() {
    const {
        // // categories,
        email,
        // styles,
        activeTeam,
        vehicle,
        drivers,
        assistants,
        currentVehicleId,
    } = useAppSelector(
        (state) => ({
            showNewExpense: state.systemConfig.showNewExpense,
            // categories: state.systemConfig.tripCategories,
            email: state.auth.user.email,
            styles: state.styles,
            activeTeam: state.team.selectedTeamData.partnerCode,
            drivers: state.team.drivers,
            assistants: state.team.assistants,
            vehicle: state.vehicle.selectedVehicleId
                ? state.vehicle.vehicles.entities[
                      state.vehicle.selectedVehicleId
                  ]
                : undefined,
            currentVehicleId: state.vehicle.selectedVehicleId,

            // categories: state.team.selectedTeamData.tripCategories,
        }),
        shallowEqual
    )
    // load external events
    useEffect(() => {
        let draggableEl = document.getElementById('external-events')
        if (!draggableEl) return
        new Draggable(draggableEl, {
            itemSelector: '.fc-event',
            eventData: function (eventEl) {
                let id = eventEl.dataset.id
                let title = eventEl.getAttribute('title')
                let color = eventEl.getAttribute('data-color')
                let custom = eventEl.dataset.custom

                return {
                    id: id,
                    title: title,
                    color: color,
                    custom: custom,
                    create: true,
                }
            },
        })
    }, [currentVehicleId])

    const calendarRef = useRef(null)
    const addEventToCalendar = (event: any) => {
        // @ts-ignore
        const calendarApi = calendarRef.current?.getApi()

        // Create an event object
        // const event = {
        //   title: 'New Event',
        //   start: '2023-09-15', // Replace with your desired start date
        //   end: '2023-09-16',   // Replace with your desired end date
        // };

        // Add the event to the calendar
        calendarApi.addEvent(event)
    }
    //   const removeEventToCalendar = (event: string) => {
    //       // @ts-ignore
    //       const calendarApi = calendarRef.current?.getApi();

    //       // Create an event object
    //       // const event = {
    //       //   title: 'New Event',
    //       //   start: '2023-09-15', // Replace with your desired start date
    //       //   end: '2023-09-16',   // Replace with your desired end date
    //       // };

    //       // Add the event to the calendar
    //       calendarApi.remove(event);
    //     };

    const [dates, setDates] = useState<number[]>([])
    // handle event receive
    const handleEventReceive = (eventInfo: any) => {
        if (eventInfo.draggedEl.localName !== 'a') {
            eventInfo.revert()
        }
        if (!eventInfo.draggedEl.getAttribute('data-custom')) return
        const found = [...reservations, ...newReservations].find((ev: any) => {
            if (ev.custom === eventInfo.draggedEl.getAttribute('data-custom'))
                return true
            return false
        })
        if (found) return false
        const date = moment(eventInfo.event.startStr, 'YYYY-MM-DD').hours(5)
        const end = date.clone().add(8, 'hours')
        const newEvent = {
            id: randomId(8),
            title: eventInfo.draggedEl.getAttribute('title'),
            color: eventInfo.draggedEl.getAttribute('data-color'),
            start: date.format(),
            end: end.format(),
            custom:
                eventInfo.draggedEl.getAttribute('data-id') +
                `-${eventInfo.event.startStr}`,
        }
        if (!dates.includes(date.unix())) {
            setDates([...dates, date.unix()])
        }
        addEventToCalendar(newEvent)
        setNewReservations([...newReservations, newEvent])
        return true
    }

    const filterReservationsByDate = (
        reservations: any[],
        unixTimestamp: number
    ): Reservation | undefined => {
        const targetDate = moment.unix(unixTimestamp).startOf('day')
        let driverId: any
        let assistantId: any
        let driverName = ''
        let assistantName = ''
        let start = ''
        let end = ''
        const filtered = reservations.filter((reservation) => {
            const start = moment(reservation.start).startOf('day')
            const end = moment(reservation.end).startOf('day')
            return start.isSame(targetDate) || end.isSame(targetDate)
        })
        const dateFrmt = targetDate.format('-YYYY-MM-DD')

        filtered.forEach((res) => {
            if (res.color !== '#CAC601' && !driverId) {
                driverId = res.custom.replace(dateFrmt, '')
                start = res.start
                end = res.end

                driverName = res.title
            }
        })
        filtered.forEach((res) => {
            if (res.color === '#CAC601' && !assistantId) {
                assistantId = res.custom.replace(dateFrmt, '')
                assistantName = res.title
            }
        })
        if (!driverId) return undefined

        return {
            date: targetDate.format('MMM DD, YYYY'),
            driverId,
            assistantId,
            title: driverName + ' - ' + assistantName,
            assistantName,
            driverName,
            start,
            end,
        }
    }

    const [loading, setLoading] = useState(false)
    const onConfirmAssignment = async () => {
        setLoading(true)
        // @ts-ignore
        // const calendarApi = calendarRef.current?.getApi();
        const filtered: Reservation[] = []
        if (isRemovingSched) {
            await updateDoc(
                doc(db, VEHICLE_REPOSITORY, currentVehicleId as string),
                {
                    reservations: reservations,
                }
            )
            handelCancelRemoveSchedule()
        }
        dates.forEach((date) => {
            const newReturned = filterReservationsByDate(newReservations, date)
            // eslint-disable-next-line no-console
            // console.log(newReturned);
            if (newReturned) {
                filtered.push(newReturned)
            }
        })

        const rsvered = filtered.map((res) => ({
            ...res,
            draggable: false,
            editable: false,
        }))

        rsvered.forEach(async (reservation) => {
            const payload: Attendance = {
                ...reservation,
                date: reservation.date
                    ? moment(reservation.date).format('MMM DD, YYYY')
                    : '',
                timeIn: 0,
                timeOut: 0,
                vehicleId: currentVehicleId,
                creation: moment().unix(),
                modified: moment().unix(),
                partnerCode: activeTeam,
                incentives: 0,
                salary: 0,
                employeeRole: '',
                dispatchingCost: 0,
                status: 'pending',
                driverSalary: 0,
                driverIncentives: 0,
                driverOvertimeHours: 0,
                driverOvertimePay: 0,
                assistantSalary: 0,
                assistantIncentives: 0,
                assistantOvertimeHours: 0,
                assistantOvertimePay: 0,
                currentTripId: vehicle?.activeTripId || '',
                shiftStartTime: 0,
                shiftEndTime: 0,
                modifiedBy: email,
                isRemoved: false,
                unit: vehicle?.title || '',
                routeName: vehicle?.routeName || '',
                totalCashReceived: 0,
                totalExpenses: 0,
                totalGasConsumed: 0,
                totalGasCost: 0,
                totalPassengers: 0,
                totalRevenue: 0,
                totalRoundTrips: 0,
                cardRevenue: 0,
                cashCollected: 0,
                signatureUrl: '',
                assistantSss: '',
                assistantPhilhealth: '',
                assistantPagibig: '',
                driverSss: '',
                driverPhilhealth: '',
                driverPagibig: '',
                overtimePay: 0,
                overtimeHours: 0,
                paymentStatus: 'pending',
            }
            // eslint-disable-next-line no-console
            // console.log(payload)
            const ref = collection(db, PERSONNEL_ATTENDANCE_REPOSITORY)
            await addDoc(ref, payload)
            message.success(
                `Successfully created attendance for ${payload.title}`
            )
        })
        await updateDoc(
            doc(db, VEHICLE_REPOSITORY, currentVehicleId as string),
            {
                reservations: arrayUnion(...rsvered),
            }
        )

        setLoading(false)
        // eslint-disable-next-line no-console
        setNewReservations([])
        message.success('Successfully assigned shifts to bus personnels.')
        // addEventToCalendar()
    }

    const [reservations, setReservations] = useState<any[]>([])
    const [newReservations, setNewReservations] = useState<any[]>([])

    useEffect(() => {
        return () => {
            setReservations([])
            setNewReservations([])
        }
    }, [currentVehicleId])

    useEffect(() => {
        if (!vehicle?.reservations) return
        setReservations(vehicle?.reservations || [])
    }, [vehicle?.reservations])

    const [lastClickTime, setLastClickTime] = useState(0)
    const doubleClickThreshold = 300 // Adjust this threshold as needed
    const [isRemovingSched, setIsRemovingSched] = useState(false)
    const handleDateDoubleClick = (info: any) => {
        // const clickedDate = info.date;
        const currentTime = new Date().getTime()

        if (currentTime - lastClickTime < doubleClickThreshold) {
            // Handle double-click action here
            // eslint-disable-next-line no-console
            // eslint-disable-next-line no-console
            let newReserves = [...newReservations]
            let reserves = [...reservations]
            // let isReserved = false
            // if (info.event.extendedProps.draggable === false) {
            //     // eslint-disable-next-line no-console
            //     console.log(reservations, info.event.startStr);

            //     // message.error("Can't remove approved schedule.")

            //     reserves = [...reservations]
            //     isReserved = true
            // }
            if (newReservations.length) {
                message.error(
                    'Save all changes first before removing schedules.'
                )
                return
            }
            setIsRemovingSched(true)
            // return
            const newReservationIdx = newReserves.findIndex(
                (res) =>
                    res.title === info.event.title &&
                    res.start === info.event.startStr &&
                    res.end === info.event.endStr
            )
            // eslint-disable-next-line no-console
            // console.log(info.event.startStr, info.event.endStr, info.event.title, info.event.id);

            if (newReservationIdx >= 0) {
                info.event.remove()
                newReserves.splice(newReservationIdx, 1)
                setNewReservations(newReserves)
            }

            const reservationIdx = reserves.findIndex(
                (res) =>
                    res.title === info.event.title &&
                    res.start === info.event.startStr &&
                    res.end === info.event.endStr
            )
            if (reservationIdx >= 0) {
                info.event.remove()
                reserves.splice(reservationIdx, 1)
                setReservations(reserves)
            }
        } else {
            // Set the last click time for future comparisons
            setLastClickTime(currentTime)
        }
    }

    const handelCancelRemoveSchedule = () => {
        // setReservations(vehicle?.reservations || [])
        setIsRemovingSched(false)
    }

    const handelCancelRemoveNewSchedule = () => {
        setNewReservations([])
        setIsRemovingSched(false)
    }
    return (
        <div className="App" key={currentVehicleId}>
            <Typography.Title level={3} style={{ marginBottom: 0 }}>
                Available Drivers & Assistants
            </Typography.Title>
            <Typography.Paragraph>
                Drag a driver/assistant and drop into selected date to manage
                vehicle shifts.
            </Typography.Paragraph>
            <Row
                gutter={[6, 6]}
                id="external-events"
                style={{
                    display: isRemovingSched ? 'none' : 'flex',
                }}
            >
                {drivers.map((event) => (
                    <Col
                        className="fc-event mb-1 fc-daygrid-event fc-daygrid-block-event p-2"
                        key={event.id}
                        title={`${event.lastName}`}
                        data-id={event.id}
                        data-custom={event.id}
                        data-color={'#1890ff'}
                        style={{
                            // backgroundColor: event.color,
                            // borderColor: event.color,
                            minWidth: 90,
                            cursor: 'grab',
                        }}
                    >
                        <div
                            // data-color={event.}
                            // data-custom={event.custom}
                            key={event.id}
                            style={{
                                backgroundColor: '#1890ff',
                                borderColor: '#1890ff',
                                color: 'white',
                                cursor: 'grab',
                                padding: '4px 6px',
                            }}
                        >
                            <div className="fc-event-main">
                                <div>
                                    <strong>{`${event.lastName}`}</strong>
                                </div>
                            </div>
                        </div>
                    </Col>
                ))}
                {assistants.map((event, idx) => (
                    <Col
                        className="fc-event  mb-1 fc-daygrid-event fc-daygrid-block-event p-2"
                        title={`${event.lastName}`}
                        data-id={event.id}
                        data-color={'#CAC601'}
                        data-custom={event.id}
                        style={{
                            marginLeft: 0,
                            width: 90,
                            cursor: 'grab',
                        }}
                        key={event.id}
                    >
                        <div
                            style={{
                                backgroundColor: '#CAC601',
                                borderColor: '#CAC601',
                                color: 'black',
                                padding: '4px 6px',
                            }}
                        >
                            <div className="fc-event-main">
                                <div>
                                    <strong>{`${event.lastName}`}</strong>
                                </div>
                            </div>
                        </div>
                    </Col>
                ))}
            </Row>
            <div style={{ width: '100%', marginTop: 12 }}>
                <FullCalendar
                    height={500}
                    ref={calendarRef}
                    key={currentVehicleId}
                    plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                    headerToolbar={{
                        left: 'prev,next',
                        center: 'title',
                        right: 'today',
                        // right: "dayGridMonth,"
                    }}
                    customRenderingReplacesEl
                    eventClick={handleDateDoubleClick}
                    initialView="dayGridMonth"
                    editable={true}
                    selectable={true}
                    selectMirror={true}
                    // weekends={state.weekendsVisible}
                    fixedWeekCount
                    dayCount={14}
                    events={[...reservations, ...newReservations]}
                    droppable={true}
                    displayEventTime={false}
                    eventAllow={(dropLocation: any, draggedEvent: any) => {
                        // eslint-disable-next-line no-console

                        const date = moment(dropLocation.startStr, 'YYYY-MM-DD')
                        // const id = dropLocation.startStr
                        const employeeId =
                            (draggedEvent?.extendedProps?.custom || '').split(
                                '-'
                            )[0] + date.format('-YYYY-MM-DD')
                        let newEvents = [...newReservations]
                        const found = newEvents.find((ev: any, idx) => {
                            if (ev.custom === employeeId) {
                                return true
                            }
                            return false
                        })
                        if (found) return false

                        const idx = newEvents.findIndex(
                            (evt) => evt.id === draggedEvent.id
                        )
                        if (idx >= 0) {
                            const newObjs = {
                                ...newEvents[idx],
                                custom: employeeId,
                                start: date.hours(5).format(),
                                end: date.clone().add(8, 'hours').format(),
                            }
                            newEvents[idx] = newObjs
                            // if (!isReady) {
                            //     setIsReady(true)
                            // }
                            addEventToCalendar(newEvents)
                            setNewReservations(newEvents)
                            // setState({
                            //     ...state,
                            //     calendarEvents: newEvents,
                            // })
                        }
                        return true // or return false to disallow
                    }}
                    eventReceive={handleEventReceive}
                />
            </div>
            <br />
            <Row justify={'end'} gutter={[12, 12]}>
                {isRemovingSched && (
                    <Col>
                        <Button
                            size="large"
                            shape="round"
                            danger
                            onClick={handelCancelRemoveSchedule}
                            loading={loading}
                        >
                            Cancel Remove Schedule
                        </Button>
                    </Col>
                )}
                {isRemovingSched && (
                    <Col>
                        <Button
                            size="large"
                            shape="round"
                            type="primary"
                            onClick={onConfirmAssignment}
                            loading={loading}
                        >
                            Confirm Schedule Removal
                        </Button>
                    </Col>
                )}
                {newReservations.length > 0 ? (
                    <Col>
                        <Button
                            size="large"
                            shape="round"
                            danger
                            onClick={handelCancelRemoveNewSchedule}
                            loading={loading}
                        >
                            Cancel Personnel Assignment
                        </Button>
                    </Col>
                ) : null}
                {newReservations.length > 0 ? (
                    <Col>
                        <Button
                            size="large"
                            shape="round"
                            type="primary"
                            onClick={onConfirmAssignment}
                            loading={loading}
                        >
                            Confirm Assignment
                        </Button>
                    </Col>
                ) : null}
            </Row>
        </div>
    )
}

export default ShiftScheduler
