import React, { useEffect, useState } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin, { Draggable } from '@fullcalendar/interaction'
import moment from 'moment'
import { Card, Col, Row, Typography } from 'antd'
import { useAppSelector } from '../../../app/store'
import { shallowEqual } from 'react-redux'
import { randomId } from '../utils'

ShiftScheduler.propTypes = {}

function ShiftScheduler(props: any) {
    const {
        // // categories,
        // email,
        // styles,
        // activeTeam,
        drivers,
        assistants,
    } = useAppSelector(
        (state) => ({
            showNewExpense: state.systemConfig.showNewExpense,
            // categories: state.systemConfig.tripCategories,
            email: state.auth.user.email,
            styles: state.styles,
            activeTeam: state.team.selectedTeamData.partnerCode,
            drivers: state.team.drivers,
            assistants: state.team.assistants,
            // categories: state.team.selectedTeamData.tripCategories,
        }),
        shallowEqual
    )
    // initial state
    const [state, setState] = useState<any>({
        weekendsVisible: true,
        externalEvents: [],
        calendarEvents: [],
    })

    // load external events
    useEffect(() => {
        let draggableEl = document.getElementById('external-events')
        if (!draggableEl) return
        new Draggable(draggableEl, {
            itemSelector: '.fc-event',
            eventData: function (eventEl) {
                let id = eventEl.dataset.id
                let title = eventEl.getAttribute('title')
                let color = eventEl.dataset.color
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
    })

    // add external events
    // eslint-disable-next-line no-unused-vars
    const addEvent = () => {
        let newEvent = {
            id: '3433',
            title: 'Timed event',
            color: '#333333',
            start: '2020-12-31',
            end: '2020-12-31',
            custom: 'custom stuff',
        }

        setState((state: any) => {
            return {
                ...state,
                externalEvents: state.externalEvents.concat(newEvent),
            }
        })
    }

    // handle event receive
    const handleEventReceive = (eventInfo: any) => {
        if (!eventInfo.draggedEl.getAttribute('data-custom')) return
        const found = state.calendarEvents.find((ev: any) => {
            if (ev.custom === eventInfo.draggedEl.getAttribute('data-custom'))
                return true
            return false
        })
        if (found) return
        // eslint-disable-next-line no-console
        console.log('ah', eventInfo.draggedEl.getAttribute('data-custom'))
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
        setState({
            ...state,
            calendarEvents: [...state.calendarEvents, newEvent],
        })
    }
    // eslint-disable-next-line no-console
    console.log(state)
    return (
        <div className="App">
            <Card bordered>
                <Typography.Title level={3} style={{ marginBottom: 0 }}>
                    Available Drivers & Assistants
                </Typography.Title>
                <Typography.Paragraph>
                    Drag a driver/assistant and drop into selected date to
                    manage vehicle shifts.
                </Typography.Paragraph>
                <Row gutter={[6, 6]} id="external-events">
                    {drivers.map((event) => (
                        <Col
                            className="fc-event mb-1 fc-daygrid-event fc-daygrid-block-event p-2"
                            key={event.id}
                            title={`${event.firstName[0]}. ${event.lastName}`}
                            data-id={event.id}
                            data-custom={event.id}
                            data-color={'#1890ff'}
                            style={{
                                // backgroundColor: event.color,
                                // borderColor: event.color,
                                width: 90,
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
                                        <strong>{`${event.firstName[0]}. ${event.lastName}`}</strong>
                                    </div>
                                    <span
                                        style={{ textTransform: 'capitalize' }}
                                    >
                                        {event.role}
                                    </span>
                                </div>
                            </div>
                        </Col>
                    ))}
                    {assistants.map((event, idx) => (
                        <Col
                            className="fc-event  mb-1 fc-daygrid-event fc-daygrid-block-event p-2"
                            title={`${event.firstName[0]}. ${event.lastName}`}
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
                                        <strong>{`${event.firstName[0]}. ${event.lastName}`}</strong>
                                    </div>
                                    <span
                                        style={{ textTransform: 'capitalize' }}
                                    >
                                        {event.role}
                                    </span>
                                </div>
                            </div>
                        </Col>
                    ))}
                </Row>
            </Card>
            <br />
            <div style={{ width: '100%' }}>
                <FullCalendar
                    plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                    headerToolbar={{
                        left: 'prev,next',
                        center: 'title',
                        right: "today",
                        // right: "dayGridMonth,"
                    }}
                    initialView="dayGridMonth"
                    editable={true}
                    selectable={true}
                    selectMirror={true}
                    weekends={state.weekendsVisible}
                    fixedWeekCount
                    dayCount={14}
                    events={state.calendarEvents}
                    droppable={true}
                    eventAllow={(dropLocation: any, draggedEvent: any) => {
                        const date = moment(dropLocation.startStr, 'YYYY-MM-DD')
                        // const id = dropLocation.startStr
                        const employeeId =
                            draggedEvent.extendedProps.custom.split('-')[0] +
                            date.format('-YYYY-MM-DD')
                        const newEvents = [...state.calendarEvents]
                        const found = [...newEvents].find((ev: any, idx) => {
                            if (ev.custom === employeeId) {
                                return true
                            }
                            return false
                        })
                        if (found) {
                            return false
                            // return date.isAfter('2016-01-01'); // a boolean
                        } else {
                            const idx = [...newEvents].findIndex(
                                (evt) => evt.id === draggedEvent.id
                            )
                            if (idx >= 0) {
                                newEvents[idx].custom = employeeId
                                newEvents[idx].start = date.hours(5).format()
                                newEvents[idx].end = date
                                    .clone()
                                    .add(8, 'hours')
                                    .format()
                                // eslint-disable-next-line no-console
                                console.log('eh', newEvents)
                                setState({
                                    ...state,
                                    calendarEvents: newEvents,
                                })
                            }
                            return true // or return false to disallow
                        }
                    }}
                    eventReceive={handleEventReceive}
                />
            </div>
        </div>
    )
}

export default ShiftScheduler
