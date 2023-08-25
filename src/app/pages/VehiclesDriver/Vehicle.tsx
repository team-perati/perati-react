/* eslint-disable no-console */
import { ArrowLeftOutlined } from '@ant-design/icons'
import {
    ProForm,
    ProFormDatePicker,
    ProFormDigit,
    ProFormSelect,
    ProFormText,
} from '@ant-design/pro-components'
import { Button, Card, Col, message, Row } from 'antd'
import {
    addDoc,
    collection,
    doc,
    getDocs,
    query,
    updateDoc,
    where,
} from 'firebase/firestore'
import moment from 'moment'
import { useEffect, useState } from 'react'
import { shallowEqual } from 'react-redux'
import { useLocation, useNavigate } from 'react-router-dom'
import {
    PERSONNEL_REPOSITORY,
    VEHICLE_REPOSITORY,
    transportOptions,
} from '../../../data/repositories/constants'
import { Personnel, Vehicle } from '../../../domain/entities/Transport'
import { db } from '../../boot'
import { useAppDispatch, useAppSelector } from '../../store'
import { updateTeamState } from '../../../app/redux/team/team.slice'

// interface VehicleContainerProps {
//     data?: Vehicle
// }

const VehicleContainer = () => {
    const [form] = ProForm.useForm()
    const [loading, setLoading] = useState(false)
    const { styles, activeTeam, email, data, selectedVehicleId } = useAppSelector(
        (state) => ({
            styles: state.styles,
            email: state.auth.user.email,
            activeTeam: state.auth.user.activeTeam,
            data: state.vehicle.selectedVehicleId
                ? state.vehicle.vehicles.entities[
                      state.vehicle.selectedVehicleId
                  ]
                : undefined,
                selectedVehicleId: state.vehicle.selectedVehicleId
        }),
        shallowEqual
    )
    const navigate = useNavigate()
    const location = useLocation()
    const handleFinish = async (data: Vehicle) => {
        setLoading(true)
        const payload: Vehicle = {
            ...data,
            serviceStartDate: moment(data.serviceStartDate).unix(),
            dateOfLoan: moment(data.dateOfLoan).unix(),
            partnerCode: activeTeam,
            creation: moment().unix(),
            modified: moment().unix(),
            modifiedBy: email,
            isRemoved: false,
            running: false,
            title: data.title,
            plate: data.plate,
            routeName: data.routeName,
            status: 'available',
            coords: {
                lat: 0,
                lng: 0,
            },
            type: data.type,
            totalRevenue: 0,
            totalExpenses: 0,
            totalCashCollected: 0,
            totalGasCost: 0,
            totalGasConsumed: 0,
        }
        await addDoc(collection(db, VEHICLE_REPOSITORY), payload)
        // await dispatch(addExpense(payload))
        form.resetFields()
        message.success('Expense successfully added')
        setLoading(false)
        navigate(-1)
    }

    const handleUpdate = async (datum: any) => {
        console.log(datum);
        
        setLoading(true)
        if (!data) return
        try {
            const ref = doc(db, VEHICLE_REPOSITORY, data.id as string)

            await updateDoc(ref, {
                ...datum,
                modified: moment().unix(),
                modifiedBy: email,
                serviceStartDate: moment(datum.serviceStartDate).unix(),
                dateOfLoan: moment(datum.dateOfLoan).unix(),
            })
        } catch (err) {
            if (err instanceof Error) {
                message.error(err.message)
            } else {
                message.error('An unknown error occurred.')
            }
        }
        setLoading(false)
    }

    useEffect(() => {
        if (location.state && location.state.new) {
            form.resetFields()
            return
        }
        if (!data) return

        form.resetFields()
        form.setFieldsValue({
            ...data,
            title: data.title,
            plate: data.plate,
            routeName: data.routeName,
            serviceStartDate: moment.unix(data.serviceStartDate),
            dateOfLoan: data.dateOfLoan
                ? moment.unix(data.dateOfLoan)
                : undefined,
        })
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [data, selectedVehicleId])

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
    return (
        <div style={{ paddingTop: 24, width: 400 }}>
            <Card
                title={
                    !data && (
                        <Row>
                            <Col span={8}>
                                <Button
                                    type="text"
                                    onClick={() => navigate(-1)}
                                >
                                    <ArrowLeftOutlined
                                        style={{ fontSize: 18 }}
                                    />
                                </Button>
                            </Col>
                            <Col span={8}>New Unit</Col>
                            <Col span={8}></Col>
                        </Row>
                    )
                }
            >
                <ProForm<Vehicle>
                    form={form}
                    onFinish={data ? handleUpdate : handleFinish}
                    // initialValues={{
                    //     ...memberStateInitialValues,
                    //     startDate: moment(),
                    // }}
                    // onValuesChange={onValuesChange}
                    autoFocusFirstInput
                    submitter={false}
                >
                    <ProFormSelect
                        rules={[
                            {
                                required: true,
                                message: 'This field is required.',
                            },
                        ]}
                        name="type"
                        label={'Type'}
                        options={transportOptions}
                    />
                    <ProFormText
                        rules={[
                            {
                                required: true,
                                message: 'This field is required.',
                            },
                        ]}
                        label="Title"
                        name="title"
                        width={'md'}
                    />
                    <ProFormText
                        rules={[
                            {
                                required: true,
                                message: 'This field is required.',
                            },
                        ]}
                        label="Plate No."
                        name="plate"
                        width={'md'}
                    />
                    <ProFormText
                        rules={[
                            {
                                required: true,
                                message: 'This field is required.',
                            },
                        ]}
                        label="Route"
                        name="routeName"
                        width={'md'}
                    />

                    <ProFormDigit
                        label={'Daily Quota'}
                        name="dailyTripRemittance"
                    />
                    <ProFormDatePicker
                        name={'serviceStartDate'}
                        label="Date of Purchase"
                    />

                    {/* <ProFormText
                        label={'Phone Number'}
                        name="phoneNumber"
                        width={'md'}
                    /> */}

                    <ProFormDigit
                        label={'Principal Cost'}
                        name="totalCost"
                    />

                    <ProFormDigit
                        label={'Estimated Useful Life'}
                        name="estimatedUsefulLife"
                    />

                    <ProFormDatePicker
                        name={'dateOfLoan'}
                        label="Date of Loan"
                    />
                    <ProFormDigit label={'Loan Amount'} name="loanAmount" />
                    <ProFormDigit
                        label={'Interest Rate'}
                        name="loanInterestRate"
                    />
                    <ProFormDigit
                        label={'Monthly Installment'}
                        name="monthlyLoanInstallment"
                    />
                    <ProFormDigit
                        label={'Monthly Insurance Expense'}
                        name="monthlyInsuranceExpense"
                    />

                    {/* <ProFormDatePicker
                        label="Monthly Installment"
                        name={'monthlyLoanInstallment'}
                    /> */}

                    {/* <ProFormCheckbox.Group
                        name="sendEmail"
                        layout="horizontal"
                        options={['Send email invitation']}
                    /> */}
                    <Row gutter={[24, 24]}>
                        <Col span={12}>
                            <Button
                                size="large"
                                loading={loading}
                                // disabled={password.length > 1 && email.length > 1 ? false : true}
                                style={{
                                    fontWeight: 'bold',
                                    width: '100%',
                                }}
                                onClick={() => navigate(-1)}
                            >
                                Cancel
                            </Button>
                        </Col>
                        <Col span={12}>
                            <Button
                                htmlType="submit"
                                size="large"
                                loading={loading}
                                // disabled={password.length > 1 && email.length > 1 ? false : true}
                                style={{
                                    fontWeight: 'bold',
                                    width: '100%',
                                    color: 'white',
                                    backgroundColor: styles.primary,
                                }}
                            >
                                {data ? 'Update' : 'Submit'}
                            </Button>
                        </Col>
                    </Row>
                </ProForm>
            </Card>
        </div>
    )
}

export default VehicleContainer
