import React from 'react';
import { Button } from 'antd';
import QueueAnim from 'rc-queue-anim';
import Texty from 'rc-texty';
import 'rc-texty/assets/index.css';
import moment from 'moment';

class Banner extends React.PureComponent {
  render() {
    const { company, ...currentProps } = this.props;
    const { dataSource } = currentProps;
    delete currentProps.dataSource;
    delete currentProps.isMobile;
    const children = dataSource.textWrapper.children.map((item) => {
      const { name, texty, ...$item } = item;
      // if (name.match('nameEn')) {
      //   return (
      //     <div key={company.address} {...$item}>
      //       {company.address}
      //     </div>
      //   );
      // }
      if (name.match('button')) {
        return (
          <Button type="primary" key={name} {...$item} href="/register">
            {item.children}
          </Button>
        );
      }
      if (name.match('slogan')) {
        return (
          <div key={company.name} {...$item}>
            {company.name}
          </div>
        );
      }
      if (name.match('headline')) {
        return (
          <div key={company.headline} {...$item}>
            {company.headline}
          </div>
        );
      }
      if (name.match('nameEn')) {
        return (
          <div key={name} {...$item}>

          </div>
        );
      }
      if (name.match('registrationDate')) {
        return (
          <div key={name} {...$item}>
            <br />
            <br />

            <div key={company.address} {...$item}>
              {company.address}
            </div>
            <div>
              {company.email}
            </div>
            <div>
              {company.phone}
            </div>
            <br />
            <div>
              {company.registrationNumber}
            </div>
            <div>
              Copyright © {company.registrationDate ? moment.unix(company.registrationDate).format("YYYY") : moment().format("YYYY")}
            </div>
          </div>
        );
      }


      return (
        <div key={name} {...$item}>
          {texty ? (
            <Texty type="mask-bottom">{item.children}</Texty>
          ) : (
            item.children
          )}
        </div>
      );
    });
    return (
      <div {...currentProps} {...dataSource.wrapper}>
        <QueueAnim
          key="QueueAnim"
          type={['bottom', 'top']}
          delay={200}
          {...dataSource.textWrapper}
        >
          {children}
        </QueueAnim>
      </div>
    );
  }
}
export default Banner;
