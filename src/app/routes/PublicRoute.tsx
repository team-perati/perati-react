import React, { useEffect } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { Layout, message } from 'antd'
import { useAppDispatch, useAppSelector } from '../store'
import { shallowEqual } from 'react-redux'
import { isLoggedIn } from '../redux/auth/auth.slice'

const PublicRoute = () => {
    const dispatch = useAppDispatch()
    const { loggedIn, user, errMessage, activeTeam } = useAppSelector(
        (state) => ({
            loggedIn: state.auth.isLoggedIn,
            user: state.auth.user,
            errMessage: state.auth.errMessage,
            activeTeam: state.auth.user.activeTeam,
        }),
        shallowEqual
    )

    const navigate = useNavigate()
    useEffect(() => {
        dispatch(isLoggedIn())
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    useEffect(() => {
        if (loggedIn) {
            navigate(`/teams/${activeTeam}`)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [loggedIn, user])
    useEffect(() => {
        if (errMessage) {
            message.error(errMessage)
        }
    }, [errMessage])
    useEffect(() => {
        if (!loggedIn) {
            navigate('/login')
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [loggedIn])
    return (
        <Layout
            style={{
                height: '100vh',
                width: '100vw',
            }}
        >
            <Outlet />
        </Layout>
    )
}

export default PublicRoute
