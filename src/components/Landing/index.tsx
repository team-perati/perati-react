// import { lazy } from 'react'
import IntroContent from "../../components/content/IntroContent.json";
import MiddleBlockContent from "../../components/content/MiddleBlockContent.json";
import AboutContent from "../../components/content/AboutContent.json";
import MissionContent from "../../components/content/MissionContent.json";
import ProductContent from "../../components/content/ProductContent.json";
import ContactContent from "../../components/content/ContactContent.json";
import Container from "../../components/Container";
// import ScrollToTop from "../components/Container/ScrollToTop";
import ContentBlock from "../../components/Container/ContentBlock";
import MiddleBlock from "../../components/Container/MiddleBlock";
// import Testimonials from "../components/content/Testimonials.json";
import ContactForm from "../../components/Container/ContactForm";
import Testimonials from "../../components/Container/Testimonials";
// import Page4 from '../Page4'
// import Page4Wrapper from '../Page4Wrapper'

// const Contact = lazy(() => import('../../components/ContactForm'))
// const MiddleBlock = lazy(() => import('../../components/MiddleBlock'))
// const Container = lazy(() => import('../../common/Container'))
// const ScrollToTop = lazy(() => import('../../common/ScrollToTop'))
// const ContentBlock = lazy(() => import('../../components/ContentBlock'))
// const Testimonials = lazy(() => import('./Testimonials'))

const Home = ({ children }: any) => {
  return (
    <Container>
      {/* <ScrollToTop /> */}
      <ContentBlock
        type="right"
        title={IntroContent.title}
        content={IntroContent.text}
        button={IntroContent.button}
        icon="landing/1.jpg"
        id="intro"
      />
      <MiddleBlock
        title={MiddleBlockContent.title}
        content={MiddleBlockContent.text}
        button={MiddleBlockContent.button}
      />
      <ContentBlock
        type="left"
        title={AboutContent.title}
        content={AboutContent.text}
        section={AboutContent.section}
        icon="graphs.svg"
        id="about"
      />
      <ContentBlock
        type="right"
        title={MissionContent.title}
        content={MissionContent.text}
        icon="landing/mission.jpg"
        id="mission"
      />
      <ContentBlock
        type="left"
        title={ProductContent.title}
        content={ProductContent.text}
        icon="waving.svg"
        id="product"
      />
      <Testimonials type="right" icon="graphs.svg" id="testimonials" />
      <ContactForm
        title={ContactContent.title}
        content={ContactContent.text}
        id="contact"
      />
    </Container>
  );
};

export default Home;
