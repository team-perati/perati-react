import React from 'react';
import PropTypes from 'prop-types';
import classNames from 'classnames';
import { Row, Col, Button } from 'antd';
import { useNavigate } from 'react-router-dom';
// import { getMyTeam, } from '../../../redux/team/team.action';
import { useAppSelector } from '../../../store';
import { shallowEqual } from 'react-redux';
// import { updateTeamState } from '../../../redux/team/team.slice';

// const searchEngine = 'Google';

const ClientHeader = ({ isFirstScreen, isMobile }) => {
  // const [menuVisible, setMenuVisible] = useState(false);

  const {
    logoUrl
  } = useAppSelector(
    (state) => ({
      logoUrl: state.team.selectedTeamData.logoUrl || '',

    }),
    shallowEqual
  )

  const navigate = useNavigate()
  // const onMenuVisibleChange = (visible) => {
  //   setMenuVisible(visible);
  // };

  // const handleShowMenu = () => {
  //   setMenuVisible(true);
  // };

  // const handleHideMenu = () => {
  //   setMenuVisible(false);
  // };

  // const handleSelectFilter = (value, option) => {
  //   const optionValue = option.props['data-label'];
  //   return (
  //     optionValue === searchEngine ||
  //     optionValue.indexOf(value.toLowerCase()) > -1
  //   );
  // };

  const headerClassName = classNames({
    clearfix: true,
    'home-nav-white': !isFirstScreen,
  });
  // const dispatch = useAppDispatch()
  // useEffect(() => {
  //   const split = window.location.hostname.split('.')
  //   const host = split[0]
  //   const listener = getMyTeam(host, (resp) => {
  //     dispatch(
  //       updateTeamState({
  //         selectedTeamData: resp,
  //       })
  //     )
  //   })
  //   return () => listener()
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [])

  return (
    <header id="header" className={headerClassName} style={{ padding: isMobile ? "0 12px" : undefined }}>
      <nav
        style={{
          height: 80,
          padding: isMobile ? 0 : '24px 40px 0',
          display: 'flex',
          alignItems: 'center',
          width: '100%',
        }}
      >
        <Row justify="space-between" style={{ width: '100%' }} wrap={false}>
          <Col xs={8}>
            <div style={{ cursor: 'pointer' }} onClick={() => navigate("/")}>
              {/* {logoUrl && ( */}
              <Row wrap={false} gutter={[12, 12]}>
                <Col  >
                <img
                src={logoUrl || '/logo192.png'}
                width={isMobile ? "100%" : 'auto'}
                height={isMobile ? "100%" : 60}
                alt={'Upload your logo'}
              />
                </Col>
                <Col style={{ 
                  display: isMobile ? 'none' : 'block'
                }}>
                  <h6 style={{marginBottom: 0, fontSize: 22, fontWeight: 'bold', color: "#281A39"}}>
                    PERATI
                  </h6>
                  <h6 style={{fontSize: 14, fontWeight: 'bold', color: "#281A39"}}>
                    Streamline. Optimize. Analyze.
                  </h6>
                </Col>
</Row>
              {/* )} */}
            </div>
          </Col>
          <Col style={{ display: 'flex', alignItems: 'center' }}>
            <Row align="middle">
              <Col>
                <Button size="large" shape="round" onClick={() => navigate('/login')}>
                  Log in
                </Button>
              </Col>
              <Col>
                {/* <Button size="large" shape="round" onClick={() => navigate('/register')}>
                  Sign up
                </Button> */}
              </Col>
            </Row>
          </Col>
        </Row>
      </nav>
    </header>
  );
};

ClientHeader.propTypes = {
  isFirstScreen: PropTypes.bool,
  isMoblie: PropTypes.bool,
};

export default ClientHeader;