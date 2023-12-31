// import { lazy } from 'react'
import IntroContent from "../components/content/IntroContent.json";
import MiddleBlockContent from "../components/content/MiddleBlockContent.json";
import AboutContent from "../components/content/AboutContent.json";
import MissionContent from "../components/content/MissionContent.json";
import ProductContent from "../components/content/ProductContent.json";
import ContactContent from "../components/content/ContactContent.json";
import Container from "../components/Container";
// import ScrollToTop from "../components/Container/ScrollToTop";
import ContentBlock from "../components/Container/ContentBlock";
import MiddleBlock from "../components/Container/MiddleBlock";
// import Testimonials from "../components/content/Testimonials.json";
import ContactForm from "../components/Container/ContactForm";
import Testimonials from "../components/Container/Testimonials";
import { useEffect, useState } from "react";
// import Page4 from '../Page4'
// import Page4Wrapper from '../Page4Wrapper'

// const Contact = lazy(() => import('../../components/ContactForm'))
// const MiddleBlock = lazy(() => import('../../components/MiddleBlock'))
// const Container = lazy(() => import('../../common/Container'))
// const ScrollToTop = lazy(() => import('../../common/ScrollToTop'))
// const ContentBlock = lazy(() => import('../../components/ContentBlock'))
// const Testimonials = lazy(() => import('./Testimonials'))

const Home = ({ children }: any) => {
  const [DynamicComponent, setDynamicComponent] = useState<any>(null);

  const loadDynamicComponent = async () => {
    // Dynamic import - loading the component asynchronously
    const dynamicComponent = await import("../components/Landing/index");
    setDynamicComponent(() => dynamicComponent.default);
  };
  useEffect(() => {
    loadDynamicComponent();
  }, []);
  return <div>{DynamicComponent && <DynamicComponent />}</div>;
};

export default Home;
