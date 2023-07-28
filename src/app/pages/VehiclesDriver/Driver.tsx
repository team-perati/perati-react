import { ArrowLeftOutlined, InfoCircleOutlined } from '@ant-design/icons'
import {
    ProForm,
    ProFormDatePicker,
    ProFormDigit,
    ProFormSelect,
    ProFormText,
} from '@ant-design/pro-components'
import { Button, Card, Col, message, Row, Tooltip, Typography } from 'antd'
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
            birthdate: moment(data.birthdate).unix(),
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
                    initialValues={{
                        sss: '',
                        philhealth: '',
                        pagibig: '',
                        isPWD: false,
                        emergencyName: '',
                        emergencyPhone: '',
                    }}
                    // onValuesChange={onValuesChange}
                    autoFocusFirstInput
                    submitter={false}
                >
                    <ProForm.Item
                        label={
                            <Typography.Text style={{ fontWeight: 'bold' }}>
                                Employee Information
                            </Typography.Text>
                        }
                    >
                        <Row gutter={[12, 12]}>
                            <Col span={12}>
                                <ProFormText
                                    rules={[
                                        {
                                            required: true,
                                            message: 'This field is required.',
                                        },
                                    ]}
                                    label="First Name"
                                    name="firstName"
                                />
                            </Col>
                            <Col span={12}>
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
                            </Col>
                        </Row>

                        <Row gutter={[12, 12]}>
                            <Col span={12}>
                                <ProFormDatePicker
                                    rules={[
                                        {
                                            required: true,
                                            message: 'Missing gender',
                                        },
                                    ]}
                                    name="birthdate"
                                    label={'Birth Date'}
                                    fieldProps={{
                                        style: {
                                            width: '100%',
                                        },
                                    }}
                                />
                            </Col>
                            <Col span={12}>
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
                                />
                            </Col>
                        </Row>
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
                            <Col span={12}></Col>
                        </Row>
                    </ProForm.Item>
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
                    {/* <ProFormCheckbox name="isPWD">
                        Person With Disablity (PWD)
                    </ProFormCheckbox> */}
                    <ProForm.Item
                        label={
                            <Typography.Text style={{ fontWeight: 'bold' }}>
                                In case of Emergency
                            </Typography.Text>
                        }
                    >
                        <Row gutter={[12, 12]}>
                            <Col span={12}>
                                <ProFormText
                                    label={'Contact Name'}
                                    name="emergencyName"
                                />
                            </Col>
                            <Col span={12}>
                                <ProFormText
                                    label={'Contact Number'}
                                    name="emergencyPhone"
                                />
                            </Col>
                        </Row>
                    </ProForm.Item>
                    <ProForm.Item
                        label={
                            <Typography.Text style={{ fontWeight: 'bold' }}>
                                Employment Information
                            </Typography.Text>
                        }
                    >
                        <Row gutter={[12, 12]}>
                            <Col span={12}>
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
                                            value: 'Assistant',
                                        },
                                        {
                                            label: 'Helper',
                                            value: 'Helper',
                                        },
                                        {
                                            label: 'Dispatcher',
                                            value: 'Dispatcher',
                                        },
                                        {
                                            label: 'Management Staff',
                                            value: 'Management-staff',
                                        },
                                    ]}
                                    name="role"
                                    label={'Role'}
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
                                    fieldProps={{
                                        style: {
                                            width: '100%',
                                        },
                                    }}
                                />
                            </Col>
                        </Row>
                        <Row>
                            <Col span={12}>
                                <ProFormDigit
                                    rules={[
                                        {
                                            required: true,
                                            message: 'This field is required.',
                                        },
                                    ]}
                                    name={'monthlySalary'}
                                    label="Base Salary"
                                    fieldProps={{
                                        style: {
                                            width: '100%',
                                        },
                                    }}
                                />
                            </Col>
                        </Row>
                    </ProForm.Item>

                    <ProForm.Item
                        label={
                            <Typography.Text style={{ fontWeight: 'bold' }}>
                                Employment Benefits (<Typography.Text type='secondary'>Leave blank if not applicable</Typography.Text>)
                            </Typography.Text>
                        }
                    >
                        <ProFormText
                            name="sss"
                            width={'md'}
                            label={
                                <div>
                                    SSS Member I.D {' '}
                                    <Tooltip
                                        color={styles.primary}
                                        title={
                                            <div>
                                                <Typography.Text
                                                    style={{
                                                        fontWeight: 'bold',
                                                        color: 'white',
                                                    }}
                                                >
                                                    Below ₱20,000:
                                                </Typography.Text>
                                                <br />
                                                4.5% of monthly Income.
                                                <br />
                                                Employer 9.5%
                                                <br />
                                                <Typography.Text
                                                    style={{
                                                        fontWeight: 'bold',
                                                        color: 'white',
                                                    }}
                                                >
                                                    Above ₱20,000:
                                                </Typography.Text>{' '}
                                                <br />
                                                Employee ₱900. <br />
                                                Employer ₱1900.
                                            </div>
                                        }
                                    >
                                        <InfoCircleOutlined
                                            style={{
                                                fontSize: 16,
                                                marginLeft: 6,
                                                color: styles.primary,
                                                fontWeight: 'bold',
                                            }}
                                        />
                                    </Tooltip>
                                </div>
                            }
                        />

                        <ProFormText
                            name="philhealth"
                            width={'md'}
                            label={
                                <div>
                                    PhilHealth I.D Number {' '}
                                    <Tooltip
                                        color={styles.primary}
                                        title="4.5% of monthly income."
                                    >
                                        <InfoCircleOutlined
                                            style={{
                                                fontSize: 16,
                                                marginLeft: 6,
                                                color: styles.primary,
                                                fontWeight: 'bold',
                                            }}
                                        />
                                    </Tooltip>
                                </div>
                            }
                        />

                        <ProFormText
                            label={
                                <div>
                                    Pag-IBIG MID Number{' '}
                                    <Tooltip
                                        color={styles.primary}
                                        title="₱100 employee. ₱100 employer"
                                    >
                                        <InfoCircleOutlined
                                            style={{
                                                fontSize: 16,
                                                marginLeft: 6,
                                                color: styles.primary,
                                                fontWeight: 'bold',
                                            }}
                                        />
                                    </Tooltip>
                                </div>
                            }
                            name="pagibig"
                            width={'md'}
                        />
                    </ProForm.Item>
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
