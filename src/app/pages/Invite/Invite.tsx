import { Row, Col, Typography, Modal } from 'antd'
import React from 'react'

const Invite = () => {
    return (
        <div>
            <Row justify="center">
                <Col>
                    <Modal visible centered footer={null} closable={false}>
                        <Typography.Title style={{ textAlign: 'center' }}>
                            YOU ARE INVITED!
                        </Typography.Title>
                    </Modal>
                </Col>
            </Row>
        </div>
    )
}

export default Invite
