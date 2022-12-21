import {
    EditOutlined,
    DeleteOutlined,
    PlusOutlined,
    SearchOutlined,
    CaretDownFilled,
} from '@ant-design/icons'
import {
    Dropdown,
    Menu,
    List,
    Typography,
    Button,
    Col,
    Input,
    Row,
    Grid,
} from 'antd'
import { useEffect, useState } from 'react'
import { MdOutlinePayments, MdPayment, MdWatchLater } from 'react-icons/md'
import { shallowEqual } from 'react-redux'
import { useLocation, useNavigate } from 'react-router-dom'
import { Borrow } from '../../../../domain/entities/Borrow'
import { deleteBorrower } from '../../../redux/borrow/borrow.actions'
import { updateTeamState } from '../../../redux/team/team.slice'
import { useAppDispatch, useAppSelector } from '../../../store'

const BorrowTable = () => {
    const { borrowers, styles } = useAppSelector(
        (state) => ({
            styles: state.styles,
            borrowers: state.borrow.borrowers,
        }),
        shallowEqual
    )
    const [filteredBorrowers, setFilteredBorrowers] = useState(borrowers)
    const [toSearch, setToSearch] = useState('')
    const [loading, setLoading] = useState(false)
    const navigate = useNavigate()
    const location = useLocation()

    useEffect(() => {
        let timeout: any
        if (toSearch) {
            timeout = setTimeout(() => {
                const filtered = [...borrowers].filter((borrower: Borrow) => {
                    const splittedTitle = borrower.title
                        .toLowerCase()
                        .replace(/ /g, '')
                    return splittedTitle.includes(toSearch)
                })
                setFilteredBorrowers(filtered)
            }, 100)
        } else {
            setFilteredBorrowers(borrowers)
        }
        return () => {
            timeout && clearTimeout(timeout)
        }
    }, [borrowers, toSearch])
    const handleSearch = (e: string) => {
        setToSearch(e)
    }
    const { xs } = Grid.useBreakpoint()

    const dispatch = useAppDispatch()
    const handleShowEditBorrower = async (borrower: Borrow) => {
        dispatch(
            updateTeamState({
                showBorrowersForm: true,
                borrower: {
                    ...borrower,
                    id: borrower.id as string,
                },
            })
        )
    }
    // const handleCloseEditBorrower = async () => {
    //     setBorrower(undefined)
    //     dispatch(
    //         updateTeamState({
    //             showBorrowersForm: false,
    //         })
    //     )
    // }
    const handleDeleteBorrower = async (borrower: Borrow) => {
        setLoading(true)
        await dispatch(deleteBorrower(borrower))
        setLoading(false)
    }

    const showPayBorrower = (borrower: Borrow) => {
        dispatch(
            updateTeamState({
                showPayBorrower: true,
                showBorrowersForm: false,
                borrower: {
                    ...borrower,
                    id: borrower.id as string,
                },
            })
        )
    }

    const viewCreateBorrower = () => {
        dispatch(
            updateTeamState({
                showBorrowersForm: true,
            })
        )
    }
    return (
        <div>
            <Row
                wrap={false}
                align={'middle'}
                gutter={[
                    {
                        xs: 6,
                        md: 12,
                    },
                    {
                        xs: 6,
                        md: 12,
                    },
                ]}
                style={{
                    padding: '16px 0',
                }}
            >
                <Col>
                    <Button
                        size={'large'}
                        shape={'round'}
                        style={{
                            backgroundColor: styles.primary,
                            color: 'white',
                            alignItems: 'center',
                        }}
                        onClick={viewCreateBorrower}
                    >
                        <PlusOutlined
                            style={{
                                color: 'white',
                                fontSize: xs ? 21 : 14,
                            }}
                        />
                        Borrower
                    </Button>
                </Col>
                <Col>
                    <Input
                        value={toSearch}
                        onChange={(e) => handleSearch(e.target.value)}
                        allowClear
                        autoFocus
                        suffix={
                            <Button icon={<SearchOutlined />} type="link" />
                        }
                        size="large"
                        placeholder="Please enter"
                    />
                </Col>
            </Row>
            <List
                bordered
                dataSource={filteredBorrowers}
                renderItem={(item) => (
                    <List.Item
                        actions={
                            xs
                                ? [
                                      <Dropdown
                                          trigger={['click']}
                                          key="edit-borrow-table-actions-2"
                                          overlay={
                                              <Menu>
                                                  <Menu.Item
                                                      onClick={() =>
                                                          showPayBorrower(item)
                                                      }
                                                      icon={
                                                          <MdPayment
                                                              style={{
                                                                  color: '#1890ff',
                                                              }}
                                                          />
                                                      }
                                                  >
                                                      Pay
                                                  </Menu.Item>
                                                  <Menu.Item
                                                      onClick={() =>
                                                          navigate(
                                                              `${location.pathname}/${item.id}/payments?title=${item.title}`,
                                                              {
                                                                  state: {
                                                                      borrower:
                                                                          item,
                                                                  },
                                                              }
                                                          )
                                                      }
                                                      icon={
                                                          <MdOutlinePayments
                                                              style={{
                                                                  color: '#1890ff',
                                                              }}
                                                          />
                                                      }
                                                  >
                                                      Payments
                                                  </Menu.Item>
                                                  <Menu.Item
                                                      onClick={() =>
                                                          handleShowEditBorrower(
                                                              item
                                                          )
                                                      }
                                                      icon={
                                                          <EditOutlined
                                                              style={{
                                                                  color: '#1890ff',
                                                              }}
                                                          />
                                                      }
                                                  >
                                                      Update
                                                  </Menu.Item>
                                                  <Menu.Item
                                                      onClick={() =>
                                                          handleDeleteBorrower(
                                                              item
                                                          )
                                                      }
                                                      icon={
                                                          <DeleteOutlined
                                                              style={{
                                                                  color: 'red',
                                                              }}
                                                          />
                                                      }
                                                  >
                                                      Delete
                                                  </Menu.Item>
                                              </Menu>
                                          }
                                      >
                                          <Typography.Link
                                              key={'edit-borrow-table-actions'}
                                          >
                                              More <CaretDownFilled />
                                          </Typography.Link>
                                      </Dropdown>,
                                  ]
                                : [
                                      <Typography.Link
                                          disabled={loading}
                                          hidden={xs}
                                          onClick={() => showPayBorrower(item)}
                                          key={'edit-borrow-table-actions'}
                                      >
                                          Pay
                                      </Typography.Link>,
                                      <Typography.Link
                                          disabled={loading}
                                          hidden={xs}
                                          // href={`${location.pathname}/${item.id}/payments`}
                                          onClick={() =>
                                              navigate(
                                                  `${location.pathname}/${item.id}/payments?title=${item.title}`,
                                                  {
                                                      state: {
                                                          borrower: item,
                                                      },
                                                  }
                                              )
                                          }
                                          key={'edit-borrow-table-actions2'}
                                      >
                                          Payments
                                      </Typography.Link>,
                                      <Dropdown
                                          trigger={['click']}
                                          key="edit-borrow-table-actions-2"
                                          disabled={loading}
                                          overlay={
                                              <Menu>
                                                  <Menu.Item
                                                      hidden={!xs}
                                                      onClick={() =>
                                                          showPayBorrower(item)
                                                      }
                                                      icon={
                                                          <EditOutlined
                                                              style={{
                                                                  color: '#1890ff',
                                                              }}
                                                          />
                                                      }
                                                  >
                                                      Pay
                                                  </Menu.Item>
                                                  <Menu.Item
                                                      hidden={!xs}
                                                      onClick={() =>
                                                          navigate(
                                                              `${location.pathname}/${item.id}/payments?title=${item.title}`,
                                                              {
                                                                  state: {
                                                                      borrower:
                                                                          item,
                                                                  },
                                                              }
                                                          )
                                                      }
                                                      icon={
                                                          <MdWatchLater
                                                              style={{
                                                                  color: '#1890ff',
                                                              }}
                                                          />
                                                      }
                                                  >
                                                      Payments
                                                  </Menu.Item>
                                                  <Menu.Item
                                                      onClick={() =>
                                                          handleShowEditBorrower(
                                                              item
                                                          )
                                                      }
                                                      icon={
                                                          <EditOutlined
                                                              style={{
                                                                  color: '#1890ff',
                                                              }}
                                                          />
                                                      }
                                                  >
                                                      Update
                                                  </Menu.Item>
                                                  <Menu.Item
                                                      onClick={() =>
                                                          handleDeleteBorrower(
                                                              item
                                                          )
                                                      }
                                                      icon={
                                                          <DeleteOutlined
                                                              style={{
                                                                  color: 'red',
                                                              }}
                                                          />
                                                      }
                                                  >
                                                      Delete
                                                  </Menu.Item>
                                              </Menu>
                                          }
                                      >
                                          <Typography.Link
                                              key={'edit-borrow-table-actions'}
                                              disabled={loading}
                                          >
                                              More <CaretDownFilled />
                                          </Typography.Link>
                                      </Dropdown>,
                                  ]
                        }
                    >
                        <></>
                        <List.Item.Meta
                            // avatar={
                            //     <Avatar src="https://joeschmoe.io/api/v1/random" />
                            // }
                            title={
                                <Typography.Title level={4}>
                                    {item.title}
                                </Typography.Title>
                            }
                            description={
                                <Typography.Paragraph
                                    ellipsis={{
                                        rows: 1,
                                    }}
                                >
                                    {item.note}
                                </Typography.Paragraph>
                            }
                        />
                    </List.Item>
                )}
            />
        </div>
    )
}

export default BorrowTable
