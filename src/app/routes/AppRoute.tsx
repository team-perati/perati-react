import './index.css'
import { ReactNode, useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../store'
import { shallowEqual } from 'react-redux'
import { ProLayout } from '@ant-design/pro-components'
import logo from '../../assets/mainicon1280x654.png'

import {
    acRoutes,
    cashierRoutes,
    dispatcherRoutes,
    hrRoutes,
    itRoutes,
    protectedRoutes,
    viewerRoutes,
} from './index'
import {
    CloseOutlined,
    LeftOutlined,
    // LeftOutlined,
    LogoutOutlined,
    RightOutlined,
    // RightOutlined,
    UserOutlined,
} from '@ant-design/icons'
import {
    isLoggedIn,
    logout,
    setAuthState,
    updateUser,
} from '../redux/auth/auth.slice'
import {
    Avatar,
    Button,
    Col,
    Divider,
    Dropdown,
    Grid,
    Layout,
    Menu,
    Modal,
    notification,
    Row,
    Typography,
    Upload,
} from 'antd'
// import { payLoan } from '../redux/loans/loans.slice'
// import { Loan, LoanPayment } from '../../domain/entities/Loan'
// import moment from 'moment'
// import { randomId } from '../pages/utils'
// import { isDue } from '../pages/Member/loans/loanHelper'
import CreateTeamModal from '../pages/My/MyTeam/CreateTeamModal'
import ProtectedHeaderTitle, {
    TeamHeader,
} from './components/ProtectedHeaderTitle'
import { Steps } from 'intro.js-react'
import { uploadFile, UploadProp } from '../redux/cloud/cloud.action'
import { UploadChangeParam, UploadFile } from 'antd/lib/upload'
import { randomId } from '../pages/utils'
import { UploadTypeResponse } from '../../data/repositories/api/cloud.firebase'
import { getRouteName } from '../pages/Reports/MembersReceivableReport/helper'
import { MdSettings } from 'react-icons/md'
// import { MdSettings } from 'react-icons/md'
// import { Personnel } from '@/domain/entities/Transport'

const steps = [
    {
        element: '.onboard-step-1',
        title: `Your teams`,
        intro: `Here is your current active team. Also, you can select which team to activate by clicking the switch button.`,
        // position: 'center',
        // tooltipClass: 'next-primary',
    },
    {
        element: '.ant-layout-sider-children',
        title: `Side Panel`,
        intro: `Here you can easily navigate Shares, Team Settings, and other pages.`,
        position: 'left',
        // tooltipClass: 'next-primary',
    },
    {
        element: '.onboard-step-2',

        title: `Invite URL`,
        intro: `The Invite URL will be used by your members to join the team. Copy this and let them paste it to any browser of their choice.`,
        // position: 'left',
        // tooltipClass: 'next-primary',
    },
]
function AppRoute() {
    const { isLoggedInUser, user, activeTeam, styles } = useAppSelector(
        (state) => ({
            user: state.auth.user,
            isLoggedInUser: state?.auth?.isLoggedIn,
            activeTeam: state?.auth?.user?.activeTeam,
            styles: state.styles,
        }),
        shallowEqual
    )
    const [welcomeOnboarding, setWelcomeOnboarding] = useState(false)
    const [startOnboarding, setStartOnboarding] = useState(false)

    const location = useLocation()
    // const pages = [
    //     'Human Resource',
    //     'Payroll',
    //     'Vehicles',
    //     'Loans',
    //     'Shares',
    //     'Savings Accounts',
    //     'Member Ledger',
    //     'Expenses',
    //     'Content Manager',
    //     'Settings',
    //     'My Account',
    // ]
    useEffect(() => {
        if (!user.id) return
        // const search = location.search || ''

        // @ts-ignore
        // const myAccess = getPageAccess(user.role, pages)
        // if (!myAccess.includes(currentPage)) {
        //     if (myAccess.length >= 2) {
        //         const firstPage = myAccess[0]
        //         const found = protectedRoutes.find(
        //             (route) => route.name === firstPage
        //         )
        //         if (found) {
        //             navigate(`/teams/${activeTeam}${found.path}`)
        //             return
        //         }
        //     }
        //     navigate(`/settings/${user.id}`)
        // }
        if (isLoggedInUser && user.id && !activeTeam) {
            // navigate(`/team/${user.id}/onboard${search}`)
            return
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isLoggedInUser, activeTeam, user, location.hash])
    const [currentPage, setCurrentPage] = useState('My Team')
    const [currentKey, setCurrentKey] = useState('my-team')
    const { xs } = Grid.useBreakpoint()
    const [collapsed, setCollapsed] = useState(false)
    const navigate = useNavigate()
    const dispatch = useAppDispatch()
    const handleCloseKeys = (collapsed: boolean) => {
        // if (collapsed) {
        //     setOpenKeys([''])
        // } else {
        //     setOpenKeys(['reports'])
        // }
        setCollapsed(collapsed)

        if (collapsed) return
    }
    // const getPageAccess = (role: Personnel['role'], pages: string[]) => {
    //     // Define pages

    //     // Define role-based access
    //     let accessiblePages: any[] = ['My Account']

    //     switch (role) {
    //         case 'accounting_manager':
    //         case 'finance_officer':
    //             accessiblePages = ['Payroll', 'Expenses', 'Member Ledger']
    //             break

    //         case 'administrative_staff':
    //         case 'assistant':
    //         case 'secretary':
    //             accessiblePages = ['Human Resource', 'Vehicles', 'Settings']
    //             break

    //         case 'chairman':
    //         case 'general_manager':
    //             accessiblePages = pages // Full access
    //             break

    //         case 'data_analyst':
    //             accessiblePages = [
    //                 'Member Ledger',
    //                 'Loans',
    //                 'Shares',
    //                 'Savings Accounts',
    //             ]
    //             break

    //         case 'dispatcher':
    //         case 'ticketing_staff':
    //             accessiblePages = ['Vehicles']
    //             break

    //         case 'driver':
    //         case 'puj_operator':
    //             accessiblePages = []
    //             break

    //         case 'hr_manager':
    //             accessiblePages = ['Human Resource']
    //             break

    //         case 'it_support':
    //             accessiblePages = ['Settings', 'Content Manager']
    //             break

    //         case 'liason':
    //         case 'public_assistant_officer':
    //             accessiblePages = ['Loans', 'Savings Accounts']
    //             break

    //         case 'maintenance_staff':
    //         case 'mechanic':
    //         case 'washer':
    //             accessiblePages = ['Units']
    //             break

    //         case 'regular_member':
    //         case 'taxi_operator':
    //             accessiblePages = ['Loans', 'Shares', 'Savings Accounts']
    //             break

    //         default:
    //             accessiblePages = []
    //     }

    //     return [...accessiblePages, 'My Account']
    // }
    const handleLogout = async () => {
        // @ts-ignore
        await dispatch(logout())
        // navigate(`/login${search}`)

        navigate(`/login`, {
            replace: true,
        })
    }
    const handleChange = async (info: UploadChangeParam<UploadFile<any>>) => {
        if (info.file && info.file.type && !info.file.type.includes('text')) {
            notification.error({
                message: 'Text files only',
            })
            return
        }

        const uploadPayload: UploadProp = {
            folderName: `import/${activeTeam}`,
            fileName: `${info.file.name}?${randomId(15)}`,
            file: info.file,
            callback: (resp: { type: UploadTypeResponse; resp: any }) => {
                if (resp.type === 'success') {
                    notification.success({
                        message:
                            'Successfully uploaded file. Please wait while we import your data.',
                        duration: 10,
                    })
                }
            },
        }
        await uploadFile(uploadPayload)
        // // @ts-ignore
        // const file = new File([info.file], info.file.name, {
        //     type: info.file.type,
        // })

        // const reader = new FileReader()
        // reader.onload = async (e) => {
        //     const res: any = e?.target?.result
        //     if (!e.target) return
        //     if (!e.target.result) return
        //     const blob = new Blob([new Uint8Array(res)], {
        //         type: file.type,
        //     })

        // }
        // reader.readAsArrayBuffer(file)
    }

    const handleNavigate = (item: any) => {
        const { path } = item
        setCurrentPage(item.name)
        setCurrentKey(item.key)
        if (location.pathname.includes(path) && path !== '/') return
        navigate(`/teams/${activeTeam}${path}`)
        if (xs) {
            handleCloseKeys(true)
        }
    }
    const handleExitOnboarding = (exitNumber: number) => {}
    const handleChangeStep = (step: number) => {
        if (step === 2) {
            setCollapsed(true)
        }
    }
    const handleStartOnboarding = () => {
        if (xs) {
            setCollapsed(false)
        }
        setStartOnboarding(true)
        setWelcomeOnboarding(false)
    }

    const handleCloseWelcomeMessage = () => {
        dispatch(
            updateUser({
                dontShowWelcomeMessage: true,
                id: user.id as string,
            })
        )
        setWelcomeOnboarding(false)
        setStartOnboarding(false)
    }

    const handleWelcomeCancel = () => {
        setWelcomeOnboarding(false)
    }

    useEffect(() => {
        // dispatch(getAllMemberLoans())
        // dispatch(getSystemConfig())
        dispatch(
            isLoggedIn(async (callback) => {
                if (!callback) {
                    handleLogout()
                    return
                }
                dispatch(
                    setAuthState({
                        user: callback,
                    })
                )
                // navigate(`/teams/${callback.activeTeam}`, {
                //     replace: true,
                // })
            })
        )
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    // useEffect(() => {
    //     if (!isLoggedInUser) return
    //     if (!user.dontShowWelcomeMessage) {
    //         setCollapsed(false)
    //         // setWelcomeOnboarding(true)
    //         setStartOnboarding(false)
    //     }
    // }, [isLoggedInUser, user])

    useEffect(() => {
        // if (xs && !collapsed) {
        // if (collapsed) return
        if (xs) {
            setCollapsed(true)
        }

        
        // }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [xs])

    useEffect(() => {
        if(collapsed) return
        setTimeout(() => {
            const el = document.getElementsByClassName('ant-drawer-mask')
    // eslint-disable-next-line no-console
            console.log(el);
            
            if (el[0]) {
                const mask = el[0]
                mask.addEventListener(
                    'click',
                    () => {
                        setCollapsed(true)
                    },
                    false
                )
            }
        }, 500)
    }, [collapsed])

    useEffect(() => {
        let path = getRouteName()
        // const routePath = protectedRoutes.find((route) => route.key === path)
        // let name = path
        // if (routePath) name = routePath.name || 'My Team'
        // if (!path) path = 'my-team'
        setCurrentKey(path)
        setCurrentPage(path)
    }, [])
    // eslint-disable-next-line no-console
    console.log(getRouteName());
    
    return (
        <div
            style={{
                height: '100vh',
            }}
        >
            {welcomeOnboarding && (
                <Modal
                    width={700}
                    open
                    onCancel={handleWelcomeCancel}
                    centered
                    footer={null}
                    closeIcon={
                        <CloseOutlined
                            style={{
                                color: '#007BFF',
                                fontWeight: 'bold',
                                fontSize: 18,
                            }}
                        />
                    }
                >
                    <div
                        style={{
                            textAlign: 'center',
                            padding: xs ? '45px 0 12px' : '45px 0 12px',
                        }}
                    >
                        <Typography.Title>Welcome</Typography.Title>
                        <Typography.Paragraph
                            style={{
                                fontSize: 'larger',
                            }}
                        >
                            {`We'd love to show you around. It'll be fast, promise. You'll see where useful features are, explore our guide or jump right into your dashboard.`}
                        </Typography.Paragraph>
                        <br />

                        <Button
                            size="large"
                            shape={'round'}
                            style={{
                                marginBottom: 14,
                                backgroundColor: styles.primary,
                                color: '#fff',
                            }}
                            onClick={handleStartOnboarding}
                        >
                            Let&apos;s get started
                        </Button>
                        <br />
                        <Button type="link" onClick={handleCloseWelcomeMessage}>
                            I don&apos;t need help
                        </Button>
                    </div>
                </Modal>
            )}
            {/* <Hints hints={hints} enabled={startOnboarding} /> */}
            {startOnboarding && (
                <Steps
                    steps={steps}
                    initialStep={0}
                    enabled
                    onExit={handleExitOnboarding}
                    onComplete={handleCloseWelcomeMessage}
                    onChange={handleChangeStep}
                    options={{
                        showStepNumbers: true,
                        keyboardNavigation: true,
                        showBullets: false,
                        buttonClass: 'ant-btn',
                        stepNumbersOfLabel: '/',
                    }}
                />
            )}
            <ProLayout
                id={'protectedRouteLayout'}
                // pathname={location.pathname}
                title={currentPage}
                layout="mix"
                activeKey={currentKey}
                location={{
                    pathname: location.pathname,
                }}
                menuProps={{
                    style: {
                        fontWeight: 500,
                        lineHeight: 0,
                    },
                    activeKey: currentKey,
                    rootClassName: 'protected-menu',
                }}
                collapsedButtonRender={() => {
                    return (
                        <div
                            style={{
                                top: "50%",
                                right: 0,
                                height: 50,
                                zIndex: 999999,
                                position: 'absolute',
                                // backgroundColor: '#d4d4d4',
                                width: '100%'
                            }}
                        >
                            
                            <Row justify={'end'}>
                                <Col>
                                    <Button onClick={() => setCollapsed(!collapsed)} type='text' style={{marginRight: -15, padding: 0, width: 50, height: 50, backgroundColor: '#f1f1f1', borderRadius: "50%"}}>
                                        {collapsed ? (
                                            <RightOutlined
                                                style={{
                                                    color: styles.primary,
                                                    fontSize: 24,
                                                }}
                                            />
                                        ) : (
                                            <LeftOutlined
                                                style={{
                                                    color: styles.primary,
                                                    fontSize: 24,
                                                }}
                                            />
                                        )}
                                    </Button>
                                </Col>
                            </Row>
                        </div>
                    )
                }}
                onCollapse={(val) => setCollapsed(val) }
                collapsed={collapsed}
                // @ts-ignore
                menuDataRender={() => {
                    // if (isViewer) {
                    //     return viewerRoutes
                    // }
                    const routes = [...protectedRoutes]
                    // @ts-ignore
                    // const myAccess = getPageAccess(user.role, pages)
                    // @ts-ignore
                    if (user.role === 'general_manager') return routes
                    // @ts-ignore
                    if (user.role === 'chairman') return routes
                    // @ts-ignore
                    if (user.role === 'hr_manager') return hrRoutes
                    // @ts-ignore
                    if (user.role === 'accounting_manager') return acRoutes
                    // @ts-ignore
                    if (user.role === 'it_support') return itRoutes
                    // @ts-ignore
                    if (user.role === 'dispatcher') return dispatcherRoutes
                    // @ts-ignore
                    if (user.role === 'cashier') return cashierRoutes

                    return viewerRoutes
                }}
                
                menuItemRender={(item: any, dom: ReactNode) => {
                    if (item.key === 'managedata') {
                        return (
                            <Upload
                                customRequest={() => null}
                                onChange={handleChange}
                                showUploadList={false}
                                multiple={false}
                                maxCount={1}
                                iconRender={() => dom}
                                accept=".txt"
                            >
                                <Button
                                    className={
                                        item.key !== currentKey
                                            ? 'menu-hover'
                                            : ''
                                    }
                                    style={{
                                        position: 'absolute',
                                        width: '100%',
                                        top: 0,
                                        left: 0,
                                        backgroundColor: 'transparent',
                                        border: 'none',
                                        fontWeight: 500,
                                    }}
                                    type="text"
                                >
                                    {dom}
                                </Button>
                            </Upload>
                        )
                    }
                    return (
                        <Typography.Text
                            className={
                                item.key !== currentKey ? 'menu-hover' : ''
                            }
                            style={{
                                color:
                                    item.key === currentKey
                                        ? '#fff'
                                        : undefined,
                            }}
                            onClick={() => handleNavigate(item)}
                        >
                            {dom}
                        </Typography.Text>
                    )
                }}
                // onCollapse={handleCloseKeys}
                contentStyle={{
                    margin: 0,
                    padding: 0,
                }}
                logo={<img src={logo} style={{ height: 28 }} alt="" />}
                headerTitleRender={(logoNode: any, _title: any, props: any) => (
                    <ProtectedHeaderTitle />
                )}
                // headerContentRender={() =>
                //     xs && <TeamHeader sizeLevel={5} withAvatar={false} />
                // }
                // menuRender={(props, dom) => {
                //     console.log(props)
                //     return <div>{dom}</div>
                // }}
                menuExtraRender={() => {
                    return xs ? (
                        <Row justify="start">
                            <div style={{ padding: '10px 0' }}>
                                {xs && <TeamHeader sizeLevel={5} />}
                            </div>
                            <Divider
                                style={{ marginTop: 0, marginBottom: 6 }}
                            />
                        </Row>
                    ) : null
                }}
                rightContentRender={() => (
                    <Dropdown
                        trigger={['click']}
                        overlay={
                            <Menu>
                                <Menu.Item
                                    key="my-account-settings"
                                    icon={<MdSettings />}
                                    onClick={() => {
                                        navigate(`/settings/${user.id}`, {
                                            replace: true,
                                        })
                                    }}
                                >
                                    My Account
                                </Menu.Item>
                                <Menu.Item
                                    icon={<LogoutOutlined />}
                                    onClick={() => {
                                        handleLogout()
                                    }}
                                    key="logout"
                                >
                                    Logout
                                </Menu.Item>
                            </Menu>
                        }
                    >
                        <Row gutter={[6, 6]}>
                            <Col>
                                <Typography.Text>
                                    Hello,{' '}
                                    <Typography.Text
                                        style={{
                                            fontWeight: 'bolder',
                                        }}
                                    >
                                        {user?.firstName || user?.displayName}
                                    </Typography.Text>
                                </Typography.Text>
                            </Col>
                            <Col>
                                <Avatar
                                    icon={<UserOutlined />}
                                    style={{
                                        cursor: 'pointer',
                                    }}
                                />
                            </Col>
                        </Row>
                    </Dropdown>
                )}
                breadcrumbRender={false}
            >
                <div className="main-layout-content">
                    <div>
                        <Layout>
                            <Outlet />
                        </Layout>
                    </div>
                </div>
                <CreateTeamModal />
            </ProLayout>
        </div>
    )
}

export default AppRoute
