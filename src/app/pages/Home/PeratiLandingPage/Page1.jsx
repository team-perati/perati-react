import React from 'react';
import PropTypes from 'prop-types';
import TweenOne from 'rc-tween-one';
import { Button } from 'antd';
import QueueAnim from 'rc-queue-anim';
import RcScrollElement from 'rc-scroll-anim/lib/ScrollElement';
// import { useNavigate } from 'react-router-dom';

export default function Page1({ isMobile }) {
  // const navigate = useNavigate()
  return (
    <RcScrollElement id="page1" className="content-wrapper page"
      style={{
        top: isMobile ? "20%" : undefined
      }}>
      <TweenOne
        key="image"
        className="image1 image-wrapper"
        animation={{ x: 0, opacity: 1, ease: 'easeOutQuad' }}
        style={{ transform: 'translateX(-100px)', opacity: 0 }}
      />
      <QueueAnim
        type={isMobile ? 'bottom' : 'right'}
        className="text-wrapper"
        key="text"
        leaveReverse
      >
        <h2 key="h2">Customization</h2>
        <p key="p" style={{ maxWidth: 420 }}>Tailor the system to your organization's unique requirements with flexible customization options: reports, analytics, branding, interest formulas, and many more.</p>
        <div key="button">
          <Button type="primary" size="large" shape='round' href={"https://forms.gle/neunDBX3eJZd9a1UA"} target="_blank" rel={'noopener'}>
            BOOK A DEMO
          </Button>
        </div>
      </QueueAnim>
    </RcScrollElement>
  );
}
Page1.propTypes = {
  isMobile: PropTypes.bool,
};
