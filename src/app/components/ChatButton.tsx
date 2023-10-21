import {
    CaretDownFilled,
    CommentOutlined,
    SendOutlined,
    UserOutlined,
} from '@ant-design/icons'
import { Avatar, Button, Col, Input, List, Row, Select, Typography } from 'antd'
import React, { useEffect, useRef, useState } from 'react'
import { useAppDispatch, useAppSelector } from '../store'
import { shallowEqual } from 'react-redux'
import {
    CHAT_REPOSITORY,
    MESSAGE_REPOSITORY,
    PERSONNEL_REPOSITORY,
} from '../../data/repositories/constants'
import {
    collection,
    query,
    where,
    onSnapshot,
    addDoc,
    updateDoc,
    doc,
    getDocs,
    orderBy,
} from 'firebase/firestore'
import { db } from '../boot'
import { updateTeamState } from '../redux/team/team.slice'
import moment from 'moment'
import { BiEdit } from 'react-icons/bi'
import { GiCancel } from 'react-icons/gi'
import { FaArrowLeft } from 'react-icons/fa'
import { randomId } from '../pages/utils'

interface Chat {
    id?: string
    title: string
    ids: string[]
    creation: number
    modified: number
    isGroupChat: boolean
    latestMessage: string
    latestSenderId: string
    createdBy: string
    partnerCode: string
    isRemoved: boolean
    senderId: string
    senderUrl: string
    senderName: string
    originalMessage: string
    receipientUrls: {
        id: string
        url: string
    }[]
}

interface ChatMessage {
    senderId: string
    senderUrl?: string
    message: string
    senderName: string
    creation: number
    chatId: string
    partnerCode: string
    id?: string
}
function ChatButton() {
    const {
        styles,
        teamName,
        myName,
        activeTeam,
        currentTeamMembers,
        id,
        email,
        // idUrl
    } = useAppSelector(
        (state) => ({
            // user: state.auth.user,
            // isLoggedInUser: state?.auth?.isLoggedIn,
            // @ts-ignore
            idUrl: state?.auth?.user?.idUrl,
            email: state?.auth?.user?.email,
            myName: state?.auth?.user?.displayName,
            activeTeam: state?.auth?.user?.activeTeam,
            id: state?.auth?.user?.id,
            styles: state.styles,
            teamName: state.team.selectedTeamData.name,
            currentTeamMembers: state.team.currentTeamMembers,
        }),
        shallowEqual
    )
    moment.locale('en', {
        relativeTime: {
            future: 'in %s',
            past: '%s',
            s: 'just now',
            ss: '%ss',
            m: '1m',
            mm: '%dm',
            h: '1h',
            hh: '%dh',
            d: '1d',
            dd: '%dd',
            M: '1M',
            MM: '%dM',
            y: '1Y',
            yy: '%dY',
        },
    })
    const [open, setOpen] = useState(false)
    const [chats, setChats] = useState<Chat[]>([])
    const [filteredChats, setFilteredChats] = useState<Chat[]>([])
    const [chat, setChat] = useState<{
        open: boolean
        messages: ChatMessage[]
        title: string
        chatId: string
        isGroupChat: boolean
        groupUrls: any[]
        senderId: string
        senderUrl: string
        senderName: string
        receipientUrls: {
            id: string
            url: string
        }[]
    }>({
        open: false,
        messages: [],
        title: '',
        chatId: '',
        isGroupChat: false,
        groupUrls: [],
        senderId: '',
        senderUrl: '',
        senderName: '',
        receipientUrls: [],
    })
    // eslint-disable-next-line no-console
    // console.log(chat);

    const [selectedNames, setSelectedNames] = useState<string[]>([])
    const [search, setSearch] = useState('')
    const [message, setMessage] = useState('')
    const [createMessage, setCreateMessage] = useState(false)
    const [loading, setLoading] = useState(false)
    const dispatch = useAppDispatch()

    const handleOpen = () => {
        setOpen(true)
    }
    const handleClose = () => {
        setOpen(false)
    }

    const handleOpenChat = async (chat: Chat) => {
        // eslint-disable-next-line no-console
        // console.log(chat)

        const urls: Chat['receipientUrls'] = []
        chat.receipientUrls.forEach((receipt) => {
            if (urls.length < 2 && receipt.id !== id) {
                urls.push(receipt)
            }
        })

        const msgRef = collection(db, MESSAGE_REPOSITORY)
        const q = query(
            msgRef,
            where('chatId', '==', chat.id as string),
            orderBy('creation')
        )
        const docs = await getDocs(q)

        const msgs = docs.docs.map((docSnap) => {
            const msgData = docSnap.data()
            const found = currentTeamMembers.find(
                (member) => member.id === msgData.senderId
            )
            if (found) {
                return {
                    ...msgData,
                    // @ts-ignore
                    senderUrl: found.idUrl,
                    senderName: found.displayName,
                    id: docSnap.id,
                } as ChatMessage
            }
            return {
                ...msgData,
                id: docSnap.id,
            } as ChatMessage
        })
        setChat({
            open: true,
            ...chat,
            messages: [
                {
                    senderId: chat.senderId as string,
                    message: chat.originalMessage,
                    senderName: chat.senderName as string,
                    senderUrl: chat.senderUrl as string,
                    creation: chat.creation,
                    chatId: chat.id as string,
                    partnerCode: '',
                },
                ...msgs,
            ],
            senderName: chat.senderName as string,
            senderUrl: chat.senderUrl as string,
            chatId: chat.id as string,
            groupUrls: urls,
        })
    }

    const handleBackChat = () => {
        setChat({
            open: false,
            messages: [],
            title: '',
            chatId: '',
            isGroupChat: false,
            groupUrls: [],
            senderName: '',
            senderUrl: '',
            senderId: '',
            receipientUrls: [],
        })
    }

    const handleSubmitSend = async () => {
        setLoading(true)
        if (chat.open) {
            const messagePayload: ChatMessage = {
                senderUrl: '',
                senderId: id as string,
                message,
                senderName: '',
                creation: moment().unix(),
                chatId: chat.chatId,
                partnerCode: activeTeam,
            }
            // eslint-disable-next-line no-console
            // console.log(messagePayload);

            const msgRef = collection(db, MESSAGE_REPOSITORY)
            const resp = await addDoc(msgRef, messagePayload)
            messagePayload.id = resp.id
            setChat({
                ...chat,
                messages: [...chat.messages, messagePayload],
            })
            setMessage('')
            const chatRef = doc(db, CHAT_REPOSITORY, messagePayload.chatId)
            await updateDoc(chatRef, {
                latestMessage: message,
                modified: messagePayload.creation,
                latestSenderId: id,
            })
            setLoading(false)
            return
        }
        let name = `${myName}, `
        const isGroupChat = selectedNames.length > 1
        const urls: any[] = []
        selectedNames.forEach((id, idx) => {
            const found = currentTeamMembers.find((member) => member.id === id)
            const len = idx + 1
            if (found) {
                urls.push({
                    id: id,
                    // @ts-ignore
                    url: '',
                })
                if (!isGroupChat) {
                    name = found.displayName
                } else {
                    name +=
                        len === selectedNames.length
                            ? `${found.displayName}.`
                            : `${found.displayName}, `
                }
            }
        })

        const chatPayload: Chat = {
            title: name,
            ids: [...selectedNames, id as string],
            creation: moment().unix(),
            modified: moment().unix(),
            isGroupChat,
            originalMessage: message,
            latestMessage: message,
            createdBy: email,
            partnerCode: activeTeam,
            isRemoved: false,
            latestSenderId: id as string,
            senderId: id as string,
            receipientUrls: [
                ...urls,
                {
                    id: id,
                    url: '',
                },
            ],
            senderUrl: '',
            senderName: '',
        }
        // eslint-disable-next-line no-console
        // console.log(chatPayload)

        const chatRef = collection(db, CHAT_REPOSITORY)
        const resp = await addDoc(chatRef, chatPayload)
        setSelectedNames([])

        const urls2: Chat['receipientUrls'] = []
        chatPayload.receipientUrls.forEach((receipt) => {
            if (urls2.length < 2 && receipt.id !== id) {
                urls2.push(receipt)
            }
        })
        setChat({
            open: true,
            messages: [
                {
                    senderId: id as string,
                    message,
                    senderName: chatPayload.senderName,
                    senderUrl: chatPayload.senderUrl,
                    creation: moment().unix(),
                    chatId: resp.id,
                    partnerCode: chatPayload.partnerCode,
                    id: randomId(10),
                },
            ],
            isGroupChat,
            title: chatPayload.title,
            senderName: chatPayload.senderName as string,
            senderUrl: chatPayload.senderUrl as string,
            chatId: resp.id,
            groupUrls: urls2,
            senderId: id as string,
            receipientUrls: chat.receipientUrls,
        })
        setMessage('')
        setLoading(false)
        setCreateMessage(false)
    }
    const handleSearchSelectMember = (data: any, options: any) => {
        // eslint-disable-next-line no-console
        // console.log(data, options)
        setSelectedNames([...selectedNames, data])
    }

    const handleDeselectSearchSelectMember = (data: any) => {
        const selected = [...selectedNames]
        const idx = selected.findIndex((selected) => selected === data)
        selected.splice(idx, 1)
        setSelectedNames(selected)
    }

    useEffect(() => {
        if (!open) return
        if (!activeTeam) return
        const ref = collection(db, PERSONNEL_REPOSITORY)
        const q = query(
            ref,
            where('partnerCode', '==', activeTeam),
            where('isRemoved', '==', false)
        )

        const unsub = onSnapshot(q, async (docSnap) => {
            // const source = docSnap.metadata.fromCache ? 'local cache' : 'server'
            const data = docSnap.docs.map((docSnaps) => {
                return {
                    ...docSnaps.data(),
                    id: docSnaps.id,
                } as any
            })
            // const promises = await Promise.all(data)
            dispatch(
                updateTeamState({
                    currentTeamMembers: data,
                })
            )
        })
        return () => unsub()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTeam, open])

    useEffect(() => {
        if (!activeTeam) return
        const ref = collection(db, CHAT_REPOSITORY)
        const q = query(
            ref,
            where('partnerCode', '==', activeTeam),
            where('isRemoved', '==', false),
            where('ids', 'array-contains', id)
        )

        const unsub = onSnapshot(q, async (docSnap) => {
            // const source = docSnap.metadata.fromCache ? 'local cache' : 'server'
            const data = docSnap.docs.map((docSnaps) => {
                const chatData = docSnaps.data()
                const found = currentTeamMembers.find(
                    (member) => member.id === chatData.senderId
                )
                // eslint-disable-next-line no-console
                // console.log(found);
                const receipientUrls = chatData.receipientUrls.map(
                    (receipient: any) => {
                        const foundUrl = currentTeamMembers.find(
                            (member) => member.id === receipient.id
                        )

                        if (foundUrl) {
                            return {
                                ...receipient,
                                // @ts-ignore
                                url: foundUrl.idUrl || '',
                            }
                        } else {
                            return receipient
                        }
                    }
                )

                if (found) {
                    return {
                        ...chatData,
                        receipientUrls,
                        // @ts-ignore
                        senderUrl: found.idUrl,
                        senderName: found.displayName,
                        id: docSnaps.id,
                    } as any
                } else {
                    return {
                        ...chatData,
                        receipientUrls,
                        id: docSnaps.id,
                    } as any
                }
            })

            // eslint-disable-next-line no-console
            // console.log(data)
            setChats(data.sort((a, b) => b.modified - a.modified))
            // const promises = await Promise.all(data)
            // dispatch(
            //     updateTeamState({
            //         currentTeamMembers: data,
            //     })
            // )
        })
        return () => unsub()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTeam, currentTeamMembers])

    const chatHeight = 455
    const chatTitleHeight = 50
    const chatInputHeight = 54
    const chatInputHeight2 = 48
    const chatRef = useRef<any>(null)

    useEffect(() => {
        if (chatRef.current) {
            chatRef.current.scrollTop = chatRef.current.scrollHeight
        }
    }, [chat.messages])
    useEffect(() => {
        if (!search) {
            setFilteredChats(chats)
            return
        }

        const filtered = chats.filter((value) => {
            const title = value.title
            return (
                title.toLowerCase().indexOf(search.toLowerCase()) >= 0 ||
                title.toLowerCase().indexOf(search.toLowerCase()) >= 0
            )
        })
        // eslint-disable-next-line no-console
        // console.log(filtered);
        setFilteredChats(filtered)
    }, [chats, search])
    return (
        <div
            className="floating-button"
            style={{
                position: 'absolute',
                bottom: open ? 0 : 24,
                right: 24,
                zIndex: 99,
            }}
        >
            {open ? (
                <div
                    style={{
                        height: chatHeight,
                        width: 300,
                        border: '1px solid #efefef',
                        borderRadius: '8px 8px 0 0',
                        backgroundColor: 'white',
                    }}
                >
                    <Row
                        style={{
                            height: chatTitleHeight,
                            backgroundColor: styles.primary,
                            borderRadius: '8px 8px 0 0',
                            paddingLeft: chat.open ? undefined : 12,
                            cursor: 'pointer',
                        }}
                        wrap={false}
                        align={'middle'}
                        onClick={handleClose}
                    >
                        {chat.open && (
                            <Col span={2}>
                                <Row justify={'center'}>
                                    <Col>
                                        <FaArrowLeft
                                            onClick={(e) => {
                                                e.preventDefault()
                                                e.stopPropagation()
                                                handleBackChat()
                                            }}
                                            style={{
                                                color: 'white',
                                                cursor: 'pointer',
                                                fontWeight: 'bolder',
                                                marginLeft: 4,
                                            }}
                                        />
                                    </Col>
                                </Row>
                            </Col>
                        )}
                        <Col span={19}>
                            <Row>
                                <Col span={24}>
                                    {chat.open ? (
                                        <div>
                                            {chat.isGroupChat &&
                                            chat.groupUrls.length ? (
                                                <Row
                                                    align="middle"
                                                    gutter={[6, 12]}
                                                    wrap={false}
                                                    style={{
                                                        height: 50,
                                                        padding: '6px 0',
                                                    }}
                                                    justify={'center'}
                                                >
                                                    <Col
                                                        span={6}
                                                        style={{
                                                            height: '100%',
                                                            padding: 6,
                                                        }}
                                                    >
                                                        {/* @ts-ignore */}
                                                        <div
                                                            style={{
                                                                width: '100%',
                                                                height: '100%',
                                                                position:
                                                                    'relative',
                                                            }}
                                                        >
                                                            {/* <Avatar key={receipient.id} src={receipient.url} size={27} icon={<UserOutlined />} /> */}
                                                            <div
                                                                style={{
                                                                    position:
                                                                        'absolute',
                                                                    right: 0,
                                                                    top: 0,
                                                                }}
                                                            >
                                                                <Avatar
                                                                    src={
                                                                        chat
                                                                            .groupUrls[0]
                                                                            .url
                                                                    }
                                                                    size={28}
                                                                    icon={
                                                                        <UserOutlined />
                                                                    }
                                                                />
                                                            </div>
                                                            <div
                                                                style={{
                                                                    position:
                                                                        'absolute',
                                                                    left: 0,
                                                                    bottom: 0,
                                                                    borderRadius:
                                                                        '50%',
                                                                    backgroundColor:
                                                                        'white',
                                                                    padding: 1,
                                                                }}
                                                            >
                                                                <Avatar
                                                                    src={
                                                                        chat
                                                                            .groupUrls[1]
                                                                            .url
                                                                    }
                                                                    size={28}
                                                                    icon={
                                                                        <UserOutlined />
                                                                    }
                                                                />
                                                            </div>
                                                            {/* <Avatar src={item.receipientUrls[1].url} size={27} icon={<UserOutlined />} /> */}
                                                        </div>
                                                    </Col>
                                                    <Col span={18}>
                                                        <Typography.Paragraph
                                                            ellipsis={{
                                                                rows: 1,
                                                            }}
                                                            style={{
                                                                marginBottom: 0,
                                                                color: 'white',
                                                                fontSize: 16,
                                                                fontWeight: 500,
                                                            }}
                                                        >
                                                            {chat.title}
                                                        </Typography.Paragraph>
                                                    </Col>
                                                </Row>
                                            ) : (
                                                <div
                                                    style={{
                                                        width: '100%',
                                                        height: '100%',
                                                        position: 'relative',
                                                    }}
                                                >
                                                    <Row>
                                                        <Col span={4}>
                                                            <Row
                                                                justify={
                                                                    'center'
                                                                }
                                                            >
                                                                <Col>
                                                                    {chat.senderId !==
                                                                        id &&
                                                                    chat.senderUrl ? (
                                                                        <Avatar
                                                                            src={
                                                                                chat.senderUrl
                                                                            }
                                                                            size={
                                                                                28
                                                                            }
                                                                            icon={
                                                                                <UserOutlined />
                                                                            }
                                                                        />
                                                                    ) : (
                                                                        <Avatar
                                                                            size={
                                                                                28
                                                                            }
                                                                            icon={
                                                                                <UserOutlined />
                                                                            }
                                                                        />
                                                                    )}
                                                                </Col>
                                                            </Row>
                                                        </Col>
                                                        <Col span={20}>
                                                            <Typography.Paragraph
                                                                ellipsis={{
                                                                    rows: 1,
                                                                }}
                                                                style={{
                                                                    marginBottom: 0,
                                                                    color: 'white',
                                                                    fontSize: 16,
                                                                    fontWeight: 500,
                                                                }}
                                                            >
                                                                {chat.senderId ===
                                                                id
                                                                    ? chat.title
                                                                    : chat.senderName}
                                                            </Typography.Paragraph>
                                                        </Col>
                                                    </Row>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <Typography.Paragraph
                                            ellipsis={{ rows: 1 }}
                                            style={{
                                                marginBottom: 0,
                                                color: 'white',
                                                fontSize: 16,
                                                fontWeight: 500,
                                            }}
                                        >
                                            {teamName}
                                        </Typography.Paragraph>
                                    )}
                                </Col>
                            </Row>
                        </Col>
                        <Col span={3}>
                            <Row justify={'center'}>
                                <Col>
                                    <CaretDownFilled
                                        style={{ color: 'white' }}
                                    />
                                </Col>
                            </Row>
                        </Col>
                    </Row>

                    {chat.open ? (
                        <div
                            style={{
                                height:
                                    chatHeight -
                                    chatInputHeight -
                                    chatTitleHeight,
                                backgroundColor: 'white',
                                padding: 12,
                                overflowY: 'auto',
                            }}
                            ref={chatRef}
                        >
                            <List
                                dataSource={chat.messages}
                                renderItem={(item, idx) => {
                                    const prev = chat.messages[idx - 1] || {
                                        senderId: '',
                                    }
                                    const current = item
                                    const next = chat.messages[idx + 1] || {
                                        senderId: '',
                                    }
                                    // if(next && next.senderName === item.senderName){
                                    //     isSameNext = true
                                    // }
                                    const middle =
                                        current.senderId === prev.senderId &&
                                        current.senderId === next.senderId
                                    const top =
                                        current.senderId !== prev.senderId &&
                                        current.senderId === next.senderId
                                    const bottom =
                                        current.senderId === prev.senderId &&
                                        current.senderId !== next.senderId
                                    // const isMiddle = !isSameNext && isSame
                                    return (
                                        <div>
                                            {item.senderId === id ? (
                                                <Row
                                                    justify={'end'}
                                                    align={'middle'}
                                                    gutter={[6, 6]}
                                                    wrap={false}
                                                >
                                                    <Col>
                                                        {bottom && (
                                                            <Typography.Text>
                                                                {moment
                                                                    .unix(
                                                                        item.creation
                                                                    )
                                                                    .fromNow(
                                                                        true
                                                                    )
                                                                    .includes(
                                                                        'd'
                                                                    )
                                                                    ? moment
                                                                          .unix(
                                                                              item.creation
                                                                          )
                                                                          .format(
                                                                              'ddd • h:mmA'
                                                                          )
                                                                    : moment
                                                                          .unix(
                                                                              item.creation
                                                                          )
                                                                          .fromNow(
                                                                              true
                                                                          )}
                                                            </Typography.Text>
                                                        )}
                                                    </Col>
                                                    <Col>
                                                        <Row align={'middle'}>
                                                            <Col span={24}>
                                                                <div
                                                                    style={{
                                                                        backgroundColor:
                                                                            '#1890ff',
                                                                        padding:
                                                                            '8px 12px',
                                                                        borderRadius:
                                                                            top
                                                                                ? '20px 20px 5px 20px'
                                                                                : middle
                                                                                ? '20px 5px 5px 20px'
                                                                                : bottom
                                                                                ? '20px 5px 20px 20px'
                                                                                : '20px 20px 5px 20px',
                                                                        maxWidth: 210,
                                                                        marginBottom:
                                                                            bottom
                                                                                ? 0
                                                                                : 2,
                                                                    }}
                                                                >
                                                                    <Typography.Paragraph
                                                                        style={{
                                                                            marginBottom: 0,
                                                                            color: 'white',
                                                                        }}
                                                                    >
                                                                        {
                                                                            item.message
                                                                        }
                                                                    </Typography.Paragraph>
                                                                </div>
                                                            </Col>
                                                        </Row>
                                                    </Col>
                                                </Row>
                                            ) : (
                                                <Row justify={'start'}>
                                                    <Col span={24}>
                                                        <Row
                                                            wrap={false}
                                                            align={'bottom'}
                                                            gutter={[12, 12]}
                                                        >
                                                            <Col span={3}>
                                                                <Row
                                                                    justify={
                                                                        'center'
                                                                    }
                                                                    align={
                                                                        'bottom'
                                                                    }
                                                                >
                                                                    <Col>
                                                                        {bottom && (
                                                                            <Avatar
                                                                                src={
                                                                                    item.senderUrl
                                                                                }
                                                                                icon={
                                                                                    <UserOutlined />
                                                                                }
                                                                            />
                                                                        )}
                                                                        {!top &&
                                                                            !bottom &&
                                                                            !middle && (
                                                                                <Avatar
                                                                                    src={
                                                                                        item.senderUrl
                                                                                    }
                                                                                    icon={
                                                                                        <UserOutlined />
                                                                                    }
                                                                                />
                                                                            )}
                                                                    </Col>
                                                                </Row>
                                                            </Col>
                                                            <Col>
                                                                {(top ||
                                                                    chat.isGroupChat) && (
                                                                    <Typography.Paragraph
                                                                        type="secondary"
                                                                        style={{
                                                                            marginBottom: 0,
                                                                            paddingLeft: 12,
                                                                            fontSize:
                                                                                'smaller',
                                                                        }}
                                                                    >
                                                                        {
                                                                            item.senderName
                                                                        }
                                                                    </Typography.Paragraph>
                                                                )}
                                                                <Row
                                                                    align="middle"
                                                                    gutter={[
                                                                        6, 12,
                                                                    ]}
                                                                    wrap={false}
                                                                >
                                                                    <Col>
                                                                        <div
                                                                            style={{
                                                                                backgroundColor:
                                                                                    '#e4e6eb',
                                                                                padding:
                                                                                    '8px 12px',
                                                                                borderRadius:
                                                                                    top
                                                                                        ? '20px 20px 20px 5px'
                                                                                        : middle
                                                                                        ? '5px 20px 20px 5px'
                                                                                        : bottom
                                                                                        ? '5px 20px 20px 20px'
                                                                                        : '20px 20px 20px 5px',
                                                                                maxWidth: 190,
                                                                                marginBottom:
                                                                                    bottom
                                                                                        ? 0
                                                                                        : 2,
                                                                            }}
                                                                        >
                                                                            <Typography.Paragraph
                                                                                style={{
                                                                                    marginBottom: 0,
                                                                                }}
                                                                            >
                                                                                {
                                                                                    item.message
                                                                                }
                                                                            </Typography.Paragraph>
                                                                        </div>
                                                                    </Col>
                                                                    <Col>
                                                                        {bottom && (
                                                                            <Typography.Text>
                                                                                {moment
                                                                                    .unix(
                                                                                        item.creation
                                                                                    )
                                                                                    .fromNow(
                                                                                        true
                                                                                    )
                                                                                    .includes(
                                                                                        'd'
                                                                                    )
                                                                                    ? moment
                                                                                          .unix(
                                                                                              item.creation
                                                                                          )
                                                                                          .format(
                                                                                              'ddd • h:mmA'
                                                                                          )
                                                                                    : moment
                                                                                          .unix(
                                                                                              item.creation
                                                                                          )
                                                                                          .fromNow(
                                                                                              true
                                                                                          )}
                                                                            </Typography.Text>
                                                                        )}
                                                                        {!top &&
                                                                            !bottom &&
                                                                            !middle && (
                                                                                <Typography.Text
                                                                                    style={{
                                                                                        fontSize:
                                                                                            'smaller',
                                                                                    }}
                                                                                >
                                                                                    {moment
                                                                                        .unix(
                                                                                            item.creation
                                                                                        )
                                                                                        .fromNow(
                                                                                            true
                                                                                        )
                                                                                        .includes(
                                                                                            'd'
                                                                                        )
                                                                                        ? moment
                                                                                              .unix(
                                                                                                  item.creation
                                                                                              )
                                                                                              .format(
                                                                                                  'ddd • h:mmA'
                                                                                              )
                                                                                        : moment
                                                                                              .unix(
                                                                                                  item.creation
                                                                                              )
                                                                                              .fromNow(
                                                                                                  true
                                                                                              )}
                                                                                </Typography.Text>
                                                                            )}
                                                                    </Col>
                                                                </Row>
                                                            </Col>
                                                        </Row>
                                                    </Col>
                                                </Row>
                                            )}
                                        </div>
                                    )
                                }}
                            />
                        </div>
                    ) : (
                        <div
                            style={{
                                height: chatHeight - chatTitleHeight,
                                backgroundColor: 'white',
                                overflowY: 'auto',
                            }}
                        >
                            <div
                                style={{
                                    padding: 8,
                                    backgroundColor: '#efefef',
                                    height: chatInputHeight2,
                                }}
                            >
                                <Row>
                                    <Col span={20}>
                                        {createMessage ? (
                                            <Select
                                                loading={loading}
                                                value={selectedNames}
                                                onSelect={
                                                    handleSearchSelectMember
                                                }
                                                onDeselect={
                                                    handleDeselectSearchSelectMember
                                                }
                                                style={{
                                                    borderRadius: 20,
                                                    width: '100%',
                                                    border: 'none',
                                                }}
                                                dropdownStyle={{
                                                    borderRadius:
                                                        '0 0 20px 20px',
                                                    zIndex: 999,
                                                }}
                                                mode="multiple"
                                                filterOption={(
                                                    input: any,
                                                    option: any
                                                ) => {
                                                    const filterData =
                                                        option.custom
                                                    return (
                                                        filterData
                                                            .toLowerCase()
                                                            .indexOf(
                                                                input.toLowerCase()
                                                            ) >= 0 ||
                                                        filterData
                                                            .toLowerCase()
                                                            .indexOf(
                                                                input.toLowerCase()
                                                            ) >= 0
                                                    )
                                                }}
                                                maxLength={1}
                                                allowClear
                                                placeholder="Select people to message"
                                                options={currentTeamMembers
                                                    .filter(
                                                        (member) =>
                                                            member.id !== id
                                                    )
                                                    .map((member) => ({
                                                        value: member.id,
                                                        label: (
                                                            <Row
                                                                align="middle"
                                                                gutter={[
                                                                    12, 12,
                                                                ]}
                                                                wrap={false}
                                                            >
                                                                <Col>
                                                                    {/* @ts-ignore */}
                                                                    {member.idUrl ? (
                                                                        <Avatar
                                                                            src={
                                                                                // @ts-ignore
                                                                                member.idUrl
                                                                            }
                                                                            size="small"
                                                                        />
                                                                    ) : (
                                                                        <Avatar
                                                                            size="small"
                                                                            icon={
                                                                                <UserOutlined />
                                                                            }
                                                                        />
                                                                    )}
                                                                </Col>
                                                                <Col>
                                                                    {
                                                                        member.displayName
                                                                    }
                                                                </Col>
                                                            </Row>
                                                        ),
                                                        custom: member.displayName,
                                                    }))}
                                                showSearch
                                            />
                                        ) : (
                                            <Input
                                                value={search}
                                                onChange={(e) =>
                                                    setSearch(
                                                        e.target.value || ''
                                                    )
                                                }
                                                placeholder="Search message"
                                                style={{
                                                    borderRadius: 20,
                                                    width: '100%',
                                                    border: 'none',
                                                }}
                                                allowClear
                                            />
                                        )}
                                    </Col>
                                    <Col span={4}>
                                        <Row justify={'center'}>
                                            <Col>
                                                {createMessage ? (
                                                    <Button
                                                        style={{ padding: 0 }}
                                                        shape="circle"
                                                        danger
                                                        type="text"
                                                        onClick={() => {
                                                            setCreateMessage(
                                                                false
                                                            )
                                                            setSelectedNames([])
                                                        }}
                                                    >
                                                        <GiCancel size="large" />
                                                    </Button>
                                                ) : (
                                                    <Button
                                                        style={{ padding: 0 }}
                                                        shape="circle"
                                                        onClick={() =>
                                                            setCreateMessage(
                                                                true
                                                            )
                                                        }
                                                    >
                                                        <BiEdit
                                                            style={{
                                                                marginTop: 5,
                                                                marginLeft: 2,
                                                            }}
                                                        />
                                                    </Button>
                                                )}
                                            </Col>
                                        </Row>
                                    </Col>
                                </Row>
                            </div>
                            <div>
                                {!chat.open && !createMessage && (
                                    <List<Chat>
                                        dataSource={filteredChats}
                                        renderItem={(item) => {
                                            const urls: Chat['receipientUrls'] =
                                                []
                                            item.receipientUrls.forEach(
                                                (receipt) => {
                                                    if (
                                                        urls.length < 2 &&
                                                        receipt.id !== id
                                                    ) {
                                                        urls.push(receipt)
                                                    }
                                                }
                                            )
                                            let title =
                                                item.senderId === id
                                                    ? item.title
                                                    : item.senderName
                                            if (item.isGroupChat) {
                                                // eslint-disable-next-line no-console
                                                title = item.title
                                            }
                                            return (
                                                <List.Item
                                                    className="chat-item"
                                                    onClick={() =>
                                                        handleOpenChat(item)
                                                    }
                                                >
                                                    <Row
                                                        style={{
                                                            width: '100%',
                                                        }}
                                                    >
                                                        <Col
                                                            span={5}
                                                            style={{
                                                                display: 'flex',
                                                                justifyContent:
                                                                    'end',
                                                                paddingRight: 6,
                                                            }}
                                                        >
                                                            {item.isGroupChat ? (
                                                                <div
                                                                    style={{
                                                                        width: '100%',
                                                                        height: '100%',
                                                                        position:
                                                                            'relative',
                                                                    }}
                                                                >
                                                                    {/* <Avatar key={receipient.id} src={receipient.url} size={27} icon={<UserOutlined />} /> */}
                                                                    <div
                                                                        style={{
                                                                            position:
                                                                                'absolute',
                                                                            right: 0,
                                                                            top: 0,
                                                                        }}
                                                                    >
                                                                        <Avatar
                                                                            src={
                                                                                item
                                                                                    .receipientUrls[0]
                                                                                    .url
                                                                            }
                                                                            size={
                                                                                38
                                                                            }
                                                                            icon={
                                                                                <UserOutlined />
                                                                            }
                                                                        />
                                                                    </div>
                                                                    <div
                                                                        style={{
                                                                            position:
                                                                                'absolute',
                                                                            left: 0,
                                                                            bottom: 0,
                                                                            borderRadius:
                                                                                '50%',
                                                                            backgroundColor:
                                                                                'white',
                                                                            padding: 2,
                                                                        }}
                                                                    >
                                                                        <Avatar
                                                                            src={
                                                                                item
                                                                                    .receipientUrls[1]
                                                                                    .url
                                                                            }
                                                                            size={
                                                                                38
                                                                            }
                                                                            icon={
                                                                                <UserOutlined />
                                                                            }
                                                                        />
                                                                    </div>
                                                                    {/* <Avatar src={item.receipientUrls[1].url} size={27} icon={<UserOutlined />} /> */}
                                                                </div>
                                                            ) : (
                                                                <div>
                                                                    {item.senderId !==
                                                                        id &&
                                                                    item.senderUrl ? (
                                                                        <Avatar
                                                                            src={
                                                                                item.senderUrl
                                                                            }
                                                                            icon={
                                                                                <UserOutlined />
                                                                            }
                                                                            size={
                                                                                50
                                                                            }
                                                                        />
                                                                    ) : item.senderId ===
                                                                      id ? (
                                                                        <Avatar
                                                                            src={
                                                                                item
                                                                                    .receipientUrls[0]
                                                                                    .url
                                                                            }
                                                                            icon={
                                                                                <UserOutlined />
                                                                            }
                                                                            size={
                                                                                50
                                                                            }
                                                                        />
                                                                    ) : null}
                                                                </div>
                                                            )}
                                                        </Col>
                                                        <Col span={19}>
                                                            <List.Item.Meta
                                                                style={{
                                                                    marginBottom: 0,
                                                                }}
                                                                title={
                                                                    <Typography.Paragraph
                                                                        className="chat-item-text"
                                                                        ellipsis={{
                                                                            rows: 1,
                                                                        }}
                                                                        style={{
                                                                            marginBottom: 0,
                                                                        }}
                                                                    >
                                                                        {title}
                                                                    </Typography.Paragraph>
                                                                }
                                                                description={
                                                                    <Typography.Paragraph>
                                                                        <Row
                                                                            gutter={[
                                                                                4,
                                                                                0,
                                                                            ]}
                                                                            wrap={
                                                                                false
                                                                            }
                                                                        >
                                                                            <Col>
                                                                                {item.latestSenderId ===
                                                                                id ? (
                                                                                    <Typography.Paragraph
                                                                                        className="chat-item-text"
                                                                                        ellipsis={{
                                                                                            rows: 1,
                                                                                        }}
                                                                                        style={{
                                                                                            fontWeight:
                                                                                                'normal',
                                                                                            fontSize: 13,
                                                                                            marginBottom: 0,
                                                                                            maxWidth: 150,
                                                                                        }}
                                                                                    >
                                                                                        You:{' '}
                                                                                        {
                                                                                            item.latestMessage
                                                                                        }
                                                                                    </Typography.Paragraph>
                                                                                ) : (
                                                                                    <Typography.Paragraph
                                                                                        className="chat-item-text"
                                                                                        ellipsis={{
                                                                                            rows: 1,
                                                                                        }}
                                                                                        style={{
                                                                                            fontWeight: 600,
                                                                                            fontSize: 13,
                                                                                            marginBottom: 0,
                                                                                            maxWidth: 150,
                                                                                        }}
                                                                                    >
                                                                                        {
                                                                                            item.latestMessage
                                                                                        }
                                                                                    </Typography.Paragraph>
                                                                                )}
                                                                            </Col>
                                                                            <Col>
                                                                                <span className="chat-item-text">
                                                                                    •
                                                                                </span>
                                                                            </Col>
                                                                            <Col>
                                                                                <Typography.Text
                                                                                    className="chat-item-text"
                                                                                    style={{
                                                                                        color: '#65676b',
                                                                                    }}
                                                                                >
                                                                                    {moment
                                                                                        .unix(
                                                                                            item.modified
                                                                                        )
                                                                                        .fromNow()
                                                                                        .replace(
                                                                                            'minutes',
                                                                                            'm'
                                                                                        )}
                                                                                </Typography.Text>
                                                                            </Col>
                                                                        </Row>
                                                                    </Typography.Paragraph>
                                                                }
                                                            />
                                                        </Col>
                                                    </Row>
                                                </List.Item>
                                            )
                                        }}
                                    />
                                )}
                            </div>
                        </div>
                    )}

                    {selectedNames.length || createMessage || chat.open ? (
                        <div
                            style={{
                                position: 'absolute',
                                bottom: 0,
                                left: 0,
                                right: 0,
                                padding: 10,
                                height: chatInputHeight,
                            }}
                        >
                            <Input
                                value={message}
                                onChange={(e) =>
                                    setMessage(e.target.value || '')
                                }
                                placeholder="Type message"
                                width="100%"
                                onKeyUp={(event) => {
                                    if (
                                        event.key === 'Enter' &&
                                        message !== ''
                                    ) {
                                        if (loading) return
                                        handleSubmitSend()
                                    }
                                }}
                                style={{ borderRadius: 20 }}
                                suffix={
                                    <Button
                                        disabled={message === ''}
                                        loading={loading}
                                        onClick={handleSubmitSend}
                                        type="link"
                                        size="small"
                                        style={{ padding: 0 }}
                                    >
                                        <SendOutlined
                                            style={{ color: styles.primary }}
                                        />
                                    </Button>
                                }
                            />
                        </div>
                    ) : null}
                </div>
            ) : (
                <Button
                    onClick={handleOpen}
                    shape={'circle'}
                    size="large"
                    style={{
                        width: 60,
                        height: 60,
                        backgroundColor: styles.primary,
                    }}
                    type="primary"
                >
                    <CommentOutlined
                        style={{
                            fontSize: 28,
                        }}
                    />
                </Button>
            )}
        </div>
    )
}

export default ChatButton
