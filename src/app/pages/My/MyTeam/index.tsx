import './index.css'
import { Avatar, Button, Card, Col, Row, Table, Typography } from 'antd'
import { SettingOutlined, UserOutlined } from '@ant-design/icons'
import AddTeammateButton from './components/AddTeammateButton'

const columns = [
    {
        title: 'Team Member',
        dataIndex: 'name',
        width: '50%',
        render: (text: string, row: any) => {
            return (
                <Row align="middle" gutter={[12, 0]}>
                    <Col>
                        <Avatar
                            size={45}
                            style={{
                                fontSize: 20,
                            }}
                            icon={
                                <UserOutlined
                                    style={{ fontSize: 28, marginLeft: 2 }}
                                />
                            }
                        />
                    </Col>
                    <Col>
                        <Row>
                            <Col>
                                <Typography.Text style={{ fontSize: 18 }}>
                                    {text}
                                </Typography.Text>
                            </Col>
                        </Row>
                        <Row>
                            <Col>
                                <Typography.Text style={{ fontSize: 12 }}>
                                    {row.email}
                                </Typography.Text>
                            </Col>
                        </Row>
                    </Col>
                </Row>
            )
        },
    },
    {
        title: 'Role',
        dataIndex: 'role',

        render: (text: string) => {
            return (
                <Row align="middle" gutter={[8, 0]}>
                    <Col>
                        <Typography.Text
                            style={{
                                textTransform: 'capitalize',
                                fontSize: 18,
                            }}
                        >
                            {text.toLowerCase()}
                        </Typography.Text>
                    </Col>
                    <Col>
                        <Button type="link" style={{ padding: 0, margin: 0 }}>
                            <Row align="middle">
                                <SettingOutlined style={{ fontSize: 16 }} />
                            </Row>
                        </Button>
                    </Col>
                </Row>
            )
        },
    },
]
const MyTeam = () => {
    return (
        <div
            className="page-layout"
            style={{
                borderRadius: 10,
            }}
        >
            <Row align="middle">
                <Col>
                    <Typography.Title
                        style={{
                            marginBottom: 0,
                        }}
                    >
                        My Team
                    </Typography.Title>
                    <div>
                        <Typography.Text>
                            List of people your team leader added to be part of
                            this team
                        </Typography.Text>
                    </div>
                </Col>
                <Col flex={1}>
                    <AddTeammateButton />
                </Col>
            </Row>
            <br />
            <br />
            <Card
                bodyStyle={{
                    padding: 0,
                    borderRadius: 10,
                }}
                style={{
                    borderRadius: 10,
                    padding: 0,
                    boxShadow:
                        '0 1px 2px 0 rgb(60 64 67 / 30%), 0 1px 3px 1px rgb(60 64 67 / 15%)',
                }}
            >
                <Table
                    dataSource={[
                        {
                            name: 'Jan Michael Ligutan',
                            email: 'ligutanjma@gmail.com',
                            role: 'owner',
                        },
                        {
                            name: 'Jan Michael Ligutan',
                            email: 'ligutanjma@gmail.com',
                            role: 'owner',
                        },
                        {
                            name: 'Jan Michael Ligutan',
                            email: 'ligutanjma@gmail.com',
                            role: 'owner',
                        },
                        {
                            name: 'Jan Michael Ligutan',
                            email: 'ligutanjma@gmail.com',
                            role: 'owner',
                        },
                        {
                            name: 'Jan Michael Ligutan',
                            email: 'ligutanjma@gmail.com',
                            role: 'owner',
                        },
                        {
                            name: 'Jan Michael Ligutan',
                            email: 'ligutanjma@gmail.com',
                            role: 'owner',
                        },
                    ]}
                    className="team-table"
                    style={{
                        // padding: '0 12px 0',
                        borderRadius: 10,
                    }}
                    columns={columns}
                    bordered={false}
                />
            </Card>
        </div>
    )
}

export default MyTeam
