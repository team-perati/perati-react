import { ProCard } from '@ant-design/pro-components'
// import { Grid } from 'antd'
import React from 'react'

interface PageProps {
    name: string
    header: any
}

function Page({ name, header }: PageProps) {
    // const {xs} = Grid.useBreakpoint()
    return (
        <div>
            <div className="page-layout">
                <ProCard.Group direction={'row'}>{header}</ProCard.Group>
            </div>
        </div>
    )
}

export default Page
