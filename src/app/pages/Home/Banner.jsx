import React from 'react';
import QueueAnim from 'rc-queue-anim';
// import TweenOne from 'rc-tween-one';
import { getChildrenToRender } from './utils';
import { Col, Row } from 'antd';
// import RcScrollElement from 'rc-scroll-anim/lib/ScrollElement';

class Banner extends React.PureComponent {
  render() {
    const { ...tagProps } = this.props;
    const { dataSource } = tagProps;
    delete tagProps.dataSource;
    delete tagProps.isMobile;
    const animType = {
      queue: 'bottom',
      one: {
        opacity: 1,
        type: 'from',
        ease: 'easeOutQuad',
      },
    };
    return (
      <section >
        <div {...tagProps} {...dataSource.wrapper} style={{ padding: 24 }}>
          <div {...dataSource.page} >
            <Row>
              <Col lg={12}>
                <QueueAnim
                  key="text"
                  type={animType.queue}
                  leaveReverse
                  ease={['easeOutQuad', 'easeInQuad']}
                  {...dataSource.childWrapper}
                  componentProps={{
                    md: dataSource.childWrapper.md,
                    xs: dataSource.childWrapper.xs,
                  }}
                >
                  {dataSource.childWrapper.children.map(getChildrenToRender)}
                </QueueAnim>
              </Col>
              <Col>
                <img src={dataSource.image.children} width="100%" alt="img" />

              </Col>
            </Row>
            {/* <TweenOne animation={animType.one} key="title" {...dataSource.image} style={{ padding: 24 }}> */}
            {/* </TweenOne> */}
          </div>
        </div>
      </section>
    );
  }
}
export default Banner;
