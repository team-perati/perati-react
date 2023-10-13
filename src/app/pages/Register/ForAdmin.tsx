import React, { useEffect, useState } from 'react'
import { Button, Card, Col, Form, Input, message, Row, Typography } from 'antd'
import { register } from '../../redux/auth/auth.slice'
import { useAppSelector } from '../../store'
import { shallowEqual } from 'react-redux'
import { useNavigate } from 'react-router-dom'

function UserRegister() {
    const { errMessage, styles } = useAppSelector(
        (state) => ({
            errMessage: state.auth.errMessage,
            styles: state.styles,
        }),
        shallowEqual
    )
    const [login, setLogin] = useState(false)

    const [values, setValues] = useState<any>({
        email: '',
        password: '',
        verifyPassword: '',
    })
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
            partnerCode: data.partnerCode,
            type: 'admin',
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
        form.resetFields()
        setLogin(true)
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
    const handleError = () => {
        setValues({
            email: 'error',
            password: 'error',
            validatePassword: 'error',
        })
        form.resetFields(['email', 'password', 'verifyPassword'])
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
                        name="partnerCode"
                        label={'Partner Code'}
                        rules={[
                            {
                                required: true,
                                message: 'Invalid email',
                                type: 'string',
                            },
                        ]}
                    >
                        <Input
                            size="large"
                            placeholder={'Partner Code'}
                            // onChange={(event) => setEmail(event.currentTarget.value)}
                        />
                    </Form.Item>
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
                        help={values.email ? 'email already exists' : ''}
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
                            values.verifyPassword ? 'Password do not match' : ''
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
                            values.verifyPassword ? 'Password not matched' : ''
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

                <Typography.Link onClick={() => navigate('/login')}>
                    {login ? 'Login now!' : 'Already have an account?'}
                </Typography.Link>
            </Card>
        </div>
    )
}

export default UserRegister
