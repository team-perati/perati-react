import { UserOutlined } from "@ant-design/icons";
import { ProForm, ProFormCheckbox, ProFormDigit, ProFormText, ProFormTextArea, ProFormTimePicker, } from "@ant-design/pro-components";
import { Card, Button, Typography, Row, Col, List, Avatar, Divider, Modal, message, } from "antd";
import { doc, getDoc, updateDoc, } from "firebase/firestore";
import moment from "moment";
import { useEffect, useState } from "react";
import { DRIVERS_REPOSITORY, TRIPS_REPOSITORY, VEHICLE_REPOSITORY, } from "../../../../data/repositories/constants";
import { Driver, Vehicle } from "../../../../domain/entities/Transport";
import { db } from "../../../boot";
import TripContainer from "./Trip";

interface ActiveTripProps {
    data?: Vehicle
}
const ActiveTrip = ({ data }: ActiveTripProps) => {

    const [isAvailable, setIsAvailable] = useState(false)
    const [, setLoading] = useState(false)
    const [driverData, setDriverData] = useState<Driver | undefined>(undefined)
    const [assistantData, setAssistantData] = useState<Driver | undefined>(undefined)
    useEffect(() => {
        if (data?.activeTrip) {
            const main = async () => {
                const tripData = data.activeTrip
                if (tripData && tripData.driverId) {
                    const driverData = (await getDoc(doc(db, DRIVERS_REPOSITORY, tripData?.driverId))).data()
                    setDriverData({
                        ...driverData as Driver,
                        id: tripData.driverId
                    })
                } else {
                    setDriverData(undefined)
                }
                if (tripData && tripData.assistantId) {
                    const driverData = (await getDoc(doc(db, DRIVERS_REPOSITORY, tripData?.driverId))).data()
                    setAssistantData({
                        ...driverData as Driver,
                        id: tripData.assistantId
                    })
                } else {
                    setDriverData(undefined)
                }
                setIsAvailable(true)
            }
            main()
            // setIsAvailable(true)

        } else {
            setIsAvailable(false)
        }
    }, [data?.activeTrip])
    // const calculateActiveVehicleTripButtons = (activeTrip: Trip) => {
    //     // if(activeTrip.status === 'active')
    // }
    const endVehicleTrip = async () => {
        setEndDrawerOpen(true)
    }

    const closeEndDrawer = () => {
        setEndDrawerOpen(false)
    }

    const closeStartDrawer = () => {
        setStartDrawerOpen(false)
    }

    const [endDrawerOpen, setEndDrawerOpen] = useState(false)
    const [startDrawerOpen, setStartDrawerOpen] = useState(false)
    const containerStyle: any = {
        position: 'relative',
    };
    const [form] = ProForm.useForm()

    const onSubmitEndTrip = async (values: any) => {
        // eslint-disable-next-line no-console
        console.log(data);

        // eslint-disable-next-line no-console
        console.log(driverData, assistantData);
        await updateDoc(doc(db, VEHICLE_REPOSITORY, data?.id as string), {
            activeTripId: '',
            ...values
        })
        closeEndDrawer()
        message.success("Successfully end trip")
    }

    const handleStartActiveTrip = async () => {
        // eslint-disable-next-line no-console
        console.log(data, moment().format("ddd, MMMM DD, YYYY"));

        form.setFieldValue("date", data?.activeTrip?.date)
        setStartDrawerOpen(true)
    }

    const onSubmitStartTrip = async (datum: any) => {
        setLoading(true)
        // eslint-disable-next-line no-console
        console.log(data);

        await updateDoc(doc(db, TRIPS_REPOSITORY, data?.activeTrip?.id as string), {
            // timeI
            ...datum
        })
        setLoading(false)
        message.success("Successfully started trip.")
    }
    return isAvailable ? (
        <div style={containerStyle}>
            <Modal
                footer={false}
                title="Are you sure you want to start this trip?"
                onCancel={closeStartDrawer}
                open={startDrawerOpen}
                getContainer={false}

            >
                <ProForm
                    initialValues={{
                        driverPayoutStatus: false,
                        assistantPayoutStatus: false,
                        notes: ''
                    }}
                    form={form}
                    onFinish={onSubmitStartTrip}
                    submitter={{
                        resetButtonProps: {
                            style: {
                                display: 'none'
                            }
                        }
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
                                name={"date"}
                                label={"Clock Start Date"}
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
                                initialValue={moment()}
                                name={"timeIn"}
                                label={"Clock Start Time"}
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
                    <ProFormTextArea
                        name="notes"
                        label="Notes"
                    />

                </ProForm>
            </Modal>
            <Modal
                footer={false}
                title="Are you sure you want to end this trip?"
                onCancel={closeEndDrawer}
                open={endDrawerOpen}
                getContainer={false}

            >
                <ProForm
                    initialValues={{
                        driverPayoutStatus: false,
                        assistantPayoutStatus: false,
                    }}
                    form={form}
                    onFinish={onSubmitEndTrip}
                >
                    <Row>
                        <Col span={12}>
                            <ProFormTimePicker
                                fieldProps={{
                                    format: 'h:mm A',
                                    use12Hours: true,
                                }}
                                width={216}
                                initialValue={moment()}
                                name={data?.activeTrip?.status === 'overtime' ? "endOvertime" : "timeOut"}
                                label={data?.activeTrip?.status === 'overtime' ? "End Overtime" : "Clock-out Time"}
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
                    <ProFormCheckbox
                        name="driverPayoutStatus"
                    >
                        Check this box if the <b>Driver</b> has already been paid.
                    </ProFormCheckbox>
                    <ProFormCheckbox
                        name="assistantPayoutStatus"
                    >
                        Check this box if the <b>Assistant</b> has already been paid.
                    </ProFormCheckbox>
                </ProForm>
            </Modal>
            <Card actions={[
                <Button onClick={handleStartActiveTrip} disabled={data?.activeTrip?.status === 'active'} shape='round' size='large' key='start' style={{ color: '#52c41a', borderColor: '#52c41a' }}>
                    Start
                </Button>,
                <Button shape='round' size='large' key='overtime'>
                    Overtime
                </Button>,
                <Button disabled={data?.activeTrip?.status === 'done'} shape='round' size='large' key='end' danger onClick={endVehicleTrip} >
                    End
                </Button>,
            ]}>
                <Typography.Title level={4} type='secondary'><Typography.Text style={{ fontWeight: "bold" }}>{data?.activeTrip?.date}</Typography.Text></Typography.Title>

                <Typography.Title level={5} style={{ margin: 0 }} type='secondary'>Total round trips: {" "}<Typography.Text style={{ fontWeight: "bold" }}>5</Typography.Text></Typography.Title>
                <Row>
                    <Col span={12}>

                        <List.Item >
                            <List.Item.Meta
                                avatar={<Avatar size='large' icon={<UserOutlined />} />}
                                title={driverData?.displayName}
                                description={(
                                    <div>
                                        <Row>
                                            <Typography.Text style={{}}>Driver</Typography.Text>
                                        </Row>
                                        <Row>
                                            {driverData?.phone}
                                        </Row>
                                    </div>
                                )}
                            />
                        </List.Item>
                    </Col>
                    <Col span={12}>


                        <List.Item >
                            <List.Item.Meta
                                avatar={<Avatar size='large' icon={<UserOutlined />} />}
                                title={assistantData?.displayName}
                                description={(
                                    <div>
                                        <Row>
                                            <Typography.Text style={{}}>Assistant</Typography.Text>
                                        </Row>
                                        <Row>
                                            {assistantData?.phone}
                                        </Row>
                                    </div>
                                )}
                            />
                        </List.Item>
                    </Col>
                </Row>
                <Divider />
                <Row>
                    <Col span={6}>
                        <Button type='link' style={{ padding: 0, cursor: 'default' }}>
                            Time in
                        </Button>
                    </Col>
                    <Col span={6}>
                        <Button type='link' style={{ padding: 0, cursor: 'default' }}>
                            Time out
                        </Button>
                    </Col>
                    <Col span={6}>
                        <Button type='link' style={{ padding: 0, cursor: 'default' }}>
                            Start Overtime
                        </Button>
                    </Col>
                    <Col span={6}>
                        <Button type='link' style={{ padding: 0, cursor: 'default' }}>
                            End Overtime
                        </Button>
                    </Col>
                </Row>
                <Row>
                    <Col span={6}>{data?.activeTrip?.timeIn ? moment.unix(data?.activeTrip?.timeIn as number).format("h:mm a") : "--"}</Col>
                    {<Col span={6}>{data?.activeTrip?.timeOut ? moment(data?.activeTrip?.timeOut).format("h:mm a") : "--"}</Col>}
                    {<Col span={6}>{data?.activeTrip?.startOvertime ? moment(data?.activeTrip?.startOvertime).format("h:mm a") : "--"}</Col>}
                    {<Col span={6}>{data?.activeTrip?.endOvertime ? moment(data?.activeTrip?.endOvertime).format("h:mm a") : "--"}</Col>}
                </Row>
            </Card>
        </div >
    ) : (
        <TripContainer data={data} />
    );
}

export default ActiveTrip;