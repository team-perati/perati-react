import { Avatar, Button, Col, Dropdown, Menu, Modal, Row } from 'antd'
import '../index.css'
import logo from '../../../assets/404.jpg'
import { shallowEqual } from 'react-redux'
import { useAppDispatch, useAppSelector } from '../../store'
import { useNavigate } from 'react-router-dom'
import { LogoutOutlined, UserOutlined } from '@ant-design/icons'
import { logout } from '../../redux/auth/auth.slice'
const PageNotFound = () => {
    const navigate = useNavigate()
    const { isLoggedIn, activeTeam, styles } = useAppSelector(
        (state) => ({
            activeTeam: state.auth.user.activeTeam,
            isLoggedIn: state.auth.isLoggedIn,
            styles: state.styles,
        }),
        shallowEqual
    )
    const dispatch = useAppDispatch()
    const goToHome = () => {
        if (isLoggedIn) return navigate(`/teams/${activeTeam}`)
        navigate('/login')
    }

    const handleLogout = async () => {
        // @ts-ignore
        await dispatch(logout())
    }
    return (
        <div
            style={{
                height: 'calc(100vh)',
                width: '100vw',
            }}
        >
            <div
                style={{
                    position: 'relative',
                    height: 64,
                    backgroundColor: '#efefef',
                }}
            >
                <Row justify="end">
                    <Col pull={1}>
                        <Dropdown
                            trigger={['click']}
                            overlay={
                                <Menu>
                                    <Menu.Item
                                        icon={<LogoutOutlined />}
                                        onClick={() => {
                                            const title =
                                                'Are you sure you want to logout?'

                                            Modal.confirm({
                                                title,
                                                okText: 'Yes, I am sure.',
                                                onOk: () => handleLogout(),
                                                cancelText: 'No. Maybe later.',
                                                autoFocusButton: 'cancel',
                                                centered: true,
                                            })
                                        }}
                                    >
                                        Logout
                                    </Menu.Item>
                                </Menu>
                            }
                        >
                            <Avatar
                                shape="square"
                                size="small"
                                icon={<UserOutlined />}
                                style={{
                                    cursor: 'pointer',
                                }}
                            />
                        </Dropdown>
                    </Col>
                </Row>
            </div>
            <div
                style={{
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                }}
            >
                <div
                    style={{
                        padding: 24,
                    }}
                >
                    <Row justify="center" gutter={[24, 0]}>
                        <Col lg={10} md={6}>
                            <img src={logo} alt="" width="100%" height="auto" />
                        </Col>
                        <Col lg={6} md={6}>
                            <h1>Error 404</h1>
                            <h2>UH OH! You're lost.</h2>
                            <p>
                                The page you are looking for does not exist. How
                                you got here is a mystery. But you can click the
                                button below to go back to the homepage.
                            </p>
                            <Button
                                style={{
                                    backgroundColor: styles.primary,
                                    color: 'white',
                                    width: 100,
                                }}
                                size="large"
                                shape="round"
                                onClick={goToHome}
                            >
                                HOME
                            </Button>
                        </Col>
                    </Row>
                </div>
            </div>
        </div>
    )
}

export default PageNotFound
