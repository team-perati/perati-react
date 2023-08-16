import { useEffect } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Grid, message } from 'antd'
import { useAppDispatch, useAppSelector } from '../store'
import { shallowEqual } from 'react-redux'
import { isLoggedIn, setAuthState } from '../redux/auth/auth.slice'
import { Helmet } from 'react-helmet'
import PeratiHeader from '../pages/Home/PeratiLandingPage/PeratiHeader'
import ClientHeader from '../pages/Home/ClientLandingPage/ClientHeader'
import { Footer20DataSource } from '../pages/Home/ClientLandingPage/data.source'
import Footer2 from '../pages/Home/ClientLandingPage/Footer2'
import { getTeam } from '../redux/team/team.action'
import { updateTeamState } from '../redux/team/team.slice'

const PublicRoute = () => {
    const split = window.location.hostname.split('.')
    const hostName = split[0]
    const isCompany = hostName !== 'perati'
    const { xs } = Grid.useBreakpoint()
    const location = useLocation()

    const { loggedIn, user, errMessage, activeTeam } = useAppSelector(
        (state) => ({
            loggedIn: state.auth.isLoggedIn,
            user: state.auth.user,
            errMessage: state.auth.errMessage,
            activeTeam:
                state.auth.user.activeTeam ||
                state.auth.user.myTeams[state.auth.user.myTeams.length - 1],
        }),
        shallowEqual
    )
    const navigate = useNavigate()
    // const location = useLocation()
    const dispatch = useAppDispatch()
    useEffect(() => {
        dispatch(
            isLoggedIn(async (callback) => {
                if (!callback) return
                await dispatch(
                    setAuthState({
                        user: callback,
                        isLoggedIn: true,
                    })
                )
                // eslint-disable-next-line no-console
                console.log(callback)

                if (!callback.activeTeam) return
                navigate(
                    `/teams/${callback.activeTeam || callback.partnerCode}`,
                    {
                        replace: true,
                    }
                )
            })
        )
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
    useEffect(() => {
        if (loggedIn && activeTeam) {
            // const search = location.search || ''
            // const queryParamsString = location.search.substring(1), // remove the "?" at the start
            //     searchParams = new URLSearchParams(queryParamsString),
            //     partnerCode = searchParams.get('partnerCode'),
            //     invitedBy = searchParams.get('invitedBy')
            // if (invitedBy && partnerCode) {
            //     navigate(`/invite/${partnerCode}${search}`, {
            //         replace: true,
            //     })
            //     return
            // }
            if (activeTeam) {
                navigate(`/teams/${activeTeam}`, {
                    replace: true,
                })
                return
            }
            navigate(`/team/${user.id}/onboard`)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [loggedIn, user, activeTeam])
    useEffect(() => {
        if (errMessage) {
            message.error(errMessage)
        }
    }, [errMessage])

    //   const split = window.location.hostname.split('.')
    const host = split[0]
    useEffect(() => {
        if (!isCompany) return
        const getTeamData = async () => {
            // const queryParamsString = location.search.substring(1), // remove the "?" at the start
            //     searchParams = new URLSearchParams(queryParamsString),
            //     partnerCode = searchParams.get('partnerCode')
            // invitedBy = searchParams.get('invitedBy')

            const teamData = await getTeam(host)
            // eslint-disable-next-line no-console
            console.log(teamData)

            dispatch(
                updateTeamState({
                    selectedTeamData: teamData,
                })
            )
            // setInviter(teamData)
        }
        getTeamData()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isCompany])

    // useEffect(() => {
    //     if (!loggedIn && location.pathname === '/') {
    //         const search = location.search || ''
    //         navigate(`/login${search}`)
    //     }
    //     // eslint-disable-next-line react-hooks/exhaustive-deps
    // }, [loggedIn])
    return (
        <div
            style={{
                position: 'relative',
                height: '100vh',
                width: '100vw',
            }}
        >
            <Helmet>
                <meta charSet="utf-8" />
                <title>Perati</title>
                <meta name="twitter:title" content="Perati" />
                <meta property="og:title" content="Perati" />
                <meta property="og:site_name" content="Perati" />

                <meta
                    name="description"
                    content="The best way to manage your cooperative in one place"
                />
                <meta
                    property="og:description"
                    content="The best way to manage your cooperative in one place"
                />
                <meta
                    name="twitter:card"
                    content="The best way to manage your cooperative in one place"
                />
                <meta
                    name="twitter:description"
                    content="The best way to manage your cooperative in one place"
                />

                <meta
                    name="twitter:image"
                    content="https://firebasestorage.googleapis.com/v0/b/perati-a2725.appspot.com/o/perati2.png?alt=media&token=419c602f-d1f6-4860-a702-7af0e4ec27d7"
                />
                <meta
                    property="og:image"
                    content="https://firebasestorage.googleapis.com/v0/b/perati-a2725.appspot.com/o/perati2.png?alt=media&token=419c602f-d1f6-4860-a702-7af0e4ec27d7"
                />
                <meta
                    property="og:url"
                    content="https://firebasestorage.googleapis.com/v0/b/perati-a2725.appspot.com/o/perati2.png?alt=media&token=419c602f-d1f6-4860-a702-7af0e4ec27d7"
                />
                {/* <meta property="og:locale" content="en_US" /> */}
                {/* <meta property="og:type" content="article" /> */}
                {/* <meta property="fb:app_id" content="ID_APP_FACEBOOK" /> */}
            </Helmet>
            {!isCompany && <PeratiHeader isMobile={xs || false} />}
            {isCompany && <ClientHeader isMobile={xs} />}
            <div
                style={{
                    position: 'relative',
                    overflowY: 'auto',
                    top: 80,
                    height:
                        location.pathname !== '/'
                            ? 'calc(100% - 80px - 80px)'
                            : 'calc(100% - 80px)',
                    backgroundColor: 'white',
                }}
            >
                <Outlet />
            </div>

            {location.pathname !== '/' && (
                <div
                    style={{
                        position: 'absolute',
                        width: '100%',
                        bottom: 0,
                        borderTop: '1px solid #ebedee',
                    }}
                >
                    <Footer2 dataSource={Footer20DataSource} isMobile={xs} />
                </div>
            )}
        </div>
    )
}

export default PublicRoute
