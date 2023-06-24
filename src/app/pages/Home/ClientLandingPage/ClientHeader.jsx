import React, { useEffect } from 'react';
import PropTypes from 'prop-types';
import classNames from 'classnames';
import { Row, Col, Button } from 'antd';
import { useNavigate } from 'react-router-dom';
import { getMyTeam, } from '../../../redux/team/team.action';
import { useAppDispatch, useAppSelector } from '../../../store';
import { shallowEqual } from 'react-redux';
import { updateTeamState } from '../../../redux/team/team.slice';

// const searchEngine = 'Google';

const ClientHeader = ({ isFirstScreen, isMoblie }) => {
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
  const dispatch = useAppDispatch()
  useEffect(() => {
    const split = window.location.hostname.split('.')
    const host = split[0]
    // eslint-disable-next-line no-console
    console.log(host);
    const listener = getMyTeam(host, (resp) => {
      // eslint-disable-next-line no-console
      console.log(resp);

      dispatch(
        updateTeamState({
          selectedTeamData: resp,
        })
      )
    })
    return () => listener()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  // eslint-disable-next-line no-console
  console.log(logoUrl);
  return (
    <header id="header" className={headerClassName}>
      <nav
        style={{
          height: 80,
          padding: '0 40px',
          display: 'flex',
          alignItems: 'center',
          width: '100%',
        }}
      >
        <Row justify="space-between" style={{ width: '100%' }}>
          <Col>
            <div style={{ cursor: 'pointer' }} onClick={() => navigate("/")}>
              {logoUrl && (
                <img
                  src={logoUrl}
                  height={60}
                  style={{ maxHeight: 60, width: "100%" }}
                  alt={'Company logo'}
                />
              )}
            </div>
          </Col>
          <Col style={{ display: 'flex', alignItems: 'center' }}>
            <Row align="middle">
              <Col>
                <Button type="text" size="large" shape="round" onClick={() => navigate('/login')}>
                  Log in
                </Button>
              </Col>
              <Col>
                <Button size="large" shape="round" onClick={() => navigate('/register')}>
                  Sign up
                </Button>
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