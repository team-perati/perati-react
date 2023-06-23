import React from 'react';
import PropTypes from 'prop-types';
import classNames from 'classnames';
import { Row, Col, Button } from 'antd';
import { useNavigate } from 'react-router-dom';

// const searchEngine = 'Google';

const PeratiHeader = ({ isFirstScreen, isMoblie }) => {
  // const [menuVisible, setMenuVisible] = useState(false);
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
              <img
                src={'/logo192.png'}
                width={'auto'}
                height={60}
                alt={'Company logo'}
              />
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

PeratiHeader.propTypes = {
  isFirstScreen: PropTypes.bool,
  isMoblie: PropTypes.bool,
};

export default PeratiHeader;