// import icon from '@ant-design/compatible/lib/icon'
import { Row, Col, Card, Typography } from 'antd'
// import { Content } from 'antd/lib/layout/layout'
// import { t } from 'i18next'
// import { title } from 'process'
import React from 'react'
import { Fade } from 'react-awesome-reveal'
import Marquee from 'react-fast-marquee'
// import { SvgIcon } from '../../common/SvgIcon'
import {
    LeftContentSection,
    MinTitle,
    MinPara,
} from '../../components/ContentBlock/LeftContentBlock/styles'
// import { ContentBlockProps } from '../../components/ContentBlock/types'
import TESTIMONIALS from '../../content/Testimonials.json'
import { withTranslation } from 'react-i18next'

const Testimonials = ({ icon, t, id }: any) => {
    return (
        <LeftContentSection>
            <Fade direction="left">
                <Row align="middle" id={id}>
                    <Col span={24}>
                        <h6 style={{ textAlign: 'center' }}>
                            {t('Transformative Experience with PERATI')}
                        </h6>
                        <br />
                        <Marquee pauseOnHover>
                            <Row gutter={[24, 24]} style={{ paddingLeft: 24 }}>
                                {TESTIMONIALS.page4.map(
                                    (item: any, id: number) => {
                                        return (
                                            <Col
                                                key={id}
                                                style={{
                                                    maxWidth: 440,
                                                    height: '100%',
                                                }}
                                            >
                                                <Card
                                                    style={{
                                                        width: 400,
                                                        height: '100%',
                                                        paddingTop: 12,
                                                    }}
                                                    bodyStyle={{
                                                        height: '100%',
                                                    }}
                                                    cover={
                                                        <Row>
                                                            <Col span={24}>
                                                                <Row
                                                                    justify={
                                                                        'center'
                                                                    }
                                                                >
                                                                    <Col
                                                                        style={{
                                                                            height: 200,
                                                                        }}
                                                                    >
                                                                        <img
                                                                            alt={
                                                                                'example'
                                                                            }
                                                                            src={
                                                                                item.avatar
                                                                            }
                                                                            height={
                                                                                '200px'
                                                                            }
                                                                            style={{
                                                                                borderRadius:
                                                                                    '50%',
                                                                                width: 'auto',
                                                                            }}
                                                                        />
                                                                    </Col>
                                                                </Row>
                                                            </Col>
                                                        </Row>
                                                    }
                                                >
                                                    <Typography.Paragraph
                                                        ellipsis={{
                                                            rows: 4,
                                                            expandable: true,
                                                        }}
                                                        type="secondary"
                                                    >
                                                        <span
                                                            style={{
                                                                color: 'black',
                                                                fontWeight:
                                                                    'bolder',
                                                                fontSize:
                                                                    'larger',
                                                            }}
                                                        >
                                                            <b>"</b>
                                                        </span>
                                                        {t(item.comment)}
                                                        <span
                                                            style={{
                                                                color: 'black',
                                                                fontWeight:
                                                                    'bolder',
                                                                fontSize:
                                                                    'larger',
                                                            }}
                                                        >
                                                            <b>"</b>
                                                        </span>
                                                    </Typography.Paragraph>

                                                    <Card.Meta
                                                        description={
                                                            <div>
                                                                <MinTitle>
                                                                    {t(
                                                                        item.name
                                                                    )}
                                                                </MinTitle>
                                                                <MinPara>
                                                                    {t(
                                                                        item.profile
                                                                    )}
                                                                </MinPara>
                                                            </div>
                                                        }
                                                        style={{
                                                            textAlign: 'right',
                                                        }}
                                                    />
                                                </Card>
                                                {/* <SvgIcon
                                            src={item.avatar}
                                            width="60px"
                                            height="60px"
                                        />
                                        <MinTitle>{t(item.name)}</MinTitle>
                                        <MinPara>{t(item.profile)}</MinPara> */}
                                            </Col>
                                        )
                                    }
                                )}
                            </Row>
                        </Marquee>
                    </Col>
                </Row>
            </Fade>
        </LeftContentSection>
    )
}

export default withTranslation()(Testimonials)
