import {
    // DatabaseOutlined,
    // LogoutOutlined,
    // TeamOutlined,
    TransactionOutlined,
    SettingOutlined,
    // DashboardOutlined,
    DollarOutlined,
    ContainerOutlined,
    CarOutlined,
    DashboardOutlined,
} from '@ant-design/icons'
import { MenuDataItem } from '@ant-design/pro-components'
import { FaCreativeCommonsShare } from 'react-icons/fa'
import {
    MdCardMembership,
    MdOutlineSavings,
    MdOutlineVerifiedUser,
} from 'react-icons/md'
const iconStyle = {
    fontSize: 16,
}
export const hrRoutes: Array<MenuDataItem> = [
    {
        name: 'Human Resource',
        icon: <MdOutlineVerifiedUser style={iconStyle} />,
        key: 'personnel',
        path: '/personnel',
    },
    {
        name: 'Vehicles',
        icon: <CarOutlined style={iconStyle} />,
        key: 'vehicles-drivers',
        path: '/vehicles-drivers',
    },
]
export const acRoutes: Array<MenuDataItem> = [
    // {
    //     name: 'Payroll',
    //     icon: <DollarOutlined style={iconStyle} />,
    //     key: 'payroll',
    //     path: '/payroll',
    // },
    {
        name: 'Vehicles',
        icon: <CarOutlined style={iconStyle} />,
        key: 'vehicles-drivers',
        path: '/vehicles-drivers',
    },
    {
        name: 'Shares',
        icon: <FaCreativeCommonsShare style={iconStyle} />,
        key: 'shares',
        path: '/shares',
    },

    {
        name: 'Member Ledger',
        key: 'receivable',
        path: '/receivable',
        icon: <TransactionOutlined style={iconStyle} />,
    },
    {
        name: 'Finance',
        icon: <DollarOutlined style={iconStyle} />,
        key: 'expenses',
        path: '/expenses',
    },
]
export const protectedRoutes: Array<MenuDataItem> = [
    {
        name: 'Dashboard',
        key: 'my-dashboard',
        path: '/dashboard',
        icon: <DashboardOutlined style={iconStyle} />,
    },
    // {
    //     name: 'Members',
    //     icon: <TeamOutlined style={iconStyle} />,
    //     key: 'my-team',
    //     path: '/',
    // },
    {
        name: 'Human Resource',
        icon: <MdOutlineVerifiedUser style={iconStyle} />,
        key: 'personnel',
        path: '/personnel',
    },
    // {
    //     name: 'Payroll',
    //     icon: <DollarOutlined style={iconStyle} />,
    //     key: 'payroll',
    //     path: '/payroll',
    // },
    {
        name: 'Vehicles',
        icon: <CarOutlined style={iconStyle} />,
        key: 'vehicles-drivers',
        path: '/vehicles-drivers',
    },

    // {
    //     name: 'Scheduling',
    //     icon: <MdCardMembership style={iconStyle} />,
    //     key: 'scheduling',
    //     path: '/scheduling',
    // },
    {
        name: 'Loans',
        icon: <MdCardMembership style={iconStyle} />,
        key: 'loans',
        path: '/loans',
    },
    {
        name: 'Shares',
        icon: <FaCreativeCommonsShare style={iconStyle} />,
        key: 'shares',
        path: '/shares',
    },
    {
        name: 'Savings Accounts',
        icon: <MdOutlineSavings style={iconStyle} />,
        key: 'savings',
        path: '/savings',
    },

    {
        name: 'Member Ledger',
        key: 'receivable',
        path: '/receivable',
        icon: <TransactionOutlined style={iconStyle} />,
    },
    // {
    //     name: 'Reports and Analytics',
    //     icon: <TeamOutlined style={iconStyle} />,
    //     key: 'members',
    //     path: '/members',
    // },
    {
        name: 'Finance',
        icon: <DollarOutlined style={iconStyle} />,
        key: 'expenses',
        path: '/expenses',
    },

    {
        name: 'Content Manager',
        icon: <ContainerOutlined style={iconStyle} />,
        key: 'web-settings',
        path: '/web-settings',
    },

    // {
    //     name: 'Announcements',
    //     icon: <ContainerOutlined style={iconStyle} />,
    //     key: 'announcements',
    //     path: '/announcements',
    // },
    {
        name: 'Settings',
        icon: <SettingOutlined style={iconStyle} />,
        key: 'settings',
        path: '/settings',
    },
    // {
    //     name: 'Upload',
    //     icon: <DatabaseOutlined style={iconStyle} />,
    //     key: 'managedata',
    //     path: '/',
    // },
]
export const itRoutes: Array<MenuDataItem> = [
    // {
    //     name: 'Members',
    //     icon: <TeamOutlined style={iconStyle} />,
    //     key: 'my-team',
    //     path: '/',
    // },
    {
        name: 'Human Resource',
        icon: <MdOutlineVerifiedUser style={iconStyle} />,
        key: 'personnel',
        path: '/personnel',
    },
    // {
    //     name: 'Payroll',
    //     icon: <DollarOutlined style={iconStyle} />,
    //     key: 'payroll',
    //     path: '/payroll',
    // },
    {
        name: 'Vehicles',
        icon: <CarOutlined style={iconStyle} />,
        key: 'vehicles-drivers',
        path: '/vehicles-drivers',
    },

    // {
    //     name: 'Scheduling',
    //     icon: <MdCardMembership style={iconStyle} />,
    //     key: 'scheduling',
    //     path: '/scheduling',
    // },

    {
        name: 'Loans',
        icon: <MdCardMembership style={iconStyle} />,
        key: 'loans',
        path: '/loans',
    },
    {
        name: 'Shares',
        icon: <FaCreativeCommonsShare style={iconStyle} />,
        key: 'shares',
        path: '/shares',
    },
    {
        name: 'Savings Accounts',
        icon: <MdOutlineSavings style={iconStyle} />,
        key: 'savings',
        path: '/savings',
    },

    {
        name: 'Member Ledger',
        key: 'receivable',
        path: '/receivable',
        icon: <TransactionOutlined style={iconStyle} />,
    },
    // {
    //     name: 'Reports and Analytics',
    //     icon: <TeamOutlined style={iconStyle} />,
    //     key: 'members',
    //     path: '/members',
    // },
    {
        name: 'Finance',
        icon: <DollarOutlined style={iconStyle} />,
        key: 'expenses',
        path: '/expenses',
    },

    {
        name: 'Content Manager',
        icon: <ContainerOutlined style={iconStyle} />,
        key: 'web-settings',
        path: '/web-settings',
    },

    // {
    //     name: 'Announcements',
    //     icon: <ContainerOutlined style={iconStyle} />,
    //     key: 'announcements',
    //     path: '/announcements',
    // },
    {
        name: 'Settings',
        icon: <SettingOutlined style={iconStyle} />,
        key: 'settings',
        path: '/settings',
    },
    // {
    //     name: 'Upload',
    //     icon: <DatabaseOutlined style={iconStyle} />,
    //     key: 'managedata',
    //     path: '/',
    // },
]

export const viewerRoutes: Array<MenuDataItem> = [
    {
        name: 'Dashboard',
        key: 'my-dashboard',
        path: '/my-dashboard',
        icon: <DashboardOutlined style={iconStyle} />,
    },

    // {
    //     name: 'My Loans',
    //     key: 'loans',
    //     path: '/loans',
    //     icon: <FaHandHoldingUsd style={iconStyle} />,
    // },
    // {
    //     name: 'My Team',
    //     icon: <TeamOutlined style={iconStyle} />,
    //     key: 'my-team',
    //     path: '/',
    // },
]

export const dispatcherRoutes: Array<MenuDataItem> = [
    {
        name: 'Vehicles',
        icon: <CarOutlined style={iconStyle} />,
        key: 'vehicles-drivers',
        path: '/vehicles-drivers',
    },
    {
        name: 'Vehicle Scheduling',
        icon: <CarOutlined style={iconStyle} />,
        key: 'vehicles-drivers',
        path: '/unit-scheduling',
    },
]
