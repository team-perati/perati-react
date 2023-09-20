import type { ProColumns } from '@ant-design/pro-components'
import { EditableProTable } from '@ant-design/pro-components'
import { Typography } from 'antd'
import { ExpandableConfig } from 'antd/lib/table/interface'
import React, { useEffect, useState } from 'react'
// import { shallowEqual } from 'react-redux';
// import { useAppSelector } from '../store';

type DataSourceType = {
    id: React.Key
    title?: string
    decs?: string
    state?: string
    created_at?: number
    children?: DataSourceType[]
}

interface EditableTableProps {
    data: any[]
    columns: ProColumns[]
    onChange: (data: any) => void
    title?: any
    summary?: any
    expandable?: ExpandableConfig<DataSourceType>
    withActions?: boolean
    recordCreatorProps?: boolean
}

const EditableTable = ({
    data,
    columns,
    onChange,
    title,
    summary,
    expandable,
    withActions,
    recordCreatorProps,
}: EditableTableProps) => {
    // const { styles } = useAppSelector(
    //     (state) => ({
    //         styles: state.styles,

    //     }),
    //     shallowEqual
    // )
    const [editableKeys, setEditableRowKeys] = useState<React.Key[]>([])
    const [dataSource, setDataSource] = useState<DataSourceType[]>(data)

    // eslint-disable-next-line no-unused-vars
    const columns2: ProColumns<DataSourceType>[] = [
        {
            title: '活动名称',
            dataIndex: 'title',
            width: '30%',
            formItemProps: {
                rules: [
                    {
                        required: true,
                        whitespace: true,
                        message: '此项是必填项',
                    },
                    {
                        message: '必须包含数字',
                        pattern: /[0-9]/,
                    },
                    {
                        max: 16,
                        whitespace: true,
                        message: '最长为 16 位',
                    },
                    {
                        min: 6,
                        whitespace: true,
                        message: '最小为 6 位',
                    },
                ],
            },
        },
        {
            title: '状态',
            key: 'state',
            dataIndex: 'state',
            valueType: 'select',
            valueEnum: {
                all: { text: '全部', status: 'Default' },
                open: {
                    text: '未解决',
                    status: 'Error',
                },
                closed: {
                    text: '已解决',
                    status: 'Success',
                },
            },
        },
        {
            title: '描述',
            dataIndex: 'decs',
        },
        {
            title: '操作',
            valueType: 'option',
            width: 250,
            render: () => {
                return null
            },
        },
    ]

    const handleChange = (data: any) => {
        // eslint-disable-next-line no-console
        // console.log(data)

        setDataSource(data)
        onChange(data)
    }

    useEffect(() => {
        setDataSource(data)
    }, [data])
    return (
        <EditableProTable<DataSourceType>
            summary={summary}
            expandable={expandable}
            columns={[
                ...columns,
                {
                    title: 'Actions',
                    valueType: 'option',
                    hideInTable: withActions ? false : true,
                    render: (text, record, _, action) => [
                        <Typography.Link
                            key="editable"
                            onClick={(e) => {
                                e.preventDefault()
                                e.stopPropagation()
                                action?.startEditable?.(record.id)
                            }}
                        >
                            Edit
                        </Typography.Link>,
                        //   <Typography.Link
                        //     key="delete"
                        //     type='danger'
                        //     onClick={() => {
                        //       setDataSource(dataSource.filter((item) => item.id !== record.id));
                        //     }}
                        //   >
                        //     Delete
                        //   </Typography.Link>,
                    ],
                },
            ]}
            rowKey="id"
            bordered
            headerTitle={title}
            scroll={{
                x: 960,
            }}
            // rowSelection={{
            //     onChange(selectedRowKeys, rows, info) {
            //         // eslint-disable-next-line no-console
            //         // console.log(selectedRowKeys)
            //         // setSelectedRows(rows)
            //         setEditableRowKeys(selectedRowKeys)
            //     },
            //     selectedRowKeys: editableKeys,
            // }}
            // onRow={(row: any) => {
            //     return {
            //         onDoubleClick: (event) => {
            //             const newKeys = [...editableKeys]
            //             if (newKeys.includes(row.id)) {
            //                 let idx = newKeys.findIndex(
            //                     (id) => id === row.id
            //                 )

            //                 // const newRows = [...selectedRows]
            //                 // let rowIdx = newRows.findIndex(
            //                 //     (rw) => rw.id === row.id
            //                 // )
            //                 newKeys.splice(idx, 1)
            //                 // newRows.splice(rowIdx, 1)
            //                 setEditableRowKeys(newKeys)
            //                 // setSelectedRows(newRows)
            //                 return
            //             } else {
            //                 setEditableRowKeys([
            //                     ...editableKeys,
            //                     row.id,
            //                 ])
            //                 // setSelectedRows([...selectedRows, row])
            //             }
            //         }, // click row
            //     }
            // }}
            value={dataSource}
            onValuesChange={handleChange}
            recordCreatorProps={
                recordCreatorProps === undefined
                    ? false
                    : {
                          newRecordType: 'dataSource',
                          record: () => ({
                              id: Date.now(),
                          }),
                      }
            }
            // style={{
            //     width: 1200
            // }}
            // rowClassName={'hoverRow'}
            // toolBarRender={() => {
            //     if(!editableKeys.length) return []
            //     return [
            //         <Button
            //         style={{
            //             backgroundColor: styles.primary,
            //             color: "white"
            //         }}
            //         key="save"
            //         shape={"round"}
            //         size='large'
            //         onClick={() => {
            //             // eslint-disable-next-line no-console
            //             setEditableRowKeys([])
            //         }}
            //         >
            //         Save
            //         </Button>,
            //     ];
            // }}

            editable={{
                type: 'multiple',
                editableKeys,
                actionRender: (row, config, dom) => [dom.save, dom.cancel],
                onValuesChange: (record, recordList) => {
                    // eslint-disable-next-line no-console
                    // console.log(record, recordList)

                    setDataSource(recordList)
                },
                onChange: setEditableRowKeys,
            }}
        />
    )
}

export default EditableTable
