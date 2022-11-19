import './index.css'
import { ReactNode, useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../store'
import { shallowEqual } from 'react-redux'
import { ProLayout } from '@ant-design/pro-components'
import logo from '../../assets/mainicon1280x654.png'

import { protectedRoutes } from './index'
import {
    CloseOutlined,
    LeftOutlined,
    LogoutOutlined,
    RightOutlined,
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
        // position: 'center',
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
function ProtectedRoute() {
    const { isLoggedInUser, user, activeTeam, styles } = useAppSelector(
        (state) => ({
            user: state.auth.user,
            isLoggedInUser: state.auth.isLoggedIn,
            activeTeam: state.auth.user.activeTeam,
            styles: state.styles,
        }),
        shallowEqual
    )
    const [welcomeOnboarding, setWelcomeOnboarding] = useState(false)
    const [startOnboarding, setStartOnboarding] = useState(false)

    useEffect(() => {
        const search = location.search || ''
        if (isLoggedInUser && user.id && !activeTeam) {
            navigate(`/team/${user.id}/onboard${search}`)
            return
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isLoggedInUser, activeTeam, user.id])
    const [currentPage, setCurrentPage] = useState('My Team')
    const { xs } = Grid.useBreakpoint()
    const [collapsed, setCollapsed] = useState(false)
    const navigate = useNavigate()
    const location = useLocation()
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

    const handleLogout = async () => {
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
        if (location.pathname.includes(path) && path !== '/') return
        navigate(`/teams/${activeTeam}${path}`)
        if (xs) {
            handleCloseKeys(true)
        }
    }
    const handleExitOnboarding = (exitNumber: number) => {}

    const handleStartOnboarding = () => {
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
                console.log(callback)
                if (!callback) {
                    navigate(`/login`)
                    return
                }
                await dispatch(
                    setAuthState({
                        user: callback,
                        isLoggedIn: true,
                    })
                )
                // navigate(`/teams/${callback.activeTeam}`, {
                //     replace: true,
                // })
            })
        )
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    useEffect(() => {
        if (!isLoggedInUser) return
        if (!user.dontShowWelcomeMessage) {
            setWelcomeOnboarding(true)
            setStartOnboarding(false)
        }
    }, [isLoggedInUser, user.dontShowWelcomeMessage])

    useEffect(() => {
        // if (xs && !collapsed) {
        if (collapsed) return
        if (!xs) return

        setTimeout(() => {
            const el = document.getElementsByClassName('ant-drawer-mask')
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
        // }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [collapsed, xs])

    return (
        <div
            style={{
                height: '100vh',
            }}
        >
            <Modal
                width={700}
                open={welcomeOnboarding}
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
            {/* <Hints hints={hints} enabled={startOnboarding} /> */}
            <Steps
                steps={steps}
                initialStep={0}
                enabled={startOnboarding}
                onExit={handleExitOnboarding}
                onComplete={handleCloseWelcomeMessage}
                options={{
                    showStepNumbers: true,
                    keyboardNavigation: true,
                    showBullets: false,
                    buttonClass: 'ant-btn',
                    stepNumbersOfLabel: '/',
                }}
            />
            <ProLayout
                id={'protectedRouteLayout'}
                // pathname={location.pathname}
                title={currentPage}
                layout="mix"
                location={{
                    pathname: location.pathname,
                }}
                menuProps={{
                    style: {
                        fontWeight: 500,
                        lineHeight: 0,
                    },
                }}
                collapsedButtonRender={() => {
                    return (
                        <div
                            style={{
                                bottom: 0,
                                height: 45,
                                width: '100%',
                                zIndex: 9999,

                                backgroundColor: '#fff',
                                borderRight: '1px solid #efefef',
                                border: xs ? '1px solid #efefef' : undefined,
                            }}
                        >
                            <Row
                                justify="center"
                                align="middle"
                                style={{
                                    borderRight: '1px solid #efefef',
                                    height: '100%',
                                }}
                            >
                                <Col onClick={() => setCollapsed(!collapsed)}>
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
                                </Col>
                            </Row>
                        </div>
                    )
                }}
                collapsed={collapsed}
                menuDataRender={() => {
                    const routes = [...protectedRoutes]
                    if (user.type === 'staff') {
                        const registerIdx = routes.findIndex(
                            (route: any) => route.key === 'register'
                        )
                        if (registerIdx !== -1) {
                            routes.splice(registerIdx, 1)
                        }
                        const settingsIdx = routes.findIndex(
                            (route: any) => route.key === 'settings'
                        )
                        if (settingsIdx !== -1) {
                            routes.splice(settingsIdx, 1)
                        }
                    }
                    if (user.type !== 'superadmin') {
                        const managedataIdx = routes.findIndex(
                            (route: any) => route.key === 'managedata'
                        )
                        if (managedataIdx !== -1) {
                            routes.splice(managedataIdx, 1)
                        }
                        // const settingsIdx = routes.findIndex(
                        //     (route: any) => route.key === 'settings'
                        // )
                        // if (settingsIdx !== -1) {
                        //     routes.splice(settingsIdx, 1)
                        // }
                    }
                    return routes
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
                        <Typography.Text onClick={() => handleNavigate(item)}>
                            {dom}
                        </Typography.Text>
                    )
                }}
                onCollapse={handleCloseKeys}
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
                        <Row justify="center">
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
                                    icon={<LogoutOutlined />}
                                    onClick={() => {
                                        handleLogout()
                                        // const title =
                                        //     'Are you sure you want to logout?'

                                        // Modal.confirm({
                                        //     title,
                                        //     okText: 'Yes',
                                        //     onOk: () => handleLogout(),
                                        //     cancelText: 'Cancel',
                                        //     autoFocusButton: 'cancel',
                                        //     centered: true,
                                        //     okButtonProps: {
                                        //         style: {
                                        //             backgroundColor:
                                        //                 styles.primary,
                                        //         },
                                        //     },
                                        //     cancelButtonProps: {
                                        //         type: 'default',
                                        //     },
                                        //     bodyStyle: {
                                        //         padding: xs
                                        //             ? '32px 12px'
                                        //             : undefined,
                                        //     },
                                        // })
                                    }}
                                >
                                    Logout
                                </Menu.Item>
                            </Menu>
                        }
                    >
                        <Avatar
                            icon={<UserOutlined />}
                            style={{
                                cursor: 'pointer',
                            }}
                        />
                    </Dropdown>
                    // <Row gutter={[12, 0]}>
                    //     {!xs && (
                    //         <Col>
                    //             Hello,{' '}
                    //             <Typography.Text
                    //                 style={{ fontWeight: 'bolder' }}
                    //             >
                    //                 {user.email}!
                    //             </Typography.Text>
                    //         </Col>
                    //     )}
                    //     <Col>
                    //         <Dropdown
                    //             trigger={['click']}
                    //             overlay={
                    //                 <Menu>
                    //                     <Menu.Item
                    //                         icon={<LogoutOutlined />}
                    //                         onClick={() => {
                    //                             handleLogout()
                    //                             // const title =
                    //                             //     'Are you sure you want to logout?'

                    //                             // Modal.confirm({
                    //                             //     title,
                    //                             //     okText: 'Yes',
                    //                             //     onOk: () => handleLogout(),
                    //                             //     cancelText: 'Cancel',
                    //                             //     autoFocusButton: 'cancel',
                    //                             //     centered: true,
                    //                             //     okButtonProps: {
                    //                             //         style: {
                    //                             //             backgroundColor:
                    //                             //                 styles.primary,
                    //                             //         },
                    //                             //     },
                    //                             //     cancelButtonProps: {
                    //                             //         type: 'default',
                    //                             //     },
                    //                             //     bodyStyle: {
                    //                             //         padding: xs
                    //                             //             ? '32px 12px'
                    //                             //             : undefined,
                    //                             //     },
                    //                             // })
                    //                         }}
                    //                     >
                    //                         Logout
                    //                     </Menu.Item>
                    //                 </Menu>
                    //             }
                    //         >
                    //             <Avatar
                    //                 shape="square"
                    //                 size="small"
                    //                 icon={<UserOutlined />}
                    //                 style={{
                    //                     cursor: 'pointer',
                    //                 }}
                    //             />
                    //         </Dropdown>
                    //     </Col>
                    // </Row>
                )}
                breadcrumbRender={false}
            >
                <div className="main-layout-content">
                    <div
                        style={{
                            backgroundColor: '#ffff',
                        }}
                    >
                        <Layout className="wrapper-layout-content">
                            <Outlet />
                        </Layout>
                    </div>
                </div>
                <CreateTeamModal />
            </ProLayout>
        </div>
    )
}

export default ProtectedRoute
