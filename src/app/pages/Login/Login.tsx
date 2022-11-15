import React, { useEffect, useState } from 'react'
import {
    Button,
    Col,
    Divider,
    Form,
    Input,
    message,
    Row,
    Typography,
} from 'antd'
// import { useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../store'
import { clearErr, login, setAuthState } from '../../redux/auth/auth.slice'
import { shallowEqual } from 'react-redux'
// @ts-ignore
import logo from '../../../assets/mainicon1280x654.png'
import { ProCard } from '@ant-design/pro-components'
import { useLocation, useNavigate } from 'react-router-dom'

function Login() {
    const dispatch = useAppDispatch()
    const navigate = useNavigate()
    const location = useLocation()
    const { isLoading, errMessage, styles } = useAppSelector(
        (state) => ({
            errMessage: state.auth.errMessage,
            styles: state.styles,
            isLoading: state.auth.loading,
        }),
        shallowEqual
    )
    const [values, setValues] = useState<any>({
        email: '',
        password: '',
    })
    const [form] = Form.useForm()
    const handleError = () => {
        setValues({
            email: 'error',
            password: 'error',
        })
        dispatch(clearErr())
        form.resetFields(['email', 'password'])
    }
    const handleFinish = (data: any) => {
        dispatch(login(data))
        // navigate('members')
    }

    const handleValuesChange = () => {
        if (values.email && values.password) {
            setValues({
                email: '',
                password: '',
            })
        }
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
    useEffect(() => {
        dispatch(
            setAuthState({
                loading: false,
            })
        )
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    return (
        <div
            style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                padding: 20,
                height: '100%',
                backgroundColor: 'white',
            }}
        >
            <ProCard
                bordered
                style={{
                    width: '450px',
                    borderRadius: 5,
                    boxShadow: '0 20px 40px rgb(57 76 96 / 15%)',
                }}
            >
                <Row justify={'center'} align={'middle'}>
                    <Col>
                        <img
                            src={logo}
                            style={{
                                height: 64,
                            }}
                            alt="perati-logo"
                        />
                    </Col>
                </Row>
                <Form
                    onFinish={handleFinish}
                    style={{ width: '100%', color: 'white' }}
                    onValuesChange={handleValuesChange}
                    layout={'vertical'}
                >
                    <Form.Item
                        name="email"
                        label={'Email'}
                        style={{ color: 'white' }}
                        rules={[
                            {
                                required: true,
                                message: 'Invalid email',
                                type: 'email',
                            },
                        ]}
                        validateStatus={values.email}
                    >
                        <Input
                            size="large"
                            name="username"
                            placeholder={'user@example.com'}
                            // onChange={(event) => setEmail(event.currentTarget.value)}
                        />
                    </Form.Item>
                    <Form.Item
                        label={'Password'}
                        name="password"
                        rules={[
                            {
                                required: true,
                                message: 'Invalid password',
                            },
                        ]}
                        validateStatus={values.password}
                    >
                        <Input.Password
                            className="changeB"
                            size="large"
                            // onChange={(event) => setPassword(event.currentTarget.value)}
                            // iconRender={(visible) => (visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />)}
                        />
                    </Form.Item>
                    <Form.Item>
                        <Button
                            htmlType="submit"
                            size="large"
                            block
                            loading={isLoading}
                            shape={'round'}
                            style={{
                                fontWeight: 'bold',
                                color: 'white',
                                backgroundColor: styles.primary,
                            }}
                        >
                            LOGIN
                        </Button>
                    </Form.Item>
                    {/*{errMessage !== null && showAuthError ? <Alert message={errMessage}></Alert> : null}*/}
                </Form>
                <Divider>
                    <Typography.Text type="secondary">
                        You don't have an account?{' '}
                    </Typography.Text>
                </Divider>

                <Button
                    size="large"
                    block
                    loading={isLoading}
                    onClick={() => navigate(`/register${location.search}`)}
                    shape={'round'}
                    style={{
                        fontWeight: 'bold',
                        color: styles.secondary,
                        backgroundColor: styles.backgroundSecondary,
                    }}
                >
                    REGISTER
                </Button>
                {/* <Button
                    disabled={isLoading}
                    shape={'round'}
                    block
                    size="large"
                    style={{
                        backgroundColor: 'green',
                        border: 'none',
                        color: '#fff',
                    }}
                >
                    Register now!
                </Button> */}
                {/* <Typography.Link
                            onClick={() => navigate('/register/admin')}
                        >
                            <Button
                                type="text"
                                loading={isLoading}
                                shape={'round'}
                                style={{ color: '#06c' }}
                            >
                                FOR ADMINISTRATOR
                            </Button>
                        </Typography.Link> */}
            </ProCard>
        </div>
    )
}

export default Login
