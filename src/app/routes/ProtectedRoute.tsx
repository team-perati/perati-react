import './index.css'
import { ReactNode, useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../store'
import { shallowEqual } from 'react-redux'
import { ProLayout } from '@ant-design/pro-components'
import logo from '../../assets/mainicon1280x654.png'

import { protectedRoutes } from './index'
import {
    LeftOutlined,
    LogoutOutlined,
    RightOutlined,
    UserOutlined,
} from '@ant-design/icons'
import { isLoggedIn, logout, setAuthState } from '../redux/auth/auth.slice'
import {
    Avatar,
    Col,
    Dropdown,
    Grid,
    Layout,
    Menu,
    Modal,
    Row,
    Typography,
} from 'antd'
// import { payLoan } from '../redux/loans/loans.slice'
// import { Loan, LoanPayment } from '../../domain/entities/Loan'
// import moment from 'moment'
// import { randomId } from '../pages/utils'
// import { isDue } from '../pages/Member/loans/loanHelper'
import CreateTeamModal from '../pages/My/MyTeam/CreateTeamModal'
import ProtectedHeaderTitle from './components/ProtectedHeaderTitle'
import { getMyTeams, getTeamMemberPermission } from '../redux/team/team.action'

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
    // const [, setOpenKeys] = useState(['reports'])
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
    }

    const handleLogout = () => {
        dispatch(
            logout(() => {
                navigate('/login')
            })
        )
    }

    // const handleNavigate = (item: any) => {
    //     if (item.key === 'logout') {
    //         handleLogout()
    //         return
    //     }
    //     navigate(`/teams/${activeTeam}${item.path}`)
    // }

    // const handleChange = (info: any) => {
    //     const reader = new FileReader()
    //     reader.onload = (event) => {
    //         const res: any = event?.target?.result

    //         const resp = window.confirm(
    //             'This will replace all the data inside the system! Hope you know what you are doing!'
    //         )
    //         if (!resp) {
    //             info.fileList = []
    //             return
    //         }
    //         const response = importData(res)
    //         if (response === 'data-exists') {
    //             message.error(
    //                 'There is an existing data available in storage. Please remove, then import again.',
    //                 10
    //             )
    //             return
    //         }
    //         message.success(
    //             'Successfully imported data. Please do a quick refresh.',
    //             10
    //         )
    //     } // desired file content
    //     reader.readAsText(info.fileList[0].originFileObj)
    // }

    // const handleConfirm = () => {
    //     const data = exportData()
    //     const a = document.createElement('a')
    //     const file = new Blob([JSON.stringify(data)], {
    //         type: 'text/plain;charset=utf-8',
    //     })
    //     a.href = URL.createObjectURL(file)
    //     a.download = 'hello.txt'
    //     a.click()
    // }

    // const handleLoanPenalties = () => {
    //     loans.forEach((ln: Loan) => {
    //         if (!ln.loanPenalty) return
    //         if (!isDue(ln.due)) return
    //         const loan = {
    //             ...ln,
    //         }
    //         if (loan.payback === 'monthly') {
    //             // while (isDue(date)) {
    //             const latestPay = loan.payments[loan.payments.length - 1]
    //             if (latestPay) {
    //                 // const newDue = moment.unix(loan.due).add(1, 'month').unix()
    //                 const interestRate = loan.interest / 100
    //                 const penalty = interestRate * latestPay.endingBalance
    //                 const newPay: LoanPayment = {
    //                     endingBalance: latestPay.endingBalance,
    //                     beginningBalance: latestPay.endingBalance,
    //                     principal: 0,
    //                     interest: penalty,
    //                     amountPaid: 0,
    //                     creation: loan.due,
    //                     modified: moment().unix(),
    //                     modifiedBy: 'system',
    //                     id: randomId(10),
    //                     paidPendingInterest: 0,
    //                     due: loan.due,
    //                     pendingInterest: loan.pendingInterest,
    //                     currentInterest: loan.pendingInterest + penalty,
    //                     loanPenalty: loan.loanPenalty,
    //                     isRemoved: false,
    //                 }

    //                 // dispatch(
    //                 //     payLoan({
    //                 //         loanId: loan.id,
    //                 //         payment: newPay,
    //                 //     })
    //                 // )
    //             }
    //         }
    //     })
    // }

    const handleNavigate = (path: string) => {
        if (location.pathname.includes(path) && path !== '/') return
        navigate(`/teams/${activeTeam}${path}`)
        if (xs) {
            handleCloseKeys(true)
        }
    }

    // useEffect(() => {
    //     // handleLoanPenalties()
    //     const time = setTimeout(() => {
    //         dispatch(getSystemConfig())
    //     }, 1000)
    //     return () => clearTimeout(time)
    //     // eslint-disable-next-line react-hooks/exhaustive-deps
    // }, [loans])

    useEffect(() => {
        // dispatch(getAllMemberLoans())
        // dispatch(getSystemConfig())
        if (isLoggedInUser) return
        isLoggedIn(async (callback) => {
            const search = location.search || ''
            if (!callback) {
                navigate(`/${search}`)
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
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isLoggedInUser])

    useEffect(() => {
        if (!isLoggedInUser) return

        dispatch(getMyTeams(user.myTeams))
        dispatch(
            getTeamMemberPermission({
                partnerCode: user.activeTeam,
                memberId: user.id as string,
            })
        )
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isLoggedInUser, user.myTeams])

    return (
        <div
            style={{
                height: '100vh',
            }}
        >
            {!collapsed && (
                <div
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        zIndex: 1001,
                    }}
                    onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        setCollapsed(true)
                    }}
                />
            )}
            <ProLayout
                style={{
                    zIndex: 1002,
                }}
                id={'protectedRouteLayout'}
                // pathname={location.pathname}
                title="protectedRouteLayout"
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
                                // zIndex: 9999,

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
                    return (
                        <Typography.Text
                            onClick={() => handleNavigate(item.path)}
                        >
                            {dom}
                        </Typography.Text>
                    )
                    // if (collapsed) {
                    //     item.onClick = () => handleNavigate(item)
                    //     // return item.icon
                    //     return null
                    // }
                    // if (item.key === 'import') {
                    //     return (
                    //         <Upload
                    //             customRequest={() => null}
                    //             onChange={handleChange}
                    //             showUploadList={false}
                    //         >
                    //             <span
                    //                 style={{
                    //                     fontSize: 16,
                    //                     color: 'white',
                    //                     opacity: 0.8,
                    //                 }}
                    //             >
                    //                 {dom}
                    //             </span>
                    //         </Upload>
                    //     )
                    // }

                    // if (item.key === 'export') {
                    //     return (
                    //         <Menu.Item
                    //             onClick={handleConfirm}
                    //             icon={item.icon}
                    //             style={{ padding: 0 }}
                    //         >
                    //             {item.name}
                    //         </Menu.Item>
                    //     )
                    // }

                    // return (
                    //     <Menu.Item
                    //         onClick={() => handleNavigate(item)}
                    //         icon={item.icon}
                    //         style={{
                    //             padding: 0,
                    //             backgroundColor: 'transparent',
                    //             borderBottom: '1px solid #efefef',
                    //             borderRadius: 0,
                    //         }}
                    //     >
                    //         {item.name}
                    //     </Menu.Item>
                    // )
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
                menuRender={(props, dom) => {
                    return (
                        <div
                            style={{
                                zIndex: 9999999,
                            }}
                        >
                            {dom}
                        </div>
                    )
                }}
                rightContentRender={() => (
                    <Row gutter={[12, 12]}>
                        <Col>
                            Hello,{' '}
                            <Typography.Text style={{ fontWeight: 'bolder' }}>
                                {user.email}!
                            </Typography.Text>
                        </Col>
                        <Col>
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
                                                    cancelText:
                                                        'No. Maybe later.',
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
