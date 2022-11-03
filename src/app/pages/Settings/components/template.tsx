import React from 'react'
import { Typography } from 'antd'

interface TemplateProp {
    children: React.ReactNode
    style?: React.CSSProperties
}
export const SettingsTitle = ({ children, style }: TemplateProp) => {
    return (
        <Typography.Title level={3} style={style}>
            {children}
        </Typography.Title>
    )
}

export const SettingsDescription = ({ children }: TemplateProp) => {
    return <Typography.Paragraph>{children}</Typography.Paragraph>
}

export const SettingsFooterDescription = ({ children }: TemplateProp) => {
    return (
        <Typography.Paragraph
            style={{
                fontSize: 14,
                margin: '10px 0 0 0',
            }}
        >
            {children}
        </Typography.Paragraph>
    )
}

export const FooterDescription = ({ children, style }: TemplateProp) => {
    return (
        <Typography.Text type={'secondary'} style={style}>
            {children}
        </Typography.Text>
    )
}
