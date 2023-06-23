import React, { useState, useEffect } from 'react';
import { enquireScreen } from 'enquire-js';

import Nav2 from './Nav2';
import Banner3 from './Banner3';
import Content10 from './Content10';
import Footer2 from './Footer2';

import {
  Nav20DataSource,
  Banner30DataSource,
  Content100DataSource,
  Footer20DataSource,
} from './data.source';
import './less/antMotionStyle.less';

const { location = {} } = typeof window !== 'undefined' ? window : {};

const ClientLandingPage = () => {
  const [isMobile, setIsMobile] = useState(false);
  const [show, setShow] = useState(!location.port);

  useEffect(() => {
    let unmounted = false;
    enquireScreen((b) => {
      if (!unmounted) {
        setIsMobile(!!b);
      }
    });
    if (location.port) {
      setTimeout(() => {
        if (!unmounted) {
          setShow(true);
        }
      }, 500);
    }
    return () => {
      unmounted = true;
    };
  }, []);

  const children = [
    <Nav2
      id="Nav2_0"
      key="Nav2_0"
      dataSource={Nav20DataSource}
      isMobile={isMobile}
    />,
    <Banner3
      id="Banner3_0"
      key="Banner3_0"
      dataSource={Banner30DataSource}
      isMobile={isMobile}
    />,
    <Content10
      id="Content10_0"
      key="Content10_0"
      dataSource={Content100DataSource}
      isMobile={isMobile}
    />,
    <Footer2
      id="Footer2_0"
      key="Footer2_0"
      dataSource={Footer20DataSource}
      isMobile={isMobile}
    />,
  ];

  return (
    <div
      className="templates-wrapper"
    >
      {show && children}
    </div>
  );
};

export default ClientLandingPage;