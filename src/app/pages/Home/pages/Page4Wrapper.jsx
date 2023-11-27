import React from 'react'
// import DocumentTitle from 'react-document-title'
import { enquireScreen } from 'enquire-js'
import Page4 from './Page4'
import './static/style'
import ContentBlock from '../components/ContentBlock'

import IntroContent from '../content/IntroContent.json'
import MiddleBlockContent from '../content/MiddleBlockContent.json'
import AboutContent from '../content/AboutContent.json'
import MissionContent from '../content/MissionContent.json'
import ProductContent from '../content/ProductContent.json'
import ContactContent from '../content/ContactContent.json'
import ContactForm from '../components/ContactForm'
import MiddleBlock from '../components/MiddleBlock'
import ScrollToTop from '../common/ScrollToTop'
let isMobile = false
enquireScreen((b) => {
    isMobile = b
})

class Page4Wrapper extends React.PureComponent {
    state = {
        isMobile,
        showShadow: false,
    }

    componentDidMount() {
        enquireScreen((b) => {
            this.setState({
                isMobile: !!b,
            })
        })
    }
    navToShadow = (e) => {
        this.setState({ showShadow: e.mode === 'leave' })
    }
    render() {
        return [
            <ScrollToTop />,
            <ContentBlock
                type="right"
                title={IntroContent.title}
                content={IntroContent.text}
                button={IntroContent.button}
                icon="landing/1.jpg"
                id="intro"
            />,
            <MiddleBlock
                title={MiddleBlockContent.title}
                content={MiddleBlockContent.text}
                button={MiddleBlockContent.button}
            />,
            <div key="page4">
                <Page4 isMobile={this.state.isMobile} />
            </div>,

            <ContentBlock
                type="left"
                title={AboutContent.title}
                content={AboutContent.text}
                section={AboutContent.section}
                icon="graphs.svg"
                id="about"
            />,
            <ContentBlock
                type="right"
                title={MissionContent.title}
                content={MissionContent.text}
                icon="product-launch.svg"
                id="mission"
            />,
            <ContentBlock
                type="left"
                title={ProductContent.title}
                content={ProductContent.text}
                icon="waving.svg"
                id="product"
            />,
            <ContactForm
                title={ContactContent.title}
                content={ContactContent.text}
                id="contact"
            />,
            // <DocumentTitle title="Ant-V" />,
        ]
    }
}
export default Page4Wrapper
