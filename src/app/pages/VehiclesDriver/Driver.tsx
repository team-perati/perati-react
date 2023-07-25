import { ArrowLeftOutlined } from '@ant-design/icons'
import {
    ProForm,
    ProFormCheckbox,
    ProFormDatePicker,
    ProFormSelect,
    ProFormText,
} from '@ant-design/pro-components'
import { Button, Card, Col, message, Row } from 'antd'
import { addDoc, collection } from 'firebase/firestore'
import moment from 'moment'
import { useState } from 'react'
import { shallowEqual } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { DRIVERS_REPOSITORY } from '../../../data/repositories/constants'
import { Driver } from '../../../domain/entities/Transport'
import { db } from '../../boot'
import { useAppSelector } from '../../store'

const DriverContainer = () => {
    const [form] = ProForm.useForm()
    const [loading, setLoading] = useState(false)
    const { styles, activeTeam, email } = useAppSelector(
        (state) => ({
            styles: state.styles,
            email: state.auth.user.email,
            activeTeam: state.auth.user.activeTeam,
        }),
        shallowEqual
    )
    const navigate = useNavigate()

    const handleFinish = async (data: Driver) => {
        setLoading(true)
        const payload = {
            ...data,
            isPWD: data.isPWD || false,
            isSeniorCitizen: data.isSeniorCitizen || false,
            startDate: moment(data.startDate).unix(),
            partnerCode: activeTeam,
            creation: moment().unix(),
            modified: moment().unix(),
            modifiedBy: email,
            isRemoved: false,
            displayName: data.firstName + ' ' + data.lastName,
        }
        // eslint-disable-next-line no-console
        console.log(payload)
        await addDoc(collection(db, DRIVERS_REPOSITORY), payload)
        // await dispatch(addExpense(payload))
        form.resetFields()
        message.success('Expense successfully added')
        setLoading(false)
        navigate(-1)
    }
    return (
        <div style={{ paddingTop: 24 }}>
            <Card
                bodyStyle={{}}
                title={
                    <Row>
                        <Col span={8}>
                            <Button type="text" onClick={() => navigate(-1)}>
                                <ArrowLeftOutlined style={{ fontSize: 18 }} />
                            </Button>
                        </Col>
                        <Col span={8}>New Personnel</Col>
                        <Col span={8}></Col>
                    </Row>
                }
            >
                <ProForm<Driver>
                    form={form}
                    onFinish={handleFinish}
                    // initialValues={{
                    //     ...memberStateInitialValues,
                    //     startDate: moment(),
                    // }}
                    // onValuesChange={onValuesChange}
                    autoFocusFirstInput
                    submitter={false}
                >
                    <ProFormText
                        rules={[
                            {
                                required: true,
                                message: 'This field is required.',
                            },
                        ]}
                        label="First Name"
                        name="firstName"
                        width={'md'}
                    />
                    <ProFormText
                        rules={[
                            {
                                required: true,
                                message: 'This field is required.',
                            },
                        ]}
                        label="Last Name"
                        name="lastName"
                        width={'md'}
                    />
                    <ProFormSelect
                        rules={[
                            {
                                required: true,
                                message: 'Missing role',
                            },
                        ]}
                        options={[
                            {
                                label: 'Driver',
                                value: 'Driver',
                            },
                            {
                                label: 'Assistant',
                                value: 'assistant',
                            },
                            {
                                label: 'Helper',
                                value: 'helper',
                            },
                            {
                                label: 'Dispatcher',
                                value: 'dispatcher',
                            },
                            {
                                label: 'Mechanic',
                                value: 'mechanic',
                            },
                            {
                                label: 'Management Staff',
                                value: 'management-staff',
                            },
                        ]}
                        name="role"
                        label={'Role'}
                    />

                    <ProFormText
                        rules={[
                            {
                                required: true,
                                message:
                                    'Phone is required for text notifications',
                            },
                        ]}
                        label={'Phone Number'}
                        name="phone"
                        width={'md'}
                    />
                    <Row gutter={[12, 12]}>
                        <Col span={12}>
                            <ProFormSelect
                                rules={[
                                    {
                                        required: true,
                                        message: 'Missing gender',
                                    },
                                ]}
                                options={[
                                    {
                                        label: 'Male',
                                        value: 'male',
                                    },
                                    {
                                        label: 'Female',
                                        value: 'female',
                                    },
                                ]}
                                name="gender"
                                label={'Gender'}
                            />
                        </Col>
                        <Col span={12}>
                            <ProFormDatePicker
                                rules={[
                                    {
                                        required: true,
                                        message: 'This field is required.',
                                    },
                                ]}
                                name={'startDate'}
                                label="Start Date"
                            />
                        </Col>
                    </Row>
                    {/* <ProFormDatePicker
                        rules={[
                            {
                                required: true,
                                message: 'This field is required.',
                            },
                        ]}
                        name={'startDate'}
                        label="Start Date"
                        width={'sm'}
                    /> */}
                    <ProFormCheckbox
                        name="isPWD"
                        
                    >Person With Disablity (PWD)</ProFormCheckbox>
                    <ProFormCheckbox
                        name="isSeniorCitizen"
                        
                    >Senior Citizen</ProFormCheckbox>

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
                                Submit
                            </Button>
                        </Col>
                    </Row>
                </ProForm>
            </Card>
        </div>
    )
}

export default DriverContainer
