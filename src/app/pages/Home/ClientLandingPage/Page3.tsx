import React from 'react'
import { Col, Divider, Row, Typography } from 'antd'
import { shallowEqual } from 'react-redux'
import { useAppSelector } from '../../../store'
// import { page3 } from './data';

export const page3 = [
    {
        img: ``,
        title: '简单方便',
        description:
            '从数据出发，仅需几行代码就可以轻松获得想要的图表展示效果。',
    },
    {
        img: ``,
        title: '专业可靠',
        description:
            '大量产品实践之上，提供绘图引擎，完备图形语法以及专业设计规范。',
    },
    {
        img: ``,
        title: '无限可能',
        description: '任何图表，都可以基于图形语法灵活绘制，满足你无限的创意。',
    },
]
export default function Page3({ isMobile }: any) {
    const { vision, mission } = useAppSelector(
        (state) => ({
            vision: state.team.selectedTeamData.vision,
            mission: state.team.selectedTeamData.mission,
            styles: state.styles,
        }),
        shallowEqual
    )
    return (
        <Row
            justify={'center'}
            className="home-page"
            style={{ backgroundColor: '#f3f3f3' }}
        >
            <Col span={18}>
                <Row justify={'space-evenly'} align="middle">
                    <Col>
                        <Typography.Title style={{ textAlign: 'center' }}>
                            Vision
                        </Typography.Title>
                        <Typography.Paragraph style={{ textAlign: 'center' }}>
                            {vision}
                        </Typography.Paragraph>
                    </Col>
                    {!isMobile && (
                        <Col>
                            <Divider
                                type="horizontal"
                                style={{
                                    border: '2px solid green',
                                    height: '200px',
                                }}
                            />
                        </Col>
                    )}
                    <Col>
                        <Typography.Title style={{ textAlign: 'center' }}>
                            Mission
                        </Typography.Title>
                        <Typography.Paragraph style={{ textAlign: 'center' }}>
                            {mission}
                        </Typography.Paragraph>
                    </Col>
                </Row>
            </Col>
        </Row>
    )
}
