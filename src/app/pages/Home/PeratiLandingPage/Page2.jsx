import React from 'react';
import TweenOne from 'rc-tween-one';
import { Button } from 'antd';
import QueueAnim from 'rc-queue-anim';
import RcScrollElement from 'rc-scroll-anim/lib/ScrollElement';
// import { useNavigate } from 'react-router-dom';

export default function Page2() {
  // const navigate = useNavigate()
  return (
    <RcScrollElement
      id="page2"
      className="content-wrapper page"
    >
      <QueueAnim
        className="text-wrapper left-text"
        key="text"
        duration={450}
        type="bottom"
        leaveReverse
      >
        <h2 key="h2">Dedicated After-Sales Support</h2>
        <p key="p" style={{ maxWidth: 310 }}>From data migration to reports generation, our knowledgeable team is there to guide and assist you, your staff, and your members every step of the way.</p>
        <div key="button">

          <Button type="primary" size="large" shape='round' href={"https://forms.gle/neunDBX3eJZd9a1UA"} target="_blank" rel={'noopener'}>
            BOOK A DEMO
          </Button>
        </div>
      </QueueAnim>
      <TweenOne
        key="image"
        className="image2 image-wrapper"
        animation={{ x: 0, opacity: 1, ease: 'easeOutQuad' }}
        style={{ transform: 'translateX(100px)', opacity: 1 }}
      />
    </RcScrollElement>
  );
}
