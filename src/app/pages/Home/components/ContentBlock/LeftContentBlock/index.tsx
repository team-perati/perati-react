import { Row, Col } from 'antd'
import { withTranslation } from 'react-i18next'
import { SvgIcon } from '../../../common/SvgIcon'
import { ContentBlockProps } from '../types'
import { Fade } from 'react-awesome-reveal'
import {
    LeftContentSection,
    Content,
    ContentWrapper,
    ServiceWrapper,
    MinTitle,
    MinPara,
} from './styles'

const LeftContentBlock = ({
    // icon,
    title,
    content,
    section,
    t,
    id,
}: ContentBlockProps) => {
    return (
        <LeftContentSection>
            <Fade direction="left">
                <Row justify="space-between" align="middle" id={id}>
                    {/* <Col lg={11} md={11} sm={12} xs={24}>
            <SvgIcon src={icon} width="100%" height="100%" />
          </Col> */}
                    <Col span={24}>
                        <Row justify={'end'}>
                            <Col>
                                <ContentWrapper>
                                    <h6 style={{ textAlign: 'right' }}>
                                        {t(title)}
                                    </h6>
                                    <Content style={{ textAlign: 'right' }}>
                                        {t(content)}
                                    </Content>
                                </ContentWrapper>
                            </Col>
                        </Row>
                        <ServiceWrapper>
                            <Row justify="space-between">
                                {typeof section === 'object' &&
                                    section.map((item: any, id: number) => {
                                        return (
                                            <Col key={id} span={7}>
                                                <Row justify={'center'}>
                                                    <Col>
                                                        <SvgIcon
                                                            src={item.icon}
                                                            width="250px"
                                                            height="250px"
                                                        />
                                                    </Col>
                                                </Row>
                                                <MinTitle
                                                    style={{
                                                        textAlign: 'center',
                                                    }}
                                                >
                                                    {t(item.title)}
                                                </MinTitle>
                                                <MinPara>
                                                    {t(item.content)}
                                                </MinPara>
                                            </Col>
                                        )
                                    })}
                            </Row>
                        </ServiceWrapper>
                    </Col>
                </Row>
            </Fade>
        </LeftContentSection>
    )
}

export default withTranslation()(LeftContentBlock)
