import {
    DatabaseOutlined,
    // LogoutOutlined,
    TeamOutlined,
    TransactionOutlined,
    SettingOutlined,
    DollarOutlined,
    GroupOutlined,
} from '@ant-design/icons'
import { MenuDataItem } from '@ant-design/pro-components'
import { FaHandHoldingUsd, FaUsers } from 'react-icons/fa'
import { MdCardMembership } from 'react-icons/md'
const iconStyle = {
    fontSize: 16,
}
export const protectedRoutes: Array<MenuDataItem> = [
    {
        name: 'Members Receivable',
        key: 'receivable',
        path: '/receivable',
        icon: <TransactionOutlined style={iconStyle} />,
    },
    {
        name: 'General Ledger',
        icon: <TeamOutlined style={iconStyle} />,
        key: 'members',
        path: '/members',
    },
    {
        name: 'Shares',
        icon: <MdCardMembership style={iconStyle} />,
        key: 'shares',
        path: '/shares',
    },
    {
        name: 'Loans',
        key: 'loans',
        path: '/loans',
        icon: <FaHandHoldingUsd style={iconStyle} />,
    },
    {
        name: 'Borrowers',
        key: 'borrowers',
        path: '/borrowers',
        icon: <FaUsers style={iconStyle} />,
    },

    {
        name: 'Expenses',
        icon: <DollarOutlined style={iconStyle} />,
        key: 'expenses',
        path: '/expenses',
    },

    {
        name: 'Team Settings',
        icon: <SettingOutlined style={iconStyle} />,
        key: 'settings',
        path: '/settings',
    },

    {
        name: 'My Team',
        icon: <TeamOutlined style={iconStyle} />,
        key: 'my-team',
        path: '/',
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
    {
        name: 'My Team',
        icon: <TeamOutlined style={iconStyle} />,
        key: 'my-team',
        path: '/',
    },
]
