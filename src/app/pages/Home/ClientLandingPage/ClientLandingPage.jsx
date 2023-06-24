import React, { useState, useEffect } from 'react';
import { enquireScreen } from 'enquire-js';

import Nav2 from './Nav2';
import Banner3 from './Banner3';
// import Footer2 from './Footer2';

import {
  Nav20DataSource,
  Banner30DataSource,
  // Footer20DataSource,
} from './data.source';
import './less/antMotionStyle.less';
import { useAppSelector } from '../../../store';
import { shallowEqual } from 'react-redux';
import Page3 from './Page3';
import Page4 from './Page4';

const { location = {} } = typeof window !== 'undefined' ? window : {};

const ClientLandingPage = () => {
  const [isMobile, setIsMobile] = useState(false);
  const [show, setShow] = useState(!location.port);

  const {
    selectedTeamData
  } = useAppSelector(
    (state) => ({
      selectedTeamData: state.team.selectedTeamData,

    }),
    shallowEqual
  )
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
      company={selectedTeamData}
    />,
    <Page3 key={"page_3"} isMobile={isMobile} />,
    <Page4 key={"page_45"} isMobile={isMobile} />,
    // <Footer2
    //   id="Footer2_0"
    //   key="Footer2_0"
    //   dataSource={Footer20DataSource}
    //   isMobile={isMobile}
    // />,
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