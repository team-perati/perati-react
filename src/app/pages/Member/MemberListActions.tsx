import React from 'react'
// import { ArrowLeftOutlined, PlusOutlined } from '@ant-design/icons'
import { Button, Col, Row } from 'antd'
import { useAppSelector } from '../../store'
import { Link } from 'react-router-dom'
import { shallowEqual } from 'react-redux'

function MemberListActions() {
    const { styles, activeTeam } = useAppSelector(
        (state) => ({
            styles: state.styles,
            activeTeam: state.auth.user.activeTeam,
        }),
        shallowEqual
    )
    // const navigate = useNavigate()
    // const handleAddMember = () => {
    //     navigate('/members/add')
    // }
    return (
        <Row>
            <Col span={24}>
                <Row justify={'end'}>
                    <Col span={4}>
                        <div
                            style={{
                                width: '100%',
                                display: 'flex',
                                justifyContent: 'flex-end',
                                padding: '0 0 10px 0',
                            }}
                        >
                            <Link to={`/members/${activeTeam}/add`}>
                                <Button
                                    style={{
                                        border: 'none',
                                        borderRadius: 10,
                                        color: 'white',
                                        backgroundColor: styles.primary,
                                        letterSpacing: 1.2,
                                    }}
                                >
                                    Add Member
                                </Button>
                            </Link>
                        </div>
                    </Col>
                </Row>
            </Col>
        </Row>
    )
}

export default MemberListActions
