import { useEffect, useState } from 'react'
import {
    Button,
    Card,
    Col,
    Form,
    Grid,
    Input,
    message,
    Row,
    Typography,
} from 'antd'
import { register } from '../../redux/auth/auth.slice'
import { useAppSelector } from '../../store'
import { shallowEqual } from 'react-redux'
import { useLocation, useNavigate } from 'react-router-dom'
import { addTeamMember, getTeam } from '../../redux/team/team.action'
import { Team, teamMemberInitialState } from '../../../domain/entities/Team'
// import { TeamHeader } from '../../routes/components/ProtectedHeaderTitle'
import moment from 'moment'
// import { updateTeamState } from '../../redux/team/team.slice'

function UserRegister() {
    const { errMessage, styles } = useAppSelector(
        (state) => ({
            errMessage: state.auth.errMessage,
            styles: state.styles,
        }),
        shallowEqual
    )
    const [login, setLogin] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const location = useLocation()
    const { xs } = Grid.useBreakpoint()
    const [values, setValues] = useState<any>({
        email: '',
        password: '',
        verifyPassword: '',
    })
    const [inviter, setInviter] = useState<Team | undefined>(undefined)
    const navigate = useNavigate()
    // const dispatch = useAppDispatch()
    const handleFinish = async (data: any) => {
        if (data.password !== data.verifyPassword) {
            setValues({
                ...values,
                verifyPassword: 'error',
            })
            return
        }

        setIsLoading(true)
        const myTeams = inviter ? [inviter.partnerCode] : []
        const team = inviter ? inviter.partnerCode : ''
        const resp = await register({
            email: data.email,
            password: data.password,
            partnerCode: data.partnerCode,
            type: 'admin',
            emailVerified: false,
            displayName:
                data.displayName.firstName + ' ' + data.displayName.lastName,
            myTeams,
            activeTeam: team,
            dontShowWelcomeMessage: false,
        })

        setIsLoading(false)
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

        message.success('Account successfully created')
        if (inviter && resp.user) {
            message.info(`Adding you as team member of ${inviter.name}.`)
            await addTeamMember(
                {
                    ...teamMemberInitialState,
                    memberId: resp.user.id as string,
                    role: 'viewer',
                    status: 'pending',
                    creation: moment().unix(),
                    modified: moment().unix(),
                    modifiedBy: resp.user.email,
                    isRemoved: false,
                    dateAccepted: 0,
                },
                team
            )
            navigate(`/teams/${inviter.id}`)
            return
        }
        if (resp.user) {
            navigate(`/team/${resp.user.id}/onboarding`)
        }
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
        const getTeamData = async () => {
            const queryParamsString = location.search.substring(1), // remove the "?" at the start
                searchParams = new URLSearchParams(queryParamsString),
                partnerCode = searchParams.get('partnerCode')
            // invitedBy = searchParams.get('invitedBy')

            if (!partnerCode) return
            const teamData = await getTeam(partnerCode)
            setInviter(teamData)
        }
        getTeamData()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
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
                    paddingTop: 0,
                    boxShadow: '0 20px 40px rgb(57 76 96 / 15%)',
                }}
                bordered
                bodyStyle={{
                    padding: xs ? 12 : '25px',
                }}
            >
                <div
                    style={{
                        marginBottom: '10px',
                        // display: 'flex',
                        // justifyContent: 'center',
                        // width: '100%',
                    }}
                >
                    {inviter ? (
                        <Row justify="center">
                            <Col>
                                <Typography.Title
                                    style={{
                                        textAlign: 'center',
                                        marginBottom: 0,
                                    }}
                                    level={xs ? 4 : 3}
                                >
                                    You are invited!
                                </Typography.Title>
                                <Typography.Paragraph
                                    style={{
                                        textAlign: 'center',
                                        marginTop: 6,
                                        marginBottom: 6,
                                        fontSize: 18,
                                    }}
                                >
                                    Join{' '}
                                    <Typography.Text
                                        style={{
                                            fontSize: 20,
                                            fontWeight: 500,
                                        }}
                                    >
                                        {inviter.name}
                                    </Typography.Text>{' '}
                                    now
                                </Typography.Paragraph>
                            </Col>
                        </Row>
                    ) : (
                        <Row justify="center">
                            <Col>
                                <Typography.Title
                                    level={3}
                                    style={{
                                        color: '#132438',
                                        // fontWeight: 'bolder',
                                    }}
                                >
                                    Registration
                                </Typography.Title>
                            </Col>
                        </Row>
                    )}
                </div>
                <Form
                    form={form}
                    onFinish={handleFinish}
                    style={{ width: '100%' }}
                    onValuesChange={handleValuesChange}
                    layout={'vertical'}
                >
                    <Form.Item label="Full Name" required>
                        <Input.Group compact>
                            <Form.Item
                                name={['displayName', 'firstName']}
                                noStyle
                                rules={[
                                    {
                                        required: true,
                                        message: 'First name is required',
                                    },
                                ]}
                            >
                                <Input
                                    size="large"
                                    style={{ width: '50%' }}
                                    placeholder="Juan"
                                />
                            </Form.Item>
                            <Form.Item
                                name={['displayName', 'lastName']}
                                noStyle
                                rules={[
                                    {
                                        required: true,
                                        message: 'Last name is required',
                                    },
                                ]}
                            >
                                <Input
                                    size="large"
                                    style={{ width: '50%' }}
                                    placeholder="dela Cruz"
                                />
                            </Form.Item>
                        </Input.Group>
                    </Form.Item>
                    <Form.Item
                        name="email"
                        label={'Email'}
                        rules={[
                            {
                                required: true,
                                message: `Email can't be blank`,
                                type: 'email',
                            },
                        ]}
                        // validateStatus={values.email}
                        // help={values.email ? 'email already exists' : ''}
                    >
                        <Input
                            size="large"
                            placeholder={'user@example.com'}
                            autoComplete="off"
                            autoCorrect="off"
                            autoCapitalize="off"
                            spellCheck={false}
                            onInput={(e: any) =>
                                (e.target.value = e.target.value
                                    .toLowerCase()
                                    .trim())
                            }
                            // onChange={(event) => setEmail(event.currentTarget.value)}
                        />
                    </Form.Item>
                    <Form.Item
                        name="password"
                        label={'Password'}
                        rules={[
                            {
                                required: true,
                                message: `Password can't be blank`,
                            },
                        ]}
                        // validateStatus={
                        //     values.verifyPassword || values.password
                        // }
                        // hasFeedback
                        // help={
                        //     values.verifyPassword ? 'Password do not match' : ''
                        // }
                    >
                        <Input.Password
                            className="changeB"
                            size="large"
                            minLength={6}
                            autoComplete="off"
                            autoCorrect="off"
                            autoCapitalize="off"
                            spellCheck={false}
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
                        // validateStatus={values.verifyPassword}
                        // hasFeedback
                        // help={
                        //     values.verifyPassword ? 'Password not matched' : ''
                        // }
                    >
                        <Input.Password
                            className="changeBa"
                            size="large"
                            minLength={6}
                            autoComplete="off"
                            autoCorrect="off"
                            autoCapitalize="off"
                            spellCheck={false}
                            // onChange={(event) => setPassword(event.currentTarget.value)}
                            // iconRender={(visible) => (visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />)}
                        />
                    </Form.Item>
                    <Form.Item>
                        <Button
                            htmlType="submit"
                            size="large"
                            onClick={() => {
                                form.validateFields()
                            }}
                            block
                            loading={isLoading}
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

                <Typography.Link
                    style={{ fontWeight: 500 }}
                    onClick={() => navigate(`/login${location.search}`)}
                >
                    {login ? 'Login now!' : 'Already have an account?'}
                </Typography.Link>
            </Card>
        </div>
    )
}

export default UserRegister
