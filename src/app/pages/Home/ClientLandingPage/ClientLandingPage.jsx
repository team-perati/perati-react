import React, { useState, useEffect } from 'react';
import { enquireScreen } from 'enquire-js';

// import Nav2 from './Nav2';
import Banner3 from './Banner3';

import {
  // Nav20DataSource,
  Banner30DataSource,
  Footer20DataSource,
  // Footer20DataSource,
} from './data.source';
import './less/antMotionStyle.less';
import { useAppSelector } from '../../../store';
import { shallowEqual } from 'react-redux';
import Page3 from './Page3';
import Page4 from './Page4';
import Footer2 from './Footer2';
// import { getTeam } from '../../../../app/redux/team/team.action';
// import { updateTeamState } from '../../../../app/redux/team/team.slice';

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
    // <Nav2
    //   id="Nav2_0"
    //   key="Nav2_0"
    //   dataSource={Nav20DataSource}
    //   isMobile={isMobile}
    // />,
    <Banner3
      id="Banner3_0"
      key="Banner3_0"
      dataSource={Banner30DataSource}
      isMobile={isMobile}
      company={selectedTeamData}
    />,
    <Page3 key={"page_3"} isMobile={isMobile} />,
    <Page4 key={"page_45"} isMobile={isMobile} />,

  ];

  // const dispatch = useAppDispatch()
  // const split = window.location.hostname.split('.')
  // const host = split[0]
//   useEffect(() => {
//     const getTeamData = async () => {
//         // const queryParamsString = location.search.substring(1), // remove the "?" at the start
//         //     searchParams = new URLSearchParams(queryParamsString),
//         //     partnerCode = searchParams.get('partnerCode')
//         // invitedBy = searchParams.get('invitedBy')

//         const teamData = await getTeam(host)
//         // eslint-disable-next-line no-console
//         console.log(teamData);
        
//         dispatch(
//           updateTeamState({
//             selectedTeamData: teamData,
//           })
//         )
//         // setInviter(teamData)
//     }
//     getTeamData()
//     // eslint-disable-next-line react-hooks/exhaustive-deps
// }, [host])

  return (
    <div
      className="templates-wrapper"
    >
      {show && children}
      <Footer2
        dataSource={Footer20DataSource}
        isMobile={isMobile}
      />
    </div>
  );
};

export default ClientLandingPage;