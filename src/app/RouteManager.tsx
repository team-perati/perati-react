import { RouterProvider, createBrowserRouter } from 'react-router-dom'
// import { Switch } from 'react-router'
// import ProtectedRoute from './routes/ProtectedRoute'
import Login from './pages/Login/Login'
// import MemberContainer from './pages/Member/MemberContainer'
// import SettingsContainer from './pages/Settings/SettingsContainer'
// import ReportContainer from './pages/Reports/ReportContainer'
// import AddMember, { getRoleValue } from './pages/Member/AddMember'
// import UpdateMember from './pages/Member/UpdateMember'
// import ViewMemberLoans from './pages/Member/loans/ViewMemberLoans'
// import SettingsContainer from './pages/Settings/SettingsContainer'
// import ExpensesContainer from './pages/Expenses/ExpensesContainer'
// import { isLoggedIn } from './redux/auth/auth.slice'
// import { useAppDispatch } from './store'
// import UserRegister from './pages/Register/Registeration'
// import MyTeam from './pages/My/MyTeam'
import Invite from './pages/Invite/Invite'
// import SharesContainer from './pages/Shares/SharesContainer'
// import OnboardTeam from './pages/My/OnboardTeam'
// import LoansContainer from './pages/Reports/Loans/LoansContainer'
// import MembersReceivableContainer from './pages/Reports/MembersReceivableReport/MembersReceivableContainer'
// import BorrowersContainer from './pages/Borrowers/BorrowersContainer'
// import PaymentContainer from './pages/Borrowers/Payments/BorrowerPaymentContainer'
import ForgotPage from './pages/ForgotPasword/ForgotPage'
// import PayLoan from './pages/Member/loans/components/PayLoan'
// import DashboardLayout from './pages/Dashboard/DashboardLayout'
// import SavingsContainer from './pages/Savings/SavingsContainer'
import LandingHome from './pages/Home/LandingHome'
// import Branch from './pages/Settings/components/Branch'
// import TextBlast from './pages/Settings/components/TextBlast'
// import VehiclesDriversContainer from './pages/VehiclesDriver/VehiclesDriverContainer'
// import Vehicle from './pages/VehiclesDriver/Vehicle'
// import Driver from './pages/VehiclesDriver/Driver'
// import PersonnelContainer from './pages/Personnel/PersonnelContainer'
// import PersonnelDashboard from './pages/Personnel/PersonnelDashboard'
// import Payroll from './pages/Accounting/Payroll'
// import ChangePassword from './pages/My/ChangePassword'
// import AutoSuggest from './pages/Scheduling/AutoSuggest'
// import Scheduling from './pages/Scheduling/Scheduling'
// import RecentShifts from './pages/Scheduling/RecentShift'
import PrivacyPolicy from './components/PrivacyPolicy'
import DeleteAccountRequest from './components/DeleteAccountRequest'
// import AppRoutes from './routes/AppRoute'
// import { Image } from 'antd'
// import { positions } from '@/data/repositories/constants'
import { getUserRoute } from './routes/helpers'
import { useEffect, useState } from 'react'
import { shallowEqual } from 'react-redux'
import { useAppDispatch, useAppSelector } from './store'
// import { cashierRoutes } from './routes'
// import CashierDashboard from './pages/Cashier/CashierDashboard'
import ProtectedRoute from './routes/ProtectedRoute'
import {
    cashierRoutes,
    coreBankingRoutes,
    defaultRoutes,
    gmRoutes,
    hrRoutes,
    iconStyle,
    itRoutes,
    protectedRoutes,
    treasurerRoutes,
} from './routes'
import PublicRoute from './routes/PublicRoute'
import { isLoggedIn, setAuthState } from './redux/auth/auth.slice'
import { FaLandmark } from 'react-icons/fa'
import { SettingOutlined } from '@ant-design/icons'
import SettingsContainer from './pages/Settings/SettingsContainer'
// import UserRegister from './pages/Register/Registeration'

const init = [
    {
        path: '/',
        element: <LandingHome />,
    },
    {
        path: '/invite/:teamId',
        element: <Invite />,
    },
    {
        path: '/terms-and-conditions',
        element: <PrivacyPolicy />,
    },
    {
        path: '/privacy-policy',
        element: <PrivacyPolicy />,
    },
    {
        path: '/login',
        element: <Login />,
    },
    {
        path: '/forgot',
        element: <ForgotPage />,
    },
    {
        path: '/delete-request-public',
        element: <DeleteAccountRequest />,
    },
    {
        path: '*',
        element: <LandingHome />,
    },
]

const initialRoutes = init.map((path) => {
    return {
        ...path,
        element: <PublicRoute>{path.element}</PublicRoute>,
    }
})
const RouteManager = () => {
    const [routes, setRoutes] = useState(initialRoutes)
    const { userRole, isLoggedInUser } = useAppSelector(
        (state) => ({
            // @ts-ignore
            userRole: state.auth?.user?.role || '',
            isLoggedInUser: state?.auth?.isLoggedIn,
            // activeTeam: state.auth.user.activeTeam,
            // selectedTeamData: state.team.selectedTeamData,
            // data: state.vehicle.selectedVehicleId
            //     ? state.vehicle.vehicles.entities[
            //           state.vehicle.selectedVehicleId
            //       ]
            //     : undefined,
            // selectedVehicleId: state.vehicle.selectedVehicleId,
        }),
        shallowEqual
    )
    const dispatch = useAppDispatch()
    useEffect(() => {
        if (isLoggedInUser) {
            dispatch(
                isLoggedIn((callback) => {
                    // eslint-disable-next-line no-console
                    // console.log(callback)

                    dispatch(
                        setAuthState({
                            user: callback,
                        })
                    )
                })
            )
        }
        // @ts-ignore
        if (isLoggedInUser && userRole) {
            // @ts-ignore
            const route = getUserRoute(userRole)
            let paths: any = []
            // @ts-ignore
            // if (userRole === 'general_manager') return routes
            // @ts-ignore
            if (userRole === 'chairman') {
                paths = [
                    ...protectedRoutes,

                    // {type: 'divider'},
                    {
                        name: 'Core Banking',
                        label: 'Core Banking',
                        type: 'group',
                        key: 'groupings',
                        children: coreBankingRoutes,
                        icon: (
                            <FaLandmark
                                style={{
                                    ...iconStyle,
                                    color: 'black',
                                    opacity: 1,
                                }}
                            />
                        ),
                        open: true,
                        selected: true,
                    },
                    {
                        name: 'Settings',
                        icon: <SettingOutlined style={iconStyle} />,
                        key: 'settings',
                        path: 'settings',
                        element: <SettingsContainer />
                    },
                ]
                // @ts-ignore
            } else if (userRole === 'cashier') {
                paths = cashierRoutes
                // @ts-ignore
            } else if (userRole === 'treasurer') {
                paths = treasurerRoutes
            } else if (userRole === 'accounting_manager') {
                paths = treasurerRoutes
            } else if (userRole === 'general_manager') {
                paths = [
                    ...gmRoutes,
                    {
                        label: 'Core Banking',
                        type: 'group',
                        key: 'groupings',
                        children: coreBankingRoutes,
                    },
                    
                    {
                        name: 'Settings',
                        icon: <SettingOutlined style={iconStyle} />,
                        key: 'settings',
                        path: 'settings',
                        element: <SettingsContainer />
                    },
                ]
            } else if (userRole === 'hr_manager') {
                paths = hrRoutes
            } else if (userRole === 'it_support') {
                paths = itRoutes
            } else {
                paths = defaultRoutes
            }
            // if (partnerCode === 'perati') {
            //     paths = protectedRoutes
            // }

            const fullPath = `/app/${route}`
            let wrapperElement = <ProtectedRoute paths={paths} />

            const finalRoute = {
                path: fullPath,
                element: wrapperElement,
                children: paths,
            }
            // eslint-disable-next-line no-console
            // console.log(finalRoute, paths);
            setRoutes([...routes, finalRoute])
            // // @ts-ignore
            // if (userRole === 'accounting_manager') return acRoutes
            // // @ts-ignore
            // if (userRole === 'it_support') return itRoutes
            // // @ts-ignore
            // if (userRole === 'dispatcher') return dispatcherRoutes
            // // @ts-ignore
            // if (userRole === 'cashier') return cashierRoutes
        }
        // @ts-ignore
        if (!isLoggedInUser && (userRole === 'driver' || !userRole)) {
            setRoutes(initialRoutes)
            // setRoutes([])
        }
        // @ts-ignore
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isLoggedInUser, userRole])
    // eslint-disable-next-line no-console
    // console.log(userRole, user)

    // @ts-ignore
    // eslint-disable-next-line no-console
    // console.log(routes, isLoggedInUser, userRole);

    // eslint-disable-next-line no-unused-vars
    const router = createBrowserRouter(routes)
    // const router = createBrowserRouter([
    // {
    //     path: 'team/:userId/onboard',
    //     element: <OnboardTeam />,
    // },
    // {
    //     path: '/app',
    //     element: <AppRoutes />,
    //     children: [
    //         {
    //             path: 'my/:userId',
    //             element: <ChangePassword />,
    //         },
    //         {
    //             path: '/settings/:userId',
    //             element: <PersonnelDashboard />,
    //         },
    //     ]
    // },
    // {
    //     path: '/delete-request',
    //     element: <DeleteAccountRequest />,
    // },
    // {
    //     path: 'settings/:personnelId/update',
    //     element: <Driver />,
    // },
    // {
    //     path: '/',
    //     element: <ProtectedRoute />,
    //     children: [
    //         {
    //             path: 'my/:userId',
    //             element: <ChangePassword />,
    //         },
    //         {
    //             path: 'teams/:teamId/dashboard',
    //             element: <DashboardLayout />,
    //         },
    //         {
    //             path: 'teams/:teamId/payroll',
    //             element: <Payroll />,
    //         },
    //         {
    //             path: 'teams/:teamId/hr',
    //             element: <PersonnelContainer />,
    //         },
    //         {
    //             path: 'teams/:teamId/my-dashboard',
    //             element: <PersonnelDashboard />,
    //         },
    //         {
    //             path: 'teams/:teamId/receivable',
    //             element: <MembersReceivableContainer />,
    //         },
    //         {
    //             path: 'teams/:teamId/expenses',
    //             element: <ExpensesContainer />,
    //         },
    //         {
    //             path: 'teams/:teamId/personnel',
    //             element: <PersonnelContainer />,
    //         },
    //         {
    //             path: 'teams/:teamId/personnel/all',
    //             element: <MyTeam />,
    //         },
    //         {
    //             path: 'teams/:teamId/personnel/new-personnel',
    //             element: <Driver />,
    //         },
    //         {
    //             path: 'teams/:teamId/personnel/:personnelId',
    //             element: <PersonnelDashboard />,
    //         },
    //         {
    //             path: 'teams/:teamId/personnel/:personnelId/update',
    //             element: <Driver />,
    //         },
    //         {
    //             path: 'teams/:teamId/vehicles-drivers',
    //             element: <VehiclesDriversContainer />,
    //         },
    //         {
    //             path: 'teams/:teamId/vehicles-drivers/new-vehicle',
    //             element: <Vehicle />,
    //         },
    //         {
    //             path: 'teams/:teamId/scheduling',
    //             element: <Scheduling />,
    //         },
    //         {
    //             path: 'teams/:teamId/scheduling/:vehicleId/recents',
    //             element: <RecentShifts />,
    //         },
    //         {
    //             path: 'teams/:teamId/settings',
    //             element: <SettingsContainer />,
    //         },
    //         {
    //             path: 'teams/:teamId/shares',
    //             element: <SharesContainer />,
    //         },
    //         {
    //             path: 'teams/:teamId/savings',
    //             element: <SavingsContainer />,
    //         },
    //         {
    //             path: 'teams/:teamId/loans',
    //             element: <LoansContainer />,
    //         },
    //         {
    //             path: 'teams/:teamId/loans/pay',
    //             element: <PayLoan />,
    //         },
    //         {
    //             path: 'teams/:teamId/borrowers',
    //             element: <BorrowersContainer />,
    //         },
    //         {
    //             path: 'teams/:teamId/borrowers/:borrowerId/payments',
    //             element: <PaymentContainer />,
    //         },
    //         {
    //             path: 'teams/:teamId/members',
    //             element: <MemberContainer />,
    //         },
    //         {
    //             path: 'teams/:teamId/members/add',
    //             element: <AddMember />,
    //         },
    //         {
    //             path: 'teams/:teamId/members/:memberId',
    //             element: <UpdateMember />,
    //         },
    //         {
    //             path: 'teams/:teamId/members/:memberId/loans',
    //             element: <ViewMemberLoans />,
    //         },
    //         {
    //             path: 'teams/:teamId',
    //             element: <MyTeam />,
    //         },
    //         {
    //             path: 'teams/:teamId/web-settings',
    //             element: <Branch />,
    //         },
    //         {
    //             path: 'teams/:teamId/textblast',
    //             element: <TextBlast />,
    //         },

    //         {
    //             path: '*',
    //             element: (
    //                 <div>
    //                     <Image src={"/404.jpg"} />
    //                 </div>
    //             ),
    //         },
    //     ],
    // },
    // ])
    return (
        <RouterProvider router={router} />
        // <Layout>
        // <Router children={<Fragment>
        //     <Routes>
        //         <Route element={<PublicRoute />}>
        //             <Route index element={<Skeleton type="result" />} />
        //             <Route path={'/register'} element={<UserRegister />} />
        //             <Route path={'/login'} element={<Login />} />
        //         </Route>

        //         <Route element={<ProtectedRoute />}>
        //             <Route
        //                 path={'/reports'}
        //                 element={<ReportContainer />} />
        //             <Route
        //                 path={'/receivable'}
        //                 element={<MemberReceivableReport />} />
        //             <Route path={'/loans'} element={<LoansReport />} />
        //             <Route
        //                 path={'/expenses'}
        //                 element={<ExpensesContainer />} />
        //             <Route
        //                 path={'/settings'}
        //                 element={<SettingsContainer />} />

        //             <Route
        //                 path={'/members'}
        //                 element={<MemberContainer />} />
        //             <Route path={'/members/add'} element={<AddMember />} />
        //             <Route
        //                 path={'/members/:memberId'}
        //                 element={<UpdateMember />} />
        //             <Route
        //                 path={'/members/:memberId/loans'}
        //                 element={<ViewMemberLoans />} />
        //             {/*<Route*/}
        //             {/*    path={'/shares/add/:memberId'}*/}
        //             {/*    element={<AddShare />}*/}
        //             {/*/>*/}
        //             <Route
        //                 path={'*'}
        //                 element={<Navigate to={'/receivable'} />} />
        //         </Route>
        //         <Route path={'*'} element={<Navigate to={''} />} />
        //     </Routes>
        // </Fragment>} location={''} navigator={undefined}/>
        // </Layout>
    )
}

export default RouteManager
