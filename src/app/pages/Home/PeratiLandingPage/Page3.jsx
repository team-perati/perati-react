import React from 'react';
import PropTypes from 'prop-types';
import TweenOne from 'rc-tween-one';
import { Button } from 'antd';
import QueueAnim from 'rc-queue-anim';
import RcScrollElement from 'rc-scroll-anim/lib/ScrollElement';
// import { useNavigate } from 'react-router-dom';

export default function Page3({ isMobile }) {
  // const navigate = useNavigate()
  return (
    <RcScrollElement id="page3" className="content-wrapper page">
      <TweenOne
        key="image"
        className="image3 image-wrapper"
        animation={{ x: 0, opacity: 1, ease: 'easeOutQuad' }}
        style={{ transform: 'translateX(-100px)', opacity: 0 }}
      />
      <QueueAnim
        className="text-wrapper"
        key="text"
        type={isMobile ? 'bottom' : 'right'}
        leaveReverse
        style={{}}
      >
        <h2 key="h2">All-in-one system</h2>
        <p key="p" style={{ maxWidth: 420 }}>
          Leveraging Cloud Services for real-time updates, scalable infrastructure, and data security. Seamless member access to financial information, efficient website admin management all in one end-to-end system.
        </p>
        <div key="button">
          <Button type="primary" size="large" shape='round' href={"https://forms.gle/neunDBX3eJZd9a1UA"} target="_blank" rel={'noopener'}>
            BOOK A DEMO
          </Button>
        </div>
      </QueueAnim>
    </RcScrollElement>
  );
}
Page3.propTypes = {
  isMobile: PropTypes.bool,
};
