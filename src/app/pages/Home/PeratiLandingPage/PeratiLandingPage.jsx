import React, { useState } from 'react';
// import DocumentTitle from 'react-document-title';
// import Header from './Header';
import Banner from './Banner';
import Page1 from './Page1';
import Page2 from './Page2';
import Page3 from './Page3';
// import Page4 from './Page4';
import { enquireScreen } from 'enquire-js';

import Footer from './Footer';
import './static/style';
// import { Grid } from 'antd';
// import Content0 from './Content0';
// import Content1 from './Content1';
// import Content3 from './Content3';
// import { Content00DataSource, Content10DataSource, Content30DataSource } from './data.source';
import './less/antMotionStyle.less';
import './less/banner5.less';


import './static/header.less';
import './static/home.less';
import './static/footer.less';
import './static/responsive.less';
import { Banner50DataSource } from './data.source';


let isMobile = false;
enquireScreen((b) => {
  isMobile = b;
});
const PeratiLandingPage = () => {
  const [, setIsFirstScreen] = useState(false)
  const onEnterChange = (mode) => {
    setIsFirstScreen(mode === 'enter')
  }
  const children = [
    // <Header key="header" isFirstScreen={isFirstScreen} isMobile={isMobile} />,
    <Banner

      id="Banner5_0"
      key="Banner5_0"
      dataSource={Banner50DataSource}
      isMobile={isMobile}
      onEnterChange={onEnterChange} />,
    <Page1 key="page1" isMobile={isMobile} />,

    <Page2 key="page2" />,
    <Page3 key="page3" isMobile={isMobile} />,
    // <Page4 key="page4" />,

    // <Content0
    //   id="Content0_0"
    //   key="Content0_0"
    //   dataSource={Content00DataSource}
    //   isMobile={isMobile}
    // />,
    // <Content1
    //   id="Content1_0"
    //   key="Content1_0"
    //   dataSource={Content10DataSource}
    //   isMobile={isMobile}
    // />,
    // <Content3
    //   id="Content3_0"
    //   key="Content3_0"
    //   dataSource={Content30DataSource}
    //   isMobile={isMobile}
    // />,
    <Footer key="footer" />,
    // <DocumentTitle title="Ant Design - 一个 UI 设计语言" key="title" />,
  ]
  return (
    <>{children}</>
  );
}

export default PeratiLandingPage;
