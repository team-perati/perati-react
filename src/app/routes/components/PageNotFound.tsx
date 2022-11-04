import { Button, Col, Row } from 'antd'
import '../index.css'
import logo from '../../../assets/404.jpg'
import { shallowEqual } from 'react-redux'
import { useAppSelector } from '../../store'
import { useNavigate } from 'react-router-dom'
const PageNotFound = () => {
    const navigate = useNavigate()
    const { isLoggedIn, activeTeam } = useAppSelector(
        (state) => ({
            activeTeam: state.auth.user.activeTeam,
            isLoggedIn: state.auth.isLoggedIn,
        }),
        shallowEqual
    )

    const goToHome = () => {
        if (isLoggedIn) return navigate(`/teams/${activeTeam}`)
        navigate('login')
    }

    return (
        <div
            style={{
                height: '100vh',
                width: '100vw',
                display: 'flex',
                alignItems: 'center',
                padding: 24,
            }}
        >
            <Row align="middle" justify="center">
                <Col lg={10} md={6}>
                    <img src={logo} alt="" width="100%" height="auto" />
                </Col>
                <Col lg={6} md={6}>
                    <h1>Error 404</h1>
                    <h2>UH OH! You're lost.</h2>
                    <p>
                        The page you are looking for does not exist. How you got
                        here is a mystery. But you can click the button below to
                        go back to the homepage.
                    </p>
                    <Button
                        style={{
                            backgroundColor: '#1379aa',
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
    )
}

export default PageNotFound
