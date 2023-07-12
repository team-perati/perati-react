import {
    DatabaseOutlined,
    // LogoutOutlined,
    TeamOutlined,
    TransactionOutlined,
    SettingOutlined,
    // DashboardOutlined,
    DollarOutlined,
    ContainerOutlined,
} from '@ant-design/icons'
import { MenuDataItem } from '@ant-design/pro-components'
import { FaHandHoldingUsd } from 'react-icons/fa'
import { MdCardMembership, MdOutlineSavings } from 'react-icons/md'
const iconStyle = {
    fontSize: 16,
}
export const protectedRoutes: Array<MenuDataItem> = [


    // {
    //     name: 'Dashboard',
    //     key: 'my-dashboard',
    //     path: '/dashboard',
    //     icon: <DashboardOutlined style={iconStyle} />,
    // },
    {
        name: 'Members',
        icon: <TeamOutlined style={iconStyle} />,
        key: 'my-team',
        path: '/',
    },
    {
        name: 'Loan Manager',
        flatMenu: true,
        children: [
            {
                name: 'Loans',
                icon: <MdCardMembership style={iconStyle} />,
                key: 'loans',
                path: '/loans',
            },
            {
                name: 'Pay Loan',
                icon: <MdCardMembership style={iconStyle} />,
                key: 'pay-loan',
                path: '/loans/pay',
            },
        ]
    },
    {
        name: 'Shares',
        icon: <MdCardMembership style={iconStyle} />,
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
        name: 'Expenses',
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
    {
        name: 'Upload',
        icon: <DatabaseOutlined style={iconStyle} />,
        key: 'managedata',
        path: '/',
    },
]

export const viewerRoutes: Array<MenuDataItem> = [
    {
        name: 'Dashboard',
        key: 'receivable',
        path: '/receivable',
        icon: <TransactionOutlined style={iconStyle} />,
    },

    {
        name: 'My Loans',
        key: 'loans',
        path: '/loans',
        icon: <FaHandHoldingUsd style={iconStyle} />,
    },
    // {
    //     name: 'My Team',
    //     icon: <TeamOutlined style={iconStyle} />,
    //     key: 'my-team',
    //     path: '/',
    // },
]
