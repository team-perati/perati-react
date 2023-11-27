import { Row, Col } from 'antd'
import { withTranslation } from 'react-i18next'
import { SvgIcon } from '../../common/SvgIcon'
import Container from '../../common/Container'

// import i18n from 'i18next'
import {
    FooterSection,
    Title,
    NavLink,
    Extra,
    LogoContainer,
    Para,
    Large,
    Chat,
    Empty,
    FooterContainer,
    Language,
    // Label,
    // LanguageSwitch,
    // LanguageSwitchContainer,
} from './styles'
import { CopyrightCircleOutlined } from '@ant-design/icons'

interface SocialLinkProps {
    href: string
    src: string
}

const Footer = ({ t }: any) => {
    // const handleChange = (language: string) => {
    //     i18n.changeLanguage(language)
    // }

    const SocialLink = ({ href, src }: SocialLinkProps) => {
        return (
            <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                key={src}
                aria-label={src}
            >
                <SvgIcon src={src} width="25px" height="25px" />
            </a>
        )
    }

    return (
        <>
            <FooterSection>
                <Container>
                    <Row justify="space-between">
                        <Col lg={10} md={10} sm={12} xs={12}>
                            <Language>{t('Contact')}</Language>
                            <Large
                                onClick={() => {
                                    if (
                                        // @ts-ignore
                                        window.Tawk_API
                                    ) {
                                        // @ts-ignore
                                        // eslint-disable-next-line no-console
                                        console.log(window.Tawk_API)

                                        // @ts-ignore
                                        window.Tawk_API.maximize()
                                    }
                                }}
                            >
                                {t('Tell us everything')}
                            </Large>
                            <Para>
                                {t(
                                    `Do you have any question? Feel free to reach out.`
                                )}
                            </Para>
                            <Chat
                                onClick={() => {
                                    if (
                                        // @ts-ignore
                                        window.Tawk_API
                                    ) {
                                        // @ts-ignore
                                        // eslint-disable-next-line no-console
                                        console.log(window.Tawk_API)

                                        // @ts-ignore
                                        window.Tawk_API.maximize()
                                    }
                                }}
                            >
                                {t(`Let's Chat`)}
                            </Chat>
                            <Row wrap={false} gutter={[12, 12]}>
                                <Col>
                                    <Para style={{ width: '100%' }}>
                                        {t(`Send an email: `)}{' '}
                                    </Para>
                                </Col>
                                <Col>
                                    <a href="mailto: hello@perati.co">
                                        hello@perati.co
                                    </a>
                                </Col>
                            </Row>
                            <Row wrap={false} gutter={[12, 12]}>
                                <Col>
                                    <Para style={{ width: '100%' }}>
                                        {t(`Leave a message: `)}{' '}
                                    </Para>
                                </Col>
                                <Col>
                                    <a href="tel:+639150090058">
                                        +63915 009 0058
                                    </a>
                                </Col>
                            </Row>
                            <br />
                            <SocialLink
                                href="https://www.facebook.com/profile.php?id=100095090563720"
                                src="facebook.svg"
                            />
                        </Col>
                        <Col lg={8} md={8} sm={12} xs={12}>
                            <Title>{t('Policy')}</Title>
                            <Large to="/" left="true">
                                {t('Application Security')}
                            </Large>
                            <Large left="true" to="/">
                                {t('Software Principles')}
                            </Large>
                        </Col>
                        <Col lg={6} md={6} sm={12} xs={12}>
                            <Empty />
                            <Large left="true" to="/">
                                {t('Support Center')}
                            </Large>
                            <Large left="true" to="/">
                                {t('Customer Support')}
                            </Large>
                        </Col>
                    </Row>
                    <Row justify="space-between">
                        <Col lg={10} md={10} sm={12} xs={12}>
                            <Empty />
                            <Language>{t('Address')}</Language>
                            <Para>#2047, Seminary Road, C.D.O.,</Para>
                            <Para>Misamis Oriental, 9000</Para>
                            <Para>Philippines</Para>
                        </Col>
                        <Col lg={8} md={8} sm={12} xs={12}>
                            <Title>{t('Company')}</Title>
                            <Large left="true" to="/">
                                {t('About')}
                            </Large>
                            <Large left="true" to="/">
                                {t('Blog')}
                            </Large>
                            <Large left="true" to="/">
                                {t('Press')}
                            </Large>
                            <Large left="true" to="/">
                                {t('Careers & Culture')}
                            </Large>
                        </Col>
                        <Col lg={6} md={6} sm={12} xs={12}>
                            {/* <Label htmlFor="select-lang">{t('Language')}</Label>
                            <LanguageSwitchContainer>
                                <LanguageSwitch
                                    onClick={() => handleChange('en')}
                                >
                                    <SvgIcon
                                        src="united-states.svg"
                                        aria-label="homepage"
                                        width="30px"
                                        height="30px"
                                    />
                                </LanguageSwitch>
                                <LanguageSwitch
                                    onClick={() => handleChange('es')}
                                >
                                    <SvgIcon
                                        src="spain.svg"
                                        aria-label="homepage"
                                        width="30px"
                                        height="30px"
                                    />
                                </LanguageSwitch>
                            </LanguageSwitchContainer> */}
                        </Col>
                    </Row>
                </Container>
            </FooterSection>
            <Extra>
                <Container border={true}>
                    <Row
                        justify="space-between"
                        align="middle"
                        style={{ paddingTop: '3rem' }}
                    >
                        <NavLink to="/">
                            <LogoContainer>
                                <SvgIcon
                                    src="logo192.png"
                                    aria-label="homepage"
                                    width="101px"
                                    height="64px"
                                />
                            </LogoContainer>
                        </NavLink>
                        <FooterContainer>
                            <code>
                                <CopyrightCircleOutlined /> 2023 Perati
                                Cooperatives System. All rights reserved.
                            </code>
                            {/* <SocialLink
                                href="https://www.facebook.com/profile.php?id=100095090563720"
                                src="facebook.svg"
                            /> */}
                            {/* <SocialLink
                                href="https://twitter.com/Adrinlolx"
                                src="twitter.svg"
                            />
                            <SocialLink
                                href="https://www.linkedin.com/in/lasha-kakabadze/"
                                src="linkedin.svg"
                            />
                            <SocialLink
                                href="https://medium.com/@lashakakabadze/"
                                src="medium.svg"
                            />
                            <a href="https://www.buymeacoffee.com/adrinlol">
                                <img
                                    src="https://img.buymeacoffee.com/button-api/?text=Buy me a pizza&emoji=🍕&slug=adrinlol&button_colour=FF5F5F&font_colour=ffffff&font_family=Lato&outline_colour=000000&coffee_colour=FFDD00"
                                    alt="Buy me a pizza"
                                />
                            </a> */}
                        </FooterContainer>
                    </Row>
                </Container>
            </Extra>
        </>
    )
}

export default withTranslation()(Footer)
