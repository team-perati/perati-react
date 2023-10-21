import React from 'react'
import { Button } from 'antd'
import QueueAnim from 'rc-queue-anim'
import moment from 'moment'
import Texty from 'rc-texty'

const Banner = ({ company, ...props }) => {
    const { dataSource } = props

    const children = dataSource.textWrapper.children.map((item) => {
        const { name, texty, ...$item } = item

        if (name.match('button')) {
            return (
                <Button type="primary" key={name} {...$item} href="/login">
                    {item.children}
                </Button>
            )
        }
        if (name.match('slogan')) {
            return (
                <div key={company.name} {...$item}>
                    {company.name}
                </div>
            )
        }
        if (name.match('headline')) {
            return (
                <div key={company.headline} {...$item}>
                    {company.headline}
                </div>
            )
        }
        if (name.match('registrationDate')) {
            return (
                <div key={name} {...$item}>
                    <br />
                    <br />

                    <div key={company.address} {...$item}>
                        {company.address}
                    </div>
                    <div>{company.email}</div>
                    <div>{company.phone}</div>
                    <br />
                    <div>{company.registrationNumber}</div>
                    <div>
                        Copyright ©{' '}
                        {company.registrationDate
                            ? moment
                                  .unix(company.registrationDate)
                                  .format('YYYY')
                            : moment().format('YYYY')}
                    </div>
                </div>
            )
        }

        return (
            <div key={name} {...$item}>
                {texty ? (
                    <Texty type="mask-bottom">{item.children}</Texty>
                ) : (
                    item.children
                )}
            </div>
        )
    })

    // useEffect(() => {
    //   var myElement = document.getElementById('Banner3_0');

    //   // Change the background image
    //   myElement.style.backgroundImage = company.backgroundUrl;
    // }, [company.backgroundUrl])
    return (
        <div
            id={'Banner3_0'}
            {...dataSource.wrapper}
            style={{ backgroundImage: `url(${company.backgroundUrl})` }}
        >
            <QueueAnim
                key="QueueAnim"
                type={['bottom', 'top']}
                delay={200}
                {...dataSource.textWrapper}
            >
                {/* <div
             style={{zIndex: 9, maxWidth: 845, height: '100%', opacity: 0.1, position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "white"}}
          /> */}
                <div
                    style={{
                        padding: 12,
                        backgroundColor: 'rgba(0,0,0,0.6)',
                        borderRadius: 24,
                    }}
                >
                    {children}
                </div>
            </QueueAnim>
        </div>
    )
}

export default Banner
