import React, { useState } from 'react'
import {
    ModalForm,
    ProFormDateTimePicker,
    ProFormSelect,
    ProFormTextArea,
} from '@ant-design/pro-components'
import {
    Button,
    Card,
    Col,
    Form,
    List,
    message,
    Row,
    Skeleton,
    Typography,
} from 'antd'
import moment, { isMoment } from 'moment'
import { shallowEqual } from 'react-redux'
import { addDoc, collection, doc, updateDoc, } from 'firebase/firestore'
import { TRIPS_REPOSITORY, VEHICLE_REPOSITORY } from '../../../../data/repositories/constants'
import { db } from '../../../boot'
import { useAppSelector, } from '../../../store'
import { Trip, Vehicle } from '../../../../domain/entities/Transport'

function TripContainer({ data }: {
    data?: Vehicle
}) {
    const {
        // categories,
        email,
        styles,
        activeTeam,
        drivers
    } = useAppSelector(
        (state) => ({
            showNewExpense: state.systemConfig.showNewExpense,
            // categories: state.systemConfig.tripCategories,
            email: state.auth.user.email,
            styles: state.styles,
            activeTeam: state.team.selectedTeamData.partnerCode,
            drivers: state.team.drivers,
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

    const handleSubmit = async (datum: Trip, status?: Trip['status']) => {
        setLoading(true)
        const { driverId, assistantId, notes, date } =
            datum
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
            timeIn: status === 'waiting' ? '' : moment(date).format("h:mm A"),
            date: isMoment(date) ? date.format("ddd, MMMM DD, YYYY") : moment(date).format("ddd, MMMM DD, YYYY"),
            driverId,
            assistantId,
            vehicleId: data?.id as string,
            notes,
            driverPayoutStatus: 'pending',
            assistantPayoutStatus: 'pending',
        }
        // eslint-disable-next-line no-console
        console.log(payload);
        const resp = await addDoc(
            collection(db, TRIPS_REPOSITORY),
            payload
        )
        if (payload.vehicleId) {
            await updateDoc(doc(db, VEHICLE_REPOSITORY, payload.vehicleId), {
                activeTripId: resp.id,
                status: 'occupied'
            })
        }
        // await dispatch(addExpense(payload))
        setLoading(false)
        form.resetFields()
        message.success('Trip successfully added')
        handleCancel()
    }

    // const handleAddExpenseCategory = (data: any) => {
    //     setName(data.target.value)
    // }

    // const handleAddItem = async (e: {
    //     preventDefault: () => void
    //     stopPropagation: () => void
    // }) => {
    //     e.preventDefault()
    //     e.stopPropagation()
    //     if (!name) return
    //     if (tripCategories.includes(name)) {
    //         message.error(`${name} already exists in trip categories.`)
    //         return
    //     }

    //     await updateDoc(doc(db, TEAM_REPOSITORY, activeTeam), {
    //         tripCategories: arrayUnion(name.toLowerCase())
    //     })
    //     const tripCategoriesCopy = [...tripCategories, name.toLowerCase()]
    //     dispatch(
    //         updateSystemConfig({
    //             tripCategories: tripCategoriesCopy,
    //         })
    //     )

    //     setExpenseCategories(tripCategoriesCopy)
    //     setName('')
    // }

    // const handleDeleteCategory = (e: any, key: string) => {
    //     e.preventDefault()
    //     e.stopPropagation()
    //     const newExpenseCategories = [...tripCategories]
    //     const keyIdx = newExpenseCategories.indexOf(key)
    //     if (keyIdx >= 0) {
    //         newExpenseCategories.splice(keyIdx, 1)
    //         dispatch(
    //             updateSystemConfig({
    //                 tripCategories: newExpenseCategories,
    //             })
    //         )
    //         message.success('Successfully delete category.')
    //         setExpenseCategories(newExpenseCategories)
    //     }
    // }

    // useEffect(() => {
    //     const mapped = tripCategories.map((tripCategory: string) => ({
    //         label: tripCategory,
    //         key: tripCategory,
    //     }))
    //     setExpensesLabelKey(mapped)
    // }, [tripCategories])

    // useEffect(() => {
    //     setExpenseCategories(categories)
    // }, [categories])
    const [open, setOpen] = useState(false)
    const handleReserve = async () => {
        await form.validateFields()
        const values = form.getFieldsValue()
        const payload = {
            ...values,
        }
        // eslint-disable-next-line no-console
        console.log(payload);
        handleSubmit(payload, "waiting")
    }
    return (
        <div>
            <Card actions={[
                <Skeleton.Button shape='round' size='large' key='start' style={{ color: '#52c41a', borderColor: '#52c41a' }} />,
                <Skeleton.Button shape='round' size='large' key='start' />,
                <Skeleton.Button shape='round' size='large' key='start' />,

            ]}>
                <Row>
                    <Col span={12}>
                        <List.Item >
                            <List.Item.Meta
                                avatar={<Skeleton.Avatar size='large' />}
                                title={<Skeleton.Input />}
                                description={(
                                    <div>
                                        <Row>
                                            <Skeleton.Input size='small' />
                                        </Row>
                                    </div>
                                )}
                            />
                        </List.Item>
                    </Col>
                    <Col span={12}>
                        <List.Item >
                            <List.Item.Meta
                                avatar={<Skeleton.Avatar size='large' />}
                                title={<Skeleton.Input />}
                                description={(
                                    <div>
                                        <Row>
                                            <Skeleton.Input size='small' />
                                        </Row>
                                    </div>
                                )}
                            />
                        </List.Item>
                    </Col>
                </Row>
            </Card>
            <br />
            <Typography.Title style={{ textAlign: 'center', marginBottom: 5 }}>
                Assign a driver to this vehicle!
            </Typography.Title>
            <Typography.Paragraph style={{ textAlign: 'center' }}>
                Assigning a driver is essential for maintaining efficient transportation services.
            </Typography.Paragraph>
            <br />
            <Row justify={'center'}>
                <Col>
                    <Button size='large' onClick={() => setOpen(true)} shape='round' style={{ backgroundColor: styles.primary, color: 'white' }}>
                        Assign driver
                    </Button>
                </Col>
            </Row>
            <br />
            <ModalForm<Trip>
                form={form}
                title={
                    <div>
                        <Typography.Title level={3}>{data?.title} | {data?.plate} </Typography.Title>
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
                    }
                }}
                onFinish={handleSubmit}
                initialValues={{
                    notes: '',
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
                        }
                    },
                    resetButtonProps: {
                        type: 'text',
                        danger: true
                    },
                    render(props, dom) {
                        const cancel = dom[0]
                        const submit = dom[1]
                        return [
                            cancel,
                            <Button loading={loading} onClick={handleReserve}>
                                Save as Reservation
                            </Button>,
                            submit
                        ]
                    }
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
                        <ProFormSelect
                            style={{
                                width: "100%",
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
                                label: driver.displayName || driver.firstName + " " + driver.lastName
                            }))}

                        />
                    </Col>
                    <Col span={12}>
                        <ProFormSelect
                            style={{
                                width: "100%",
                            }}

                            placeholder={'Select Assistant'}
                            label={'Assistant'}
                            name={'assistantId'}
                            options={drivers.map((driver) => ({
                                value: driver.id,
                                label: driver.displayName || driver.firstName + " " + driver.lastName
                            }))}

                        />
                    </Col>
                </Row>
                <ProFormDateTimePicker
                    name={'date'}
                    rules={[
                        {
                            required: true,
                            message: 'This field is required',
                        },
                    ]}
                    label={'Scheduled Departure'}
                    fieldProps={{
                        format: 'MMMM DD, YYYY h:mm A',
                        style: {
                            width: "100%"
                        }
                    }}

                />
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
