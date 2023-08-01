import React, { useState } from 'react'
import {
    ModalForm,
    ProFormDatePicker,
    // ProFormDateTimePicker,
    // ProFormDigit,
    ProFormSelect,
    ProFormTextArea,
    ProFormTimePicker,
} from '@ant-design/pro-components'
import {
    Button,
    Card,
    Col,
    Form,
    // List,
    message,
    Row,
    Typography,
} from 'antd'
import moment, { isMoment } from 'moment'
import { shallowEqual } from 'react-redux'
import { addDoc, collection, doc, updateDoc } from 'firebase/firestore'
import {
    TRIPS_REPOSITORY,
    VEHICLE_REPOSITORY,
} from '../../../../data/repositories/constants'
import { db } from '../../../boot'
import { useAppSelector } from '../../../store'
import { Trip, Vehicle } from '../../../../domain/entities/Transport'

function TripContainer({ data }: { data?: Vehicle }) {
    const {
        // categories,
        email,
        styles,
        activeTeam,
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
    // const [tripCategories, setExpenseCategories] = useState<any>([])

    // const [tripsLabelKey, setExpensesLabelKey] = useState<any>([])
    // const [, setName] = useState('')
    const [loading, setLoading] = useState(false)
    // const dispatch = useAppDispatch()

    const [form] = Form.useForm()
    // const handleFieldChange = (field: any) => {
    //     const key = Object.keys(field)[0]
    //     if (key === 'loanSelection') {
    //         setSelectedLoan(field[key])
    //     }
    // }
    const handleCancel = () => {
        // dispatch(
        //     updateSystemState({
        //         showNewExpense: false,
        //     })
        // )
        setOpen(false)
    }

    const handleSubmit = async (datum: any, status?: Trip['status']) => {
        // setLoading(true)
        const { date, driverId, assistantId, notes, shiftStartTime, hours } =
            datum
        const dt = moment(date)
        const strt = moment(shiftStartTime, 'h:mmA')
            .month(dt.month())
            .date(dt.date())
        const payload: Trip = {
            creation: moment().unix(),
            modified: moment().unix(),
            timeOut: '',
            startOvertime: '',
            endOvertime: '',
            totalRoundTrips: 0,
            paymentStatus: 'pending',
            status: status || 'active',
            amountCollected: 0,
            isRemoved: false,
            modifiedBy: email,
            partnerCode: activeTeam,
            timeIn: '',
            date: isMoment(date)
                ? date.format('ddd, MMMM DD, YYYY')
                : moment(date).format('ddd, MMMM DD, YYYY'),
            driverId,
            assistantId: assistantId || '',
            vehicleId: data?.id as string,
            notes,
            driverPayoutStatus: 'pending',
            assistantPayoutStatus: 'pending',
            hours,
            shiftStartTime: strt.unix(),
            totalGasConsumed: 0,
            totalGasCost: 0,
            distanceTraveled: 0,
            totalPassengers: 0,
            shiftEndTime: 0,
            totalExpenses: 0,
            maintenanceFee: 0,
        }
        // eslint-disable-next-line no-console
        console.log(payload, shiftStartTime, strt.format('MM-DD-YYYY h:mmA'))
        const resp = await addDoc(collection(db, TRIPS_REPOSITORY), payload)
        if (payload.vehicleId && payload.status === 'active') {
            await updateDoc(doc(db, VEHICLE_REPOSITORY, payload.vehicleId), {
                activeTripId: resp.id,
                status: 'occupied',
                modified: moment().unix(),
                modifiedBy: email,
            })
        }
        // await dispatch(addExpense(payload))
        setLoading(false)
        form.resetFields()
        message.success('Trip successfully added')
        handleCancel()
    }

    const [open, setOpen] = useState(false)
    const handleReserve = async () => {
        await form.validateFields()
        const values = form.getFieldsValue()
        const payload = {
            ...values,
        }
        // eslint-disable-next-line no-console
        console.log(payload)
        handleSubmit(payload, 'waiting')
    }
    return (
        <div>
            <Card
            // actions={[
            //     <Skeleton.Button
            //         shape="round"
            //         size="large"
            //         key="start"
            //         style={{ color: '#52c41a', borderColor: '#52c41a' }}
            //     />,
            //     <Skeleton.Button shape="round" size="large" key="start" />,
            //     <Skeleton.Button shape="round" size="large" key="start" />,
            // ]}
            >
                {/* <Row>
                    <Col span={12}>
                        <List.Item>
                            <List.Item.Meta
                                avatar={<Skeleton.Avatar size="large" />}
                                title={<Skeleton.Input />}
                                description={
                                    <div>
                                        <Row>
                                            <Skeleton.Input size="small" />
                                        </Row>
                                    </div>
                                }
                            />
                        </List.Item>
                    </Col>
                    <Col span={12}>
                        <List.Item>
                            <List.Item.Meta
                                avatar={<Skeleton.Avatar size="large" />}
                                title={<Skeleton.Input />}
                                description={
                                    <div>
                                        <Row>
                                            <Skeleton.Input size="small" />
                                        </Row>
                                    </div>
                                }
                            />
                        </List.Item>
                    </Col>
                </Row> */}

                <Typography.Title
                    style={{ textAlign: 'center', marginBottom: 5 }}
                >
                    Assign a personnel to this vehicle!
                </Typography.Title>
                <Typography.Paragraph style={{ textAlign: 'center' }}>
                    Assigning a personnel is essential for maintaining efficient
                    transportation services.
                </Typography.Paragraph>
                <br />
                <Row justify={'center'}>
                    <Col>
                        <Button
                            size="large"
                            onClick={() => setOpen(true)}
                            shape="round"
                            style={{
                                backgroundColor: styles.primary,
                                color: 'white',
                            }}
                        >
                            Assign personnel
                        </Button>
                    </Col>
                </Row>
            </Card>

            <ModalForm<Trip>
                form={form}
                title={
                    <div>
                        <Typography.Title level={3}>
                            {data?.title} | {data?.plate}{' '}
                        </Typography.Title>
                    </div>
                }
                open={open}
                autoFocusFirstInput
                modalProps={{
                    onCancel: handleCancel,
                    okText: 'Submit and Start',
                    centered: true,
                    onOk: () => {
                        form.submit()
                    },
                }}
                onFinish={handleSubmit}
                initialValues={{
                    notes: '',
                    date: moment(),
                    shiftStartTime: moment('8:00AM', 'h:mmA'),
                }}
                width={500}
                submitter={{
                    submitButtonProps: {
                        // style: {
                        //     backgroundColor: styles.primary,
                        //     color: 'white',
                        // },
                        loading: loading,
                        onClick: () => {
                            form.submit()
                        },
                    },
                    resetButtonProps: {
                        type: 'text',
                        danger: true,
                    },
                    render(props, dom) {
                        const cancel = dom[0]
                        const submit = dom[1]
                        return [
                            cancel,
                            <Button loading={loading} onClick={handleReserve}>
                                Save as Reservation
                            </Button>,
                            submit,
                        ]
                    },
                }}

                // onValuesChange={handleFieldChange}
            >
                {/* <ProFormText
                    rules={[
                        {
                            required: true,
                            message: 'This field is required',
                        },
                    ]}
                    name="title"
                    label="Title"
                    placeholder="Please Enter"
                /> */}

                <Row wrap={false} gutter={[24, 24]}>
                    <Col span={12}>
                        <ProFormDatePicker
                            name={'date'}
                            rules={[
                                {
                                    required: true,
                                    message: 'This field is required',
                                },
                            ]}
                            label={'Date'}
                            fieldProps={{
                                format: 'MMMM DD, YYYY',
                                style: {
                                    width: '100%',
                                },
                                minuteStep: 30,
                            }}
                        />
                    </Col>
                    <Col span={12}>
                        <ProFormTimePicker
                            name={'shiftStartTime'}
                            rules={[
                                {
                                    required: true,
                                    message: 'This field is required',
                                },
                            ]}
                            label={'Start Shift'}
                            fieldProps={{
                                format: 'h:mmA',
                                style: {
                                    width: '100%',
                                },
                                minuteStep: 30,
                                use12Hours: true,
                                showSecond: false,
                            }}
                        />
                        {/* <ProFormDigit
                            name="hours"
                            label="Total shift hours"
                            rules={[
                                {
                                    required: true,
                                    message: 'This field is required',
                                },
                            ]}
                        /> */}
                    </Col>
                </Row>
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
                                    driver.firstName + ' ' + driver.lastName,
                            }))}
                        />
                    </Col>
                    <Col span={12}>
                        <ProFormSelect
                            style={{
                                width: '100%',
                            }}
                            placeholder={'Select Assistant'}
                            label={'Assistant'}
                            name={'assistantId'}
                            options={assistants.map((driver) => ({
                                value: driver.id,
                                label:
                                    driver.displayName ||
                                    driver.firstName + ' ' + driver.lastName,
                            }))}
                        />
                    </Col>
                </Row>
                <ProFormTextArea
                    name={'notes'}
                    label={'Notes'}
                    style={{
                        width: '100%',
                    }}
                />
            </ModalForm>
        </div>
    )
}

export default TripContainer
