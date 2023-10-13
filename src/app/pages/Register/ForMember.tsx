import './index.css'
import React, { useEffect, useState } from 'react'
import {
    Button,
    Card,
    Col,
    Form,
    Input,
    message,
    Row,
    Steps,
    Typography,
} from 'antd'
import { register } from '../../redux/auth/auth.slice'
import { useAppSelector } from '../../store'
import { shallowEqual } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { verifyCode } from '../../redux/auth/auth.actions'

function UserRegister() {
    const { errMessage, styles } = useAppSelector(
        (state) => ({
            errMessage: state.auth.errMessage,
            styles: state.styles,
        }),
        shallowEqual
    )
    const [login, setLogin] = useState(false)
    const [currentStep, setCurrent] = useState(0)
    const [loading, setLoading] = useState(false)
    const [values, setValues] = useState<any>({
        email: '',
        password: '',
        verifyPassword: '',
    })
    const [partnerCode, setPartnerCode] = useState('')
    const [inviteCodeStatus, setInviteCodeStatus] = useState<any>('')
    const navigate = useNavigate()
    const handleFinish = async (data: any) => {
        if (data.password !== data.verifyPassword) {
            setValues({
                ...values,
                verifyPassword: 'error',
            })
            return
        }
        const resp = await register({
            email: data.email,
            password: data.password,
            partnerCode: partnerCode,
            type: 'member',
            emailVerified: false,
            displayName: '',
            myTeams: [],
            activeTeam: '',
            dontShowWelcomeMessage: false,
            firstName: data.firstName || '',
            lastName: data.lastName || '',
        })

        if (resp.status === 'auth/email-already-in-use') {
            setValues({
                email: 'error',
                password: '',
                verifyPassword: '',
            })
            message.error('User already exists')
            form.resetFields(['password', 'verifyPassword'])
            return
        }

        message.success('User successfully created')
        setLogin(true)
        form.resetFields()
        // navigate('members')
    }

    const handleValuesChange = () => {
        if (values.email || values.password || values.verifyPassword) {
            setValues({
                email: '',
                password: '',
                verifyPassword: '',
            })
        }
    }
    const [form] = Form.useForm()
    const [inviteForm] = Form.useForm()
    const handleError = () => {
        setValues({
            email: 'error',
            password: 'error',
            validatePassword: 'error',
        })
        form.resetFields(['email', 'password', 'verifyPassword'])
    }
    const handleSearchInviteCode = async (val: any) => {
        if (!val.inviteCode) return setInviteCodeStatus('warn')
        setLoading(true)
        const partnerCode = val.inviteCode.replace(/\s/g, '')
        const verified = await verifyCode(partnerCode)
        if (verified) {
            setInviteCodeStatus('')
            setCurrent(1)
            message.success('Invite code found.')
            setPartnerCode(partnerCode)
        } else {
            setPartnerCode('')
            setInviteCodeStatus('error')
        }
        setLoading(false)
    }
    useEffect(() => {
        if (errMessage) {
            message.error(errMessage)
            handleError()
        } else {
            handleValuesChange()
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [errMessage])

    return (
        <div
            style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                padding: 20,
                height: '100%',
            }}
        >
            <Card
                style={{
                    width: '500px',
                    padding: '25px',
                    paddingTop: 0,
                    boxShadow: '0 20px 40px rgb(57 76 96 / 15%)',
                }}
                bordered
            >
                <>
                    <div
                        style={{
                            marginBottom: '10px',
                            display: 'flex',
                            justifyContent: 'center',
                            width: '100%',
                        }}
                    >
                        <Row>
                            <Col>
                                <Typography.Title
                                    level={3}
                                    style={{
                                        color: '#132438',
                                        fontWeight: 'bolder',
                                    }}
                                >
                                    Registration
                                </Typography.Title>
                            </Col>
                        </Row>
                    </div>

                    <Steps current={currentStep}>
                        <Steps.Step title="Invite Code Reference" />
                        <Steps.Step title="Account Details" />
                    </Steps>
                    <br />
                    {currentStep === 0 && (
                        <Form
                            form={inviteForm}
                            onFinishFailed={(err) => {
                                if (err.errorFields.length) {
                                    const firstError = err.errorFields[0]
                                    message.destroy()
                                    message.error(firstError.errors)
                                    form.scrollToField(firstError.name, {
                                        behavior: 'smooth',
                                        block: 'center',
                                    })
                                }
                            }}
                            onFinish={handleSearchInviteCode}
                            layout="vertical"
                        >
                            <Form.Item
                                label="Invite Code"
                                name="inviteCode"
                                validateStatus={
                                    inviteCodeStatus === 'warn'
                                        ? 'error'
                                        : inviteCodeStatus
                                }
                                help={
                                    inviteCodeStatus === 'error'
                                        ? "We can't find your invite code. Check the spelling and try again."
                                        : inviteCodeStatus === 'warn'
                                        ? 'Please enter your invite code'
                                        : ''
                                }
                            >
                                <Input.Group compact>
                                    <Form.Item name={'inviteCode'} noStyle>
                                        <input
                                            autoFocus
                                            // enterButton="Verify"
                                            // onSearch={() => inviteForm.submit()}
                                            // loading={loading}
                                            style={{
                                                textTransform: 'uppercase',
                                            }}
                                            className="invite-code-input"
                                        />
                                    </Form.Item>
                                    <Form.Item noStyle>
                                        <Button
                                            type="primary"
                                            loading={loading}
                                            onClick={() => inviteForm.submit()}
                                        >
                                            Verify
                                        </Button>
                                    </Form.Item>
                                </Input.Group>
                            </Form.Item>
                        </Form>
                    )}
                    {currentStep === 1 && (
                        <Form
                            form={form}
                            onFinishFailed={(err) => {
                                if (err.errorFields.length) {
                                    const firstError = err.errorFields[0]
                                    message.destroy()
                                    message.error(firstError.errors)
                                    form.scrollToField(firstError.name, {
                                        behavior: 'smooth',
                                        block: 'center',
                                    })
                                }
                            }}
                            onFinish={handleFinish}
                            style={{ width: '100%' }}
                            onValuesChange={handleValuesChange}
                            layout={'vertical'}
                        >
                            <Form.Item
                                name="email"
                                label={'Email'}
                                rules={[
                                    {
                                        required: true,
                                        message: 'Invalid email',
                                        type: 'email',
                                    },
                                ]}
                                validateStatus={values.email}
                                help={
                                    values.email ? 'email already exists' : ''
                                }
                            >
                                <Input
                                    size="large"
                                    placeholder={'user@example.com'}
                                    // onChange={(event) => setEmail(event.currentTarget.value)}
                                />
                            </Form.Item>
                            <Form.Item
                                name="password"
                                label={'Password'}
                                rules={[
                                    {
                                        required: true,
                                        message: 'Invalid password',
                                    },
                                ]}
                                validateStatus={
                                    values.verifyPassword || values.password
                                }
                                hasFeedback
                                help={
                                    values.verifyPassword
                                        ? 'Password do not match'
                                        : ''
                                }
                            >
                                <Input.Password
                                    className="changeB"
                                    size="large"
                                    minLength={6}

                                    // onChange={(event) => setPassword(event.currentTarget.value)}
                                    // iconRender={(visible) => (visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />)}
                                />
                            </Form.Item>
                            <Form.Item
                                name="verifyPassword"
                                label={'Verify Password'}
                                rules={[
                                    {
                                        required: true,
                                        message: 'Password do not match',
                                    },
                                ]}
                                // validateStatus={values.verifyPassword}
                                validateStatus={values.verifyPassword}
                                hasFeedback
                                help={
                                    values.verifyPassword
                                        ? 'Password not matched'
                                        : ''
                                }
                            >
                                <Input.Password
                                    className="changeBa"
                                    size="large"
                                    minLength={6}

                                    // onChange={(event) => setPassword(event.currentTarget.value)}
                                    // iconRender={(visible) => (visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />)}
                                />
                            </Form.Item>
                            <Form.Item>
                                <Button
                                    htmlType="submit"
                                    size="large"
                                    block
                                    // loading={isLoading}
                                    // disabled={password.length > 1 && email.length > 1 ? false : true}
                                    style={{
                                        fontWeight: 'bold',
                                        width: '100%',
                                        color: 'whitesmoke',
                                        backgroundColor: styles.primary,
                                    }}
                                >
                                    Submit
                                </Button>
                            </Form.Item>
                        </Form>
                    )}

                    <Typography.Link onClick={() => navigate('/login')}>
                        {login ? 'Login now!' : 'Already have an account?'}
                    </Typography.Link>
                </>
            </Card>
        </div>
    )
}

export default UserRegister
