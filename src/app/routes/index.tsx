import {
    DatabaseOutlined,
    // LogoutOutlined,
    TableOutlined,
    TeamOutlined,
    TransactionOutlined,
    SettingOutlined,
    DollarOutlined,
} from '@ant-design/icons'
import { MenuDataItem } from '@ant-design/pro-components'
import { FaHandHoldingUsd } from 'react-icons/fa'
import { MdCardMembership } from 'react-icons/md'
const iconStyle = {
    fontSize: 16,
}
export const protectedRoutes: Array<MenuDataItem> = [
    {
        name: 'Members Receivable',
        key: 'memberReceivableReports',
        path: '/receivable',
        icon: <TransactionOutlined style={iconStyle} />,
    },
    {
        name: 'Members',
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
    // {
    //     name: 'User Registration',
    //     icon: <UserAddOutlined style={iconStyle} />,
    //     key: 'register',
    //     path: '/register',
    // },
    {
        name: 'Data',
        icon: <DatabaseOutlined style={iconStyle} />,
        key: 'managedata',
        path: '/export',
        children: [
            {
                name: 'Export',
                key: 'export',
                path: '/export',
            },
            {
                name: 'Import',
                key: 'import',
                path: '/import',
            },
        ],
    },
    // {
    //     name: 'Logout',
    //     icon: <LogoutOutlined style={iconStyle} />,
    //     key: 'logout',
    //     path: '/logout',
    // },
]
