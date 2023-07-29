import { UserOutlined } from '@ant-design/icons'
import {
    ProForm,
    ProFormCheckbox,
    ProFormDigit,
    ProFormText,
    ProFormTextArea,
    ProFormTimePicker,
} from '@ant-design/pro-components'
import {
    Card,
    Button,
    Typography,
    Row,
    Col,
    List,
    Avatar,
    Divider,
    Modal,
    message,
} from 'antd'
import { doc, getDoc, updateDoc } from 'firebase/firestore'
import moment from 'moment'
import { useEffect, useState } from 'react'
import {
    DRIVERS_REPOSITORY,
    TRIPS_REPOSITORY,
    VEHICLE_REPOSITORY,
} from '../../../../data/repositories/constants'
import { Personnel, Vehicle } from '../../../../domain/entities/Transport'
import { db } from '../../../boot'
import TripContainer from './Trip'
import { shallowEqual } from 'react-redux'
import { useAppSelector } from '../../../../app/store'

interface ActiveTripProps {
    data: Vehicle
}
const ActiveTrip = ({ data }: ActiveTripProps) => {
    const { email } = useAppSelector(
        (state) => ({
            email: state.auth.user.email,
        }),
        shallowEqual
    )
    const [isAvailable, setIsAvailable] = useState(false)
    const [, setLoading] = useState(false)
    const [driverData, setDriverData] = useState<Personnel | undefined>(
        undefined
    )
    const [assistantData, setAssistantData] = useState<Personnel | undefined>(
        undefined
    )
    useEffect(() => {
        if (data?.activeTrip) {
            const main = async () => {
                const tripData = data.activeTrip
                if (tripData && tripData.driverId) {
                    const driverData = (
                        await getDoc(
                            doc(db, DRIVERS_REPOSITORY, tripData?.driverId)
                        )
                    ).data()
                    setDriverData({
                        ...(driverData as Personnel),
                        id: tripData.driverId,
                    })
                } else {
                    setDriverData(undefined)
                }
                if (tripData && tripData.assistantId) {
                    const assistantData = (
                        await getDoc(
                            doc(db, DRIVERS_REPOSITORY, tripData?.assistantId)
                        )
                    ).data()
                    setAssistantData({
                        ...(assistantData as Personnel),
                        id: tripData.assistantId,
                    })
                } else {
                    setAssistantData(undefined)
                }
                setIsAvailable(true)
            }
            main()
            // setIsAvailable(true)
        } else {
            setIsAvailable(false)
        }
    }, [data?.activeTrip, data.status, data.id])
    // const calculateActiveVehicleTripButtons = (activeTrip: Trip) => {
    //     // if(activeTrip.status === 'active')
    // }
    const endVehicleTrip = async () => {
        endForm.setFieldValue('notes', data?.activeTrip?.notes)
        setEndDrawerOpen(true)
    }

    const closeEndDrawer = () => {
        setEndDrawerOpen(false)
    }

    const closeStartDrawer = () => {
        setStartDrawerOpen(false)
    }

    const closeOvertimeDrawer = () => {
        setOvertimeDrawerOpen(false)
    }

    const [endDrawerOpen, setEndDrawerOpen] = useState(false)
    const [startDrawerOpen, setStartDrawerOpen] = useState(false)
    const [overtimeDrawerOpen, setOvertimeDrawerOpen] = useState(false)
    const containerStyle: any = {
        position: 'relative',
    }
    const [startForm] = ProForm.useForm()
    const [overtimeForm] = ProForm.useForm()
    const [endForm] = ProForm.useForm()

    const onSubmitEndTrip = async (values: any) => {
        // eslint-disable-next-line no-console
        console.log(data, values)

        // eslint-disable-next-line no-console
        console.log(driverData, assistantData)
        await updateDoc(doc(db, VEHICLE_REPOSITORY, data?.id as string), {
            activeTripId: '',
            status: 'available',
            modified: moment().unix(),
            modifiedBy: email,
        })

        const fieldName =
            data?.activeTrip?.status === 'overtime'
                ? {
                      endOvertime: values.endOvertime,
                  }
                : {
                      timeOut: values.timeOut,
                  }
        await updateDoc(
            doc(db, TRIPS_REPOSITORY, data?.activeTrip?.id as string),
            {
                // timeI
                status: 'done',
                amountCollected: values.amountCollected,
                assistantPayoutStatus: values.assistantPayoutStatus,
                driverPayoutStatus: values.driverPayoutStatus,
                totalRoundTrips: values.totalRoundTrips,
                notes: values.notes,
                driver: driverData,
                totalGasConsumed: values.totalGasConsumed,
                totalGasCost: values.totalGasCost,
                assistant: assistantData,
                modified: moment().unix(),
                modifiedBy: email,
                ...fieldName,
            }
        )
        closeEndDrawer()
        endForm.resetFields()
        message.success('Successfully end trip')
    }

    const handleStartActiveTrip = async () => {
        // eslint-disable-next-line no-console
        console.log(data, moment().format('ddd, MMMM DD, YYYY'))

        startForm.setFieldValue('date', data?.activeTrip?.date)
        startForm.setFieldValue('notes', data?.activeTrip?.notes)
        setStartDrawerOpen(true)
    }

    const handleShowOvertime = async () => {
        // eslint-disable-next-line no-console
        console.log(data, moment().format('ddd, MMMM DD, YYYY'))

        // form.setFieldValue("date", data?.activeTrip?.date)
        overtimeForm.setFieldValue('notes', data?.activeTrip?.notes)
        setOvertimeDrawerOpen(true)
    }

    const onSubmitStartTrip = async (datum: any) => {
        setLoading(true)
        // eslint-disable-next-line no-console
        console.log(datum)

        await updateDoc(doc(db, VEHICLE_REPOSITORY, data?.id as string), {
            status: 'occupied',
            modified: moment().unix(),
            modifiedBy: email,
        })
        await updateDoc(
            doc(db, TRIPS_REPOSITORY, data?.activeTrip?.id as string),
            {
                // timeI
                timeIn: datum.timeIn,
                status: 'active',
                modified: moment().unix(),
                modifiedBy: email,
            }
        )
        setLoading(false)
        message.success('Successfully started trip.')
        setStartDrawerOpen(false)
    }

    const onSubmitOvertimeTrip = async (datum: any) => {
        setLoading(true)
        // eslint-disable-next-line no-console
        console.log(datum)

        await updateDoc(
            doc(db, TRIPS_REPOSITORY, data?.activeTrip?.id as string),
            {
                // timeI
                timeOut: datum.timeOut,
                startOvertime: datum.startOvertime,
                notes: datum.notes,
                status: 'overtime',
                modified: moment().unix(),
                modifiedBy: email,
            }
        )
        setLoading(false)
        message.success('Successfully started overtime.')
        setOvertimeDrawerOpen(false)
    }

    useEffect(() => {
        if (!startDrawerOpen) return
    }, [startDrawerOpen])
    return isAvailable ? (
        <div style={containerStyle}>
            <Modal
                footer={false}
                title={`Confirm start for shift: ${data.title} | ${data.plate}?`}
                onCancel={closeStartDrawer}
                open={startDrawerOpen}
                getContainer={false}
            >
                <ProForm
                    initialValues={{
                        driverPayoutStatus: false,
                        assistantPayoutStatus: false,
                        notes: '',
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
                    <Row>
                        <Col span={12}>
                            <ProFormText
                                // fieldProps={{
                                //     format: 'MMMM DD, YYYY',
                                // }}
                                disabled
                                width={216}
                                name={'date'}
                                label={'Clock Start Date'}
                                rules={[
                                    {
                                        required: true,
                                        message: 'This field is required',
                                    },
                                ]}
                            />
                        </Col>
                        <Col span={12}>
                            <ProFormTimePicker
                                fieldProps={{
                                    format: 'h:mm A',
                                    use12Hours: true,
                                }}
                                width={216}
                                name={'timeIn'}
                                label={'Clock Start Time'}
                                rules={[
                                    {
                                        required: true,
                                        message: 'This field is required',
                                    },
                                ]}
                            />
                            {/* <ProFormDigit
                                addonBefore={<div>₱</div>}
                                name="amountCollected"
                                label="Daily Remittance/Collection"
                                rules={[
                                    {
                                        required: true,
                                        message: 'This field is required',
                                    },
                                ]}
                            /> */}
                        </Col>
                    </Row>
                    <ProFormTextArea name="notes" label="Notes" />
                </ProForm>
            </Modal>
            <Modal
                footer={false}
                title={`Setup Overtime for: ${data.title} | ${data.plate}`}
                onCancel={closeOvertimeDrawer}
                open={overtimeDrawerOpen}
                getContainer={false}
            >
                <ProForm
                    form={overtimeForm}
                    onFinish={onSubmitOvertimeTrip}
                    submitter={{
                        resetButtonProps: {
                            style: {
                                display: 'none',
                            },
                        },
                    }}
                >
                    <Row>
                        <Col span={12}>
                            <ProFormTimePicker
                                fieldProps={{
                                    format: 'h:mm A',
                                    use12Hours: true,
                                }}
                                width={216}
                                name={'timeOut'}
                                label={'Time out'}
                                rules={[
                                    {
                                        required: true,
                                        message: 'This field is required',
                                    },
                                ]}
                            />
                            {/* <ProFormDigit
                                addonBefore={<div>₱</div>}
                                name="amountCollected"
                                label="Daily Remittance/Collection"
                                rules={[
                                    {
                                        required: true,
                                        message: 'This field is required',
                                    },
                                ]}
                            /> */}
                        </Col>
                        <Col span={12}>
                            <ProFormTimePicker
                                fieldProps={{
                                    format: 'h:mm A',
                                    use12Hours: true,
                                }}
                                width={216}
                                name={'startOvertime'}
                                label={'Start Overtime'}
                                rules={[
                                    {
                                        required: true,
                                        message: 'This field is required',
                                    },
                                ]}
                            />
                        </Col>
                    </Row>
                    <ProFormTextArea name="notes" label="Notes" />
                </ProForm>
            </Modal>
            <Modal
                footer={false}
                title={`Confirm end for shift: ${data.title}-${data.plate}?`}
                onCancel={closeEndDrawer}
                open={endDrawerOpen}
                getContainer={false}
            >
                <ProForm
                    initialValues={{
                        driverPayoutStatus: false,
                        assistantPayoutStatus: false,
                    }}
                    form={endForm}
                    onFinish={onSubmitEndTrip}
                >
                    <Row gutter={[12, 12]}>
                        <Col span={12}>
                            <ProFormTimePicker
                                fieldProps={{
                                    format: 'h:mm A',
                                    use12Hours: true,
                                    style: {
                                        width: '100%',
                                    },
                                }}
                                name={
                                    data?.activeTrip?.status === 'overtime'
                                        ? 'endOvertime'
                                        : 'timeOut'
                                }
                                label={
                                    data?.activeTrip?.status === 'overtime'
                                        ? 'End Overtime'
                                        : 'Clock-out Time'
                                }
                                rules={[
                                    {
                                        required: true,
                                        message: 'This field is required',
                                    },
                                ]}
                            />
                        </Col>
                        <Col span={12}>
                            <ProFormDigit
                                addonBefore={<div>₱</div>}
                                name="amountCollected"
                                label="Daily Remittance/Collection"
                                rules={[
                                    {
                                        required: true,
                                        message: 'This field is required',
                                    },
                                ]}
                            />
                        </Col>
                    </Row>

                    <ProFormTextArea name="notes" label="Notes" />

                    <Row gutter={[12, 12]}>
                        <Col span={12}>
                            <ProFormDigit
                                name="totalGasConsumed"
                                label="Total gas consumed(in liters)"
                            />
                        </Col>
                        <Col span={12}>
                            <ProFormDigit
                                name="totalGasCost"
                                label="Total gas cost"
                            />
                        </Col>
                    </Row>
                    <Row gutter={[12, 12]}>
                        <Col span={12}>
                            <ProFormDigit
                                name="totalRoundTrips"
                                label="Total round trips"
                            />
                        </Col>
                        <Col span={12}></Col>
                    </Row>
                    <ProFormCheckbox name="driverPayoutStatus">
                        Check this box if the <b>Driver</b> has already been
                        paid.
                    </ProFormCheckbox>
                    <ProFormCheckbox name="assistantPayoutStatus">
                        Check this box if the <b>Assistant</b> has already been
                        paid.
                    </ProFormCheckbox>
                </ProForm>
            </Modal>
            <Card
                actions={[
                    <Button
                        onClick={handleStartActiveTrip}
                        disabled={data?.activeTrip?.timeIn !== ''}
                        shape="round"
                        size="large"
                        key="start"
                        style={
                            data.status !== 'available' ||
                            data?.activeTrip?.status !== 'active'
                                ? {}
                                : { color: '#52c41a', borderColor: '#52c41a' }
                        }
                    >
                        Start
                    </Button>,
                    <Button
                        onClick={handleShowOvertime}
                        disabled={
                            data?.activeTrip?.status === 'overtime' ||
                            data?.activeTrip?.timeIn === ''
                        }
                        shape="round"
                        size="large"
                        key="overtime"
                    >
                        Overtime
                    </Button>,
                    <Button
                        disabled={data?.activeTrip?.timeIn === ''}
                        shape="round"
                        size="large"
                        key="end"
                        danger
                        onClick={endVehicleTrip}
                    >
                        End
                    </Button>,
                ]}
            >
                <Typography.Title level={4} type="secondary">
                    <Typography.Text style={{ fontWeight: 'bold' }}>
                        {data?.activeTrip?.date} -{' '}
                        {data?.activeTrip?.shiftStartTime
                            ? moment
                                  .unix(data.activeTrip.shiftStartTime)
                                  .format('h:mm A')
                            : ''}
                    </Typography.Text>
                </Typography.Title>
                <p style={{ margin: 0, fontSize: 18 }}>{data.title}</p>

                <Typography.Paragraph>
                    <Typography.Text>{data.plate}</Typography.Text> {' | '}
                    <Typography.Text>{data.routeName}</Typography.Text>
                </Typography.Paragraph>
                {/* <Typography.Title level={5} style={{ margin: 0 }} type='secondary'>Total round trips: {" "}<Typography.Text style={{ fontWeight: "bold" }}>{data.activeTrip?.totalRoundTrips}</Typography.Text></Typography.Title> */}
                <Divider />
                <Row>
                    <Col span={12}>
                        {driverData && (
                            <List.Item>
                                <List.Item.Meta
                                    avatar={
                                        <Avatar
                                            size="large"
                                            icon={<UserOutlined />}
                                        />
                                    }
                                    title={driverData?.displayName}
                                    description={
                                        <div>
                                            <Row>
                                                <Typography.Text style={{}}>
                                                    Driver
                                                </Typography.Text>
                                            </Row>
                                            <Row>{driverData?.phone}</Row>
                                        </div>
                                    }
                                />
                            </List.Item>
                        )}
                    </Col>
                    <Col span={12}>
                        {assistantData && (
                            <List.Item>
                                <List.Item.Meta
                                    avatar={
                                        <Avatar
                                            size="large"
                                            icon={<UserOutlined />}
                                        />
                                    }
                                    title={assistantData?.displayName}
                                    description={
                                        <div>
                                            <Row>
                                                <Typography.Text style={{}}>
                                                    Assistant
                                                </Typography.Text>
                                            </Row>
                                            <Row>{assistantData?.phone}</Row>
                                        </div>
                                    }
                                />
                            </List.Item>
                        )}
                    </Col>
                </Row>
                <br />
                <Row>
                    <Col span={6}>
                        <Button
                            type="link"
                            style={{ padding: 0, cursor: 'default' }}
                        >
                            Time in
                        </Button>
                    </Col>
                    <Col span={6}>
                        <Button
                            type="link"
                            style={{ padding: 0, cursor: 'default' }}
                        >
                            Time out
                        </Button>
                    </Col>
                    <Col span={6}>
                        <Button
                            type="link"
                            style={{ padding: 0, cursor: 'default' }}
                        >
                            Start Overtime
                        </Button>
                    </Col>
                    <Col span={6}>
                        <Button
                            type="link"
                            style={{ padding: 0, cursor: 'default' }}
                        >
                            End Overtime
                        </Button>
                    </Col>
                </Row>
                <Row>
                    <Col span={6}>
                        {data?.activeTrip?.timeIn
                            ? data?.activeTrip?.timeIn
                            : '--'}
                    </Col>
                    {
                        <Col span={6}>
                            {data?.activeTrip?.timeOut
                                ? data?.activeTrip?.timeOut
                                : '--'}
                        </Col>
                    }
                    {
                        <Col span={6}>
                            {data?.activeTrip?.startOvertime
                                ? data?.activeTrip?.startOvertime
                                : '--'}
                        </Col>
                    }
                    {
                        <Col span={6}>
                            {data?.activeTrip?.endOvertime
                                ? data?.activeTrip?.endOvertime
                                : '--'}
                        </Col>
                    }
                </Row>
            </Card>
        </div>
    ) : (
        <TripContainer data={data} />
    )
}

export default ActiveTrip
