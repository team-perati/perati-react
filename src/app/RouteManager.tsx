import { RouterProvider, createBrowserRouter } from 'react-router-dom'
// import { Switch } from 'react-router'
import PublicRoute from './routes/PublicRoute'
import ProtectedRoute from './routes/ProtectedRoute'
import Login from './pages/Login/Login'
import MemberContainer from './pages/Member/MemberContainer'
// import SettingsContainer from './pages/Settings/SettingsContainer'
// import ReportContainer from './pages/Reports/ReportContainer'
import AddMember from './pages/Member/AddMember'
import UpdateMember from './pages/Member/UpdateMember'
import ViewMemberLoans from './pages/Member/loans/ViewMemberLoans'
import SettingsContainer from './pages/Settings/SettingsContainer'
import ExpensesContainer from './pages/Expenses/ExpensesContainer'
// import { isLoggedIn } from './redux/auth/auth.slice'
// import { useAppDispatch } from './store'
// import UserRegister from './pages/Register/Registeration'
import MyTeam from './pages/My/MyTeam'
import Invite from './pages/Invite/Invite'
import SharesContainer from './pages/Shares/SharesContainer'
import OnboardTeam from './pages/My/OnboardTeam'
import LoansContainer from './pages/Reports/Loans/LoansContainer'
import MembersReceivableContainer from './pages/Reports/MembersReceivableReport/MembersReceivableContainer'
import BorrowersContainer from './pages/Borrowers/BorrowersContainer'
import PaymentContainer from './pages/Borrowers/Payments/BorrowerPaymentContainer'
import ForgotPage from './pages/ForgotPasword/ForgotPage'
import PayLoan from './pages/Member/loans/components/PayLoan'
import DashboardLayout from './pages/Dashboard/DashboardLayout'
import SavingsContainer from './pages/Savings/SavingsContainer'
import LandingHome from './pages/Home/LandingHome'
import Branch from './pages/Settings/components/Branch'
import TextBlast from './pages/Settings/components/TextBlast'
import VehiclesDriversContainer from './pages/VehiclesDriver/VehiclesDriverContainer'
import Vehicle from './pages/VehiclesDriver/Vehicle'
import Driver from './pages/VehiclesDriver/Driver'
import PersonnelContainer from './pages/Personnel/PersonnelContainer'
import PersonnelDashboard from './pages/Personnel/PersonnelDashboard'
import Payroll from './pages/Accounting/Payroll'
import ChangePassword from './pages/My/ChangePassword'
// import AutoSuggest from './pages/Scheduling/AutoSuggest'
import Scheduling from './pages/Scheduling/Scheduling'
import RecentShifts from './pages/Scheduling/RecentShift'
import PrivacyPolicy from './components/PrivacyPolicy'
import DeleteAccountRequest from './components/DeleteAccountRequest'
// import UserRegister from './pages/Register/Registeration'

const RouteManager = () => {
    // const dispatch = useAppDispatch()
    // useEffect(() => {
    //     dispatch(isLoggedIn())
    //     // eslint-disable-next-line react-hooks/exhaustive-deps
    // }, [])
    // eslint-disable-next-line no-unused-vars

    const router = createBrowserRouter([
        {
            path: '/',
            element: <PublicRoute />,
            children: [
                {
                    path: '/',
                    element: <LandingHome />,
                },
                {
                    path: 'dashboard',
                    element: <DashboardLayout />,
                },
                {
                    path: 'terms-and-conditions',
                    element: <PrivacyPolicy />,
                },
                {
                    path: 'privacy-policy',
                    element: <PrivacyPolicy />,
                },
                // {
                //     path: 'auth',
                //     element: <UserRegister />,
                // },
                {
                    path: 'login',
                    element: <Login />,
                },
                {
                    path: 'team/:userId/onboard',
                    element: <OnboardTeam />,
                },
                {
                    path: 'forgot',
                    element: <ForgotPage />,
                },
                {
                    path: 'invite/:teamId',
                    element: <Invite />,
                },
                {
                    path: '/delete-request-public',
                    element: <DeleteAccountRequest />,
                },
            ],
        },
        {
            path: '/',
            element: <ProtectedRoute />,
            children: [
                {
                    path: 'my/:userId',
                    element: <ChangePassword />,
                },
                {
                    path: '/delete-request',
                    element: <DeleteAccountRequest />,
                },
                {
                    path: 'settings/:userId',
                    element: <PersonnelDashboard />,
                },
                {
                    path: 'settings/:personnelId/update',
                    element: <Driver />,
                },
                {
                    path: 'teams/:teamId/dashboard',
                    element: <DashboardLayout />,
                },
                {
                    path: 'teams/:teamId/payroll',
                    element: <Payroll />,
                },
                {
                    path: 'teams/:teamId/hr',
                    element: <PersonnelContainer />,
                },
                {
                    path: 'teams/:teamId/my-dashboard',
                    element: <PersonnelDashboard />,
                },
                {
                    path: 'teams/:teamId/receivable',
                    element: <MembersReceivableContainer />,
                },
                {
                    path: 'teams/:teamId/expenses',
                    element: <ExpensesContainer />,
                },
                {
                    path: 'teams/:teamId/personnel',
                    element: <PersonnelContainer />,
                },
                {
                    path: 'teams/:teamId/personnel/all',
                    element: <MyTeam />,
                },
                {
                    path: 'teams/:teamId/personnel/new-personnel',
                    element: <Driver />,
                },
                {
                    path: 'teams/:teamId/personnel/:personnelId',
                    element: <PersonnelDashboard />,
                },
                {
                    path: 'teams/:teamId/personnel/:personnelId/update',
                    element: <Driver />,
                },
                {
                    path: 'teams/:teamId/vehicles-drivers',
                    element: <VehiclesDriversContainer />,
                },
                {
                    path: 'teams/:teamId/vehicles-drivers/new-vehicle',
                    element: <Vehicle />,
                },
                {
                    path: 'teams/:teamId/scheduling',
                    element: <Scheduling />,
                },
                {
                    path: 'teams/:teamId/scheduling/:vehicleId/recents',
                    element: <RecentShifts />,
                },
                {
                    path: 'teams/:teamId/settings',
                    element: <SettingsContainer />,
                },
                {
                    path: 'teams/:teamId/shares',
                    element: <SharesContainer />,
                },
                {
                    path: 'teams/:teamId/savings',
                    element: <SavingsContainer />,
                },
                {
                    path: 'teams/:teamId/loans',
                    element: <LoansContainer />,
                },
                {
                    path: 'teams/:teamId/loans/pay',
                    element: <PayLoan />,
                },
                {
                    path: 'teams/:teamId/borrowers',
                    element: <BorrowersContainer />,
                },
                {
                    path: 'teams/:teamId/borrowers/:borrowerId/payments',
                    element: <PaymentContainer />,
                },
                {
                    path: 'teams/:teamId/members',
                    element: <MemberContainer />,
                },
                {
                    path: 'teams/:teamId/members/add',
                    element: <AddMember />,
                },
                {
                    path: 'teams/:teamId/members/:memberId',
                    element: <UpdateMember />,
                },
                {
                    path: 'teams/:teamId/members/:memberId/loans',
                    element: <ViewMemberLoans />,
                },
                {
                    path: 'teams/:teamId',
                    element: <MyTeam />,
                },
                {
                    path: 'teams/:teamId/web-settings',
                    element: <Branch />,
                },
                {
                    path: 'teams/:teamId/textblast',
                    element: <TextBlast />,
                },

                {
                    path: '*',
                    element: <OnboardTeam />,
                },
            ],
        },
    ])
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
