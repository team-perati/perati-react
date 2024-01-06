import {
    ModalForm,
    ProForm,
    ProFormCheckbox,
    ProFormDigit,
    ProFormSelect,
    ProFormText,
} from '@ant-design/pro-components'
import {
    Avatar,
    Button,
    Card,
    Col,
    Divider,
    Form,
    Image,
    Input,
    InputNumber,
    Row,
    Space,
    Table,
    Tag,
    Tooltip,
    Typography,
    message,
} from 'antd'
import moment from 'moment'
import React, { useEffect, useState } from 'react'
import { shallowEqual } from 'react-redux'
import { useAppDispatch, useAppSelector } from '../../store'
// import { TbPhotoCheck } from "react-icons/tb";
import {
    PlusOutlined,
    DeleteOutlined,
    EditOutlined,
    CopyFilled,
    InboxOutlined,
    CloseOutlined,
} from '@ant-design/icons'
import {
    addDoc,
    arrayRemove,
    arrayUnion,
    collection,
    doc,
    updateDoc,
} from 'firebase/firestore'
import { db, storage } from '../../boot'
import {
    STORE_PRODUCT_REPOSITORY,
    TEAM_REPOSITORY,
} from '../../../data/repositories/constants'
import { updateSystemConfig } from '../../redux/system.slice'
import { StoreProduct } from '../../../domain/entities/Store'
import { useLocation } from 'react-router-dom'
import { UploadFile } from '../../redux/team/team.action'
import {
    deleteObject,
    getDownloadURL,
    ref,
    uploadBytesResumable,
} from 'firebase/storage'
import { randomId } from '../utils'
import Dragger from 'antd/lib/upload/Dragger'
import { HiDocumentCheck } from 'react-icons/hi2'

import ReactQuill from 'react-quill'
import 'react-quill/dist/quill.snow.css'
function StoreProducts() {
    const { styles, categories, email, activeTeam, storeProducts } =
        useAppSelector(
            (state) => ({
                categories:
                    state.team.selectedTeamData.productCollectionCategories ||
                    [],
                email: state.auth.user.email,
                styles: state.styles,
                activeTeam: state.team.selectedTeamData.partnerCode,
                storeProducts: state.team.storeProducts,
                // categories: state.team.selectedTeamData?.collectionCategories || [],
            }),
            shallowEqual
        )
    const handleOpenNewProduct = () => {
        setNewProduct(true)
        setToEdit(null)
    }
    const [newFilesData, setNewFilesData] = useState([])
    const [fileStatus, setFileStatus] = useState({})
    const [fileUrls, setFileUrls] = useState<any>([])
    const [newProduct, setNewProduct] = useState(false)
    const [form] = ProForm.useForm()
    const [labelKey, setLabelKey] = useState<any>([])
    const [collectionCategories, setCollectionCategories] = useState(categories)
    const [loading, setLoading] = useState(false)
    const dispatch = useAppDispatch()

    const location = useLocation()

    const [name, setName] = useState('')
    // const [description, setDescription] = useState('')
    const [toEdit, setToEdit] = useState<StoreProduct | null>(null)

    const [selectedCategory, setSelectedCategory] = useState('')

    const handleCancelNewProduct = () => {
        form.resetFields()
        setNewProduct(false)
    }
    // const [toEdit, setToEdit] = useState(null)

    const handleSubmit = async (data: any) => {
        if (toEdit) {
            handleSubmitUpdate(data)
            return
        }
        // eslint-disable-next-line no-console
        console.log(data)

        const payload: Omit<StoreProduct, 'id'> = {
            ...data,
            isRemoved: false,
            partnerCode: activeTeam,
            creation: moment().unix(),
            modified: moment().unix(),
            modifiedBy: email,
            images: [],
            isPublished: data.isPublished || false,
        }
        // eslint-disable-next-line no-console
        console.log(payload)

        const paymentRef = collection(db, STORE_PRODUCT_REPOSITORY)
        const resp = await addDoc(paymentRef, payload)
        if (resp) {
            message.success(`Success`)
        }
    }

    useEffect(() => {
        const mapped = collectionCategories.map((expenseCategory: string) => ({
            label: expenseCategory,
            key: expenseCategory,
        }))
        setLabelKey(mapped)
    }, [collectionCategories])

    useEffect(() => {
        setCollectionCategories(categories)
    }, [categories])
    const handleAddCategory = (data: any) => {
        setName(data.target.value)
    }
    const handleAddItem = async (e: {
        preventDefault: () => void
        stopPropagation: () => void
    }) => {
        e.preventDefault()
        e.stopPropagation()
        if (!name) return
        if (collectionCategories.includes(name)) {
            message.error(`${name} already exists in expense categories.`)
            return
        }

        await updateDoc(doc(db, TEAM_REPOSITORY, activeTeam), {
            productCollectionCategories: arrayUnion(name.toLowerCase()),
        })
        const expenseCategoriesCopy = [
            ...collectionCategories,
            name.toLowerCase(),
        ]
        dispatch(
            updateSystemConfig({
                productCollectionCategories: expenseCategoriesCopy,
            })
        )
        message.success(`Successfully added ${name}.`)

        setCollectionCategories(expenseCategoriesCopy)
        setName('')
    }

    const handleDeleteCategory = async (e: any, key: string) => {
        e.preventDefault()
        e.stopPropagation()
        const newExpenseCategories = [...collectionCategories]
        const keyIdx = newExpenseCategories.indexOf(key)
        if (keyIdx >= 0) {
            newExpenseCategories.splice(keyIdx, 1)
            dispatch(
                updateSystemConfig({
                    productCollectionCategories: newExpenseCategories,
                })
            )
            await updateDoc(doc(db, TEAM_REPOSITORY, activeTeam), {
                productCollectionCategories: arrayRemove(key),
            })
            message.success('Successfully delete category.')
            setCollectionCategories(newExpenseCategories)
        }
    }

    const handleUpdateCategory = (data: StoreProduct) => {
        // eslint-disable-next-line no-console
        console.log(data)
        setToEdit(data)
        setNewProduct(true)

        form.setFieldsValue({
            ...data,
        })
        setSelectedCategory(data.collection)
    }
    const handleGenerateLink = (data: StoreProduct) => {
        // Create a temporary textarea element
        const textarea = document.createElement('textarea')
        if (!data.id) return
        // eslint-disable-next-line no-console
        console.log(location, window.location.host)
        const encoded = encodeURIComponent(data.title)
        // Set the text content to be copied
        textarea.value = `https://store.perati.co/${data.partnerCode}/store/${data.id}?t=${encoded}`
        // Set the textarea to be non-editable to avoid focus and move it off the screen
        textarea.setAttribute('readonly', '')
        textarea.style.position = 'absolute'
        textarea.style.left = '-9999px'

        // Append the textarea to the DOM
        document.body.appendChild(textarea)

        // Select and copy the text inside the textarea
        textarea.select()
        document.execCommand('copy')

        // Remove the textarea from the DOM
        document.body.removeChild(textarea)
        message.success('Copied to clipboard')
    }
    const handleSubmitUpdate = async (data: StoreProduct) => {
        if (!toEdit) return
        setLoading(true)
        // const member = members.find((member) => member.id === data.memberId)
        // if (!member) return
        const payload: Omit<StoreProduct, 'id'> = {
            ...data,
        }
        // eslint-disable-next-line no-console
        console.log(payload)
        const paymentRef = doc(
            db,
            STORE_PRODUCT_REPOSITORY,
            toEdit.id as string
        )
        await updateDoc(paymentRef, payload)
        message.success(`Successfully updated`)
        // await dispatch(addShare(payload))
        setLoading(false)
        handleCancelNewProduct()
        // dispatch(getMembers())
    }

    const uploadFilesHandler = async (info: any) => {
        if (!toEdit) return
        setLoading(true)
        setNewFilesData(info.fileList)
        const file = info.file
        const logoRef = ref(
            storage,
            `/${activeTeam}/files/${randomId(3).toLowerCase()}-${file.name}`
        )
        const uploadTask = uploadBytesResumable(logoRef, file.originFileObj)
        return uploadTask.on(
            'state_changed',
            (snapshot) => {
                // Observe state change events such as progress, pause, and resume
                // Get task progress, including the number of bytes uploaded and the total number of bytes to be uploaded
                switch (snapshot.state) {
                    case 'paused':
                        // eslint-disable-next-line no-console
                        console.log('Upload is paused')
                        break
                    case 'running':
                        // eslint-disable-next-line no-console
                        console.log('Upload is running')
                        setFileStatus({
                            ...fileStatus,
                            [file.uid]:
                                snapshot.bytesTransferred / snapshot.totalBytes,
                        })
                        break
                    case 'success':
                        // eslint-disable-next-line no-console
                        message.success('Successfully uploaded')
                        break
                }
            },
            (error) => {
                setLoading(false)
                // Handle unsuccessful uploads
                message.error(error.message)
            },
            () => {
                // Handle successful uploads on complete
                // For instance, get the download URL: https://firebasestorage.googleapis.com/...
                getDownloadURL(uploadTask.snapshot.ref).then(
                    async (downloadURL) => {
                        const payload = {
                            fileUrl: downloadURL,
                            folderId: '',
                            partnerCode: activeTeam,
                            creation: moment().unix(),
                            modified: moment().unix(),
                            isRemoved: false,
                            modifiedBy: email,
                            name: uploadTask.snapshot.metadata.name,
                            size: uploadTask.snapshot.metadata.size,
                            fileName: uploadTask.snapshot.metadata.name,
                            type: file.type,
                            employeeId: '',
                            ref:
                                uploadTask.snapshot.metadata.ref?.fullPath ||
                                (await uploadTask).ref.fullPath,
                            status: 'done',
                            isEmployeeRecords: false,
                        }
                        const productRef = doc(
                            db,
                            STORE_PRODUCT_REPOSITORY,
                            toEdit.id as string
                        )
                        await updateDoc(productRef, {
                            images: arrayUnion(downloadURL),
                        })
                        setToEdit({
                            ...toEdit,
                            images: [...toEdit.images, downloadURL],
                        })
                        setLoading(false)
                        setFileUrls([...fileUrls, payload])
                        await UploadFile(payload)
                        message.success('Successfully uploaded')
                        // eslint-disable-next-line no-console
                        console.log(uploadTask.snapshot.metadata.size)
                        // if (fieldName === 'backgroundUrl') {
                        //     setBackgroundUrl(downloadURL)
                        // } else {
                        //     setFileUrl(downloadURL)
                        // }
                    }
                )
            }
        )
    }

    const uploadProductAvatarHandler = async (info: any, idx: number) => {
        if (!toEdit) return
        setLoading(true)
        const file = info.file
        const logoRef = ref(
            storage,
            `/${activeTeam}/files/${randomId(3).toLowerCase()}-${file.name}`
        )
        const uploadTask = uploadBytesResumable(logoRef, file.originFileObj)
        return uploadTask.on(
            'state_changed',
            (snapshot) => {
                // Observe state change events such as progress, pause, and resume
                // Get task progress, including the number of bytes uploaded and the total number of bytes to be uploaded
                switch (snapshot.state) {
                    case 'paused':
                        // eslint-disable-next-line no-console
                        console.log('Upload is paused')
                        break
                    case 'running':
                        // eslint-disable-next-line no-console
                        console.log('Upload is running')
                        setFileStatus({
                            ...fileStatus,
                            [file.uid]:
                                snapshot.bytesTransferred / snapshot.totalBytes,
                        })
                        break
                    case 'success':
                        // eslint-disable-next-line no-console
                        message.success('Successfully uploaded')
                        break
                }
            },
            (error) => {
                setLoading(false)
                // Handle unsuccessful uploads
                message.error(error.message)
            },
            () => {
                // Handle successful uploads on complete
                // For instance, get the download URL: https://firebasestorage.googleapis.com/...
                getDownloadURL(uploadTask.snapshot.ref).then(
                    async (downloadURL) => {
                        const payload = {
                            fileUrl: downloadURL,
                            folderId: '',
                            partnerCode: activeTeam,
                            creation: moment().unix(),
                            modified: moment().unix(),
                            isRemoved: false,
                            modifiedBy: email,
                            name: uploadTask.snapshot.metadata.name,
                            size: uploadTask.snapshot.metadata.size,
                            fileName: uploadTask.snapshot.metadata.name,
                            type: file.type,
                            employeeId: '',
                            ref:
                                uploadTask.snapshot.metadata.ref?.fullPath ||
                                (await uploadTask).ref.fullPath,
                            status: 'done',
                            isEmployeeRecords: false,
                            productIndex: idx,
                        }
                        const productRef = doc(
                            db,
                            STORE_PRODUCT_REPOSITORY,
                            toEdit.id as string
                        )

                        await updateDoc(productRef, {
                            [`productImages.${idx}`]: downloadURL,
                        })
                        setToEdit({
                            ...toEdit,
                            productImages: {
                                ...toEdit.productImages,
                                [`${idx}`]: downloadURL,
                            },
                        })
                        setLoading(false)
                        await UploadFile(payload)
                        message.success('Successfully uploaded')
                        // eslint-disable-next-line no-console
                        console.log(uploadTask.snapshot.metadata.size)
                        // if (fieldName === 'backgroundUrl') {
                        //     setBackgroundUrl(downloadURL)
                        // } else {
                        //     setFileUrl(downloadURL)
                        // }
                    }
                )
            }
        )
    }

    const handleRemove = async (data: any) => {
        if (!toEdit) return
        setLoading(true)
        const desertRef = ref(storage, data)
        try {
            await deleteObject(desertRef)
        } catch (err) {
            // eslint-disable-next-line no-console
            console.log(err)
        }

        try {
            const productRef = doc(
                db,
                STORE_PRODUCT_REPOSITORY,
                toEdit.id as string
            )
            await updateDoc(productRef, {
                images: arrayRemove(data),
            })
        } catch (err) {
            // eslint-disable-next-line no-console
            console.log(err)
        }
        const imgs = [...toEdit.images]
        const idx = imgs.findIndex((da) => da === data)
        imgs.splice(idx, 1)
        setToEdit({
            ...toEdit,
            images: imgs,
        })
        message.success('Successfully deleted')
        setLoading(false)
    }

    const setAsCover = async (url: string) => {
        if (!toEdit) return

        setLoading(true)
        try {
            const productRef = doc(
                db,
                STORE_PRODUCT_REPOSITORY,
                toEdit.id as string
            )
            await updateDoc(productRef, {
                coverImage: url,
            })
            message.success('Successfully set as cover.')
        } catch (err) {
            message.error('Something went wrong. Refresh and try again.')
        }
        setLoading(false)
    }

    // eslint-disable-next-line no-console
    console.log(toEdit)

    return (
        <div>
            <ModalForm<StoreProduct>
                title={
                    toEdit ? `Update Product: ${toEdit.title}` : 'New Product'
                }
                form={form}
                onFinishFailed={(err) => {
                    if (err.errorFields.length) {
                        const firstError = err.errorFields[0]
                        message.destroy()
                        message.error(firstError.errors)
                        form.scrollToField(firstError.name, {
                            behavior: 'smooth',
                            block: 'center',
                        })
                    }
                }}
                open={newProduct}
                autoFocusFirstInput
                modalProps={{
                    onCancel: handleCancelNewProduct,
                    okText: toEdit ? 'Update' : 'Submit',
                    centered: true,
                    closable: false,
                    confirmLoading: loading,
                }}
                submitTimeout={2000}
                onFinish={handleSubmit}
                width={540}
                initialValues={{
                    creation: moment(),
                }}
                submitter={{
                    submitButtonProps: {
                        style: {
                            backgroundColor: styles.primary,
                            color: 'white',
                        },
                        loading,
                    },
                }}
                // @ts-ignore
            >
                <ProFormText
                    label="Title"
                    name="title"
                    rules={[
                        {
                            required: true,
                        },
                    ]}
                />
                {/* <Row wrap={false} gutter={[12, 12]}>
                    <Col span={12}>
                        <ProFormDigit
                            label="Price per quantity"
                            name="price"
                            rules={[
                                {
                                    required: true,
                                },
                            ]}
                        />
                    </Col>
                    <Col span={12}>
                        <ProFormDigit
                            label="Quantity"
                            name="quantity"
                            rules={[
                                {
                                    required: true,
                                },
                            ]}
                        />
                    </Col>
                </Row> */}

                <Row wrap={false} gutter={[12, 12]}>
                    <Col span={24}>
                        <ProFormSelect
                            placeholder={'Select collection'}
                            label={'Collection'}
                            rules={[
                                {
                                    required: true,
                                    message: 'This field is required',
                                },
                            ]}
                            name={'collection'}
                            options={labelKey}
                            fieldProps={{
                                showSearch: true,
                                value: selectedCategory,
                                // open: categoryOpen,
                                // onDropdownVisibleChange: (val) =>
                                //     setCategoryOpen(val),
                                dropdownRender: (menu: any) => (
                                    <div style={{ width: '100%' }}>
                                        {menu}
                                        <Divider
                                            style={{
                                                margin: '8px 0',
                                            }}
                                        />
                                        <Space
                                            align="center"
                                            style={{
                                                padding: '0 8px 4px',
                                                width: '100%',
                                            }}
                                        >
                                            <Input
                                                placeholder="Enter here"
                                                value={name}
                                                onChange={handleAddCategory}
                                                autoFocus
                                            />
                                            <Typography.Link
                                                onClick={handleAddItem}
                                                style={{
                                                    whiteSpace: 'nowrap',
                                                }}
                                            >
                                                <PlusOutlined /> Add Collection
                                            </Typography.Link>
                                        </Space>
                                    </div>
                                ),
                                optionItemRender: (item: any) => {
                                    return (
                                        <>
                                            <Row
                                                wrap={false}
                                                justify={'space-between'}
                                            >
                                                <Col
                                                    span={22}
                                                    onClick={() =>
                                                        setSelectedCategory(
                                                            item.key
                                                        )
                                                    }
                                                >
                                                    {item.label}
                                                </Col>
                                                <Col span={2}>
                                                    <DeleteOutlined
                                                        onClick={(e) =>
                                                            handleDeleteCategory(
                                                                e,
                                                                item.key
                                                            )
                                                        }
                                                        style={{
                                                            color: 'red',
                                                        }}
                                                    />
                                                </Col>
                                            </Row>
                                        </>
                                    )
                                },
                            }}
                        />
                    </Col>
                </Row>
                <ProForm.Item
                    name="description"
                    label="Description"
                    rules={[
                        {
                            required: true,
                            message: 'This field is required',
                        },
                    ]}
                >
                    <ReactQuill theme="snow" />
                </ProForm.Item>

                <ProForm.Item
                    label={
                        <Typography.Paragraph style={{ fontWeight: 'bold' }}>
                            Variations
                        </Typography.Paragraph>
                    }
                >
                    <Form.List name="products">
                        {(fields, { add, remove }) => (
                            <div
                                style={{
                                    display: 'flex',
                                    rowGap: 16,
                                    flexDirection: 'column',
                                }}
                            >
                                <Row gutter={[6, 6]}>
                                    {fields.map((field, idx) => (
                                        <Col span={24} key={field.key}>
                                            <Card
                                                size="small"
                                                title={`Item ${field.name + 1}`}
                                                key={field.key}
                                                extra={
                                                    <CloseOutlined
                                                        onClick={() => {
                                                            remove(field.name)
                                                        }}
                                                    />
                                                }
                                            >
                                                <Row gutter={[12, 12]}>
                                                    <Col span={12}>
                                                        <Dragger
                                                            multiple={false}
                                                            showUploadList={
                                                                false
                                                            }
                                                            customRequest={() =>
                                                                null
                                                            }
                                                            fileList={
                                                                newFilesData
                                                            }
                                                            beforeUpload={() =>
                                                                true
                                                            }
                                                            onChange={(info) =>
                                                                uploadProductAvatarHandler(
                                                                    info,
                                                                    idx
                                                                )
                                                            }
                                                            accept="image/png, image/jpeg, image/jpg"
                                                        >
                                                            {toEdit?.productImages &&
                                                            toEdit
                                                                ?.productImages[
                                                                idx
                                                            ] ? (
                                                                <img
                                                                    src={
                                                                        toEdit
                                                                            ?.productImages[
                                                                            idx
                                                                        ]
                                                                    }
                                                                    width={
                                                                        'auto'
                                                                    }
                                                                    style={{
                                                                        height: 150,
                                                                        maxHeight: 150,
                                                                    }}
                                                                />
                                                            ) : (
                                                                <>
                                                                    <p className="ant-upload-drag-icon">
                                                                        <Avatar />
                                                                    </p>
                                                                    <p className="ant-upload-text">
                                                                        Click or
                                                                        drag
                                                                        file to
                                                                        this
                                                                        area to
                                                                        upload
                                                                    </p>
                                                                </>
                                                            )}
                                                        </Dragger>
                                                    </Col>
                                                    <Col span={12}>
                                                        <Row>
                                                            <Col span={24}>
                                                                <Form.Item
                                                                    label="Title"
                                                                    name={[
                                                                        field.name,
                                                                        'productName',
                                                                    ]}
                                                                    rules={[
                                                                        {
                                                                            required:
                                                                                true,
                                                                        },
                                                                    ]}
                                                                >
                                                                    <Input />
                                                                </Form.Item>
                                                            </Col>
                                                        </Row>
                                                        <Row gutter={[12, 12]}>
                                                            <Col span={12}>
                                                                <Form.Item
                                                                    label="Available"
                                                                    name={[
                                                                        field.name,
                                                                        'productQuantity',
                                                                    ]}
                                                                    rules={[
                                                                        {
                                                                            required:
                                                                                true,
                                                                        },
                                                                    ]}
                                                                >
                                                                    <InputNumber />
                                                                </Form.Item>
                                                            </Col>
                                                            <Col span={12}>
                                                                <Form.Item
                                                                    label="Price"
                                                                    name={[
                                                                        field.name,
                                                                        'productPrice',
                                                                    ]}
                                                                    rules={[
                                                                        {
                                                                            required:
                                                                                true,
                                                                        },
                                                                    ]}
                                                                >
                                                                    <InputNumber />
                                                                </Form.Item>
                                                            </Col>
                                                        </Row>
                                                    </Col>
                                                </Row>

                                                {/* Nest Form.List */}
                                            </Card>
                                        </Col>
                                    ))}
                                </Row>
                                <Button
                                    type="dashed"
                                    onClick={() => add()}
                                    block
                                >
                                    + Add Item
                                </Button>
                            </div>
                        )}
                    </Form.List>
                </ProForm.Item>
                {/* <ProFormTextArea
                    name="description"
                    label="Description"
                    rules={[
                        {
                            required: true,
                            message: 'This field is required',
                        },
                    ]}
                /> */}
                <ProForm.Item
                    label={
                        <Typography.Paragraph style={{ fontWeight: 'bold' }}>
                            Seller Information
                        </Typography.Paragraph>
                    }
                >
                    <Row gutter={[12, 12]}>
                        <Col span={12}>
                            <ProFormText
                                label="Name"
                                name="sellerName"
                                rules={[
                                    {
                                        required: true,
                                    },
                                ]}
                            />
                        </Col>
                        <Col span={12}>
                            <ProFormText
                                label="Address"
                                name="sellerAddress"
                                rules={[
                                    {
                                        required: true,
                                    },
                                ]}
                            />
                        </Col>
                    </Row>
                    <Row gutter={[12, 12]}>
                        <Col span={12}>
                            <ProFormText
                                label="Products Sold"
                                name="sellerProductsSold"
                                rules={[
                                    {
                                        required: true,
                                    },
                                ]}
                            />
                        </Col>
                        <Col span={12}>
                            <ProFormDigit
                                label="Ratings"
                                name="sellerRatings"
                                rules={[
                                    {
                                        required: true,
                                    },
                                ]}
                            />
                        </Col>
                    </Row>
                    <Row gutter={[12, 12]}>
                        <Col span={12}>
                            <ProFormDigit
                                label="Reviews"
                                name="sellerReviews"
                                rules={[
                                    {
                                        required: true,
                                    },
                                ]}
                            />
                        </Col>
                    </Row>
                </ProForm.Item>
                {toEdit && (
                    <div>
                        <Typography.Paragraph style={{ fontWeight: 'bold' }}>
                            Images
                        </Typography.Paragraph>

                        <Dragger
                            multiple={false}
                            showUploadList={false}
                            customRequest={() => null}
                            fileList={newFilesData}
                            beforeUpload={() => true}
                            onChange={uploadFilesHandler}
                            accept="image/png, image/jpeg, image/jpg"
                        >
                            <p className="ant-upload-drag-icon">
                                <InboxOutlined />
                            </p>
                            <p className="ant-upload-text">
                                Click or drag file to this area to upload
                            </p>
                            {/* <p className="ant-upload-hint">
                    Maximum of 50MB files are only accepted
                </p> */}
                        </Dragger>
                        <Row>
                            {toEdit.images.map((imgUrl) => (
                                <Col span={8} key={imgUrl}>
                                    <Card
                                        loading={loading}
                                        actions={[
                                            <Tooltip
                                                key="cover"
                                                title="Set as main Cover/Avatar"
                                            >
                                                <HiDocumentCheck
                                                    style={{ color: 'green' }}
                                                    onClick={() =>
                                                        setAsCover(imgUrl)
                                                    }
                                                />
                                            </Tooltip>,
                                            <DeleteOutlined
                                                key="delete"
                                                style={{ color: 'red' }}
                                                onClick={() =>
                                                    handleRemove(imgUrl)
                                                }
                                            />,
                                        ]}
                                        bodyStyle={{
                                            height: 148,
                                        }}
                                    >
                                        <Image
                                            src={imgUrl}
                                            width={'100%'}
                                            wrapperStyle={{
                                                maxHeight: 100,
                                                overflow: 'hidden',
                                            }}
                                        />
                                    </Card>
                                </Col>
                            ))}
                        </Row>
                    </div>
                )}
                <br />
                <ProFormCheckbox name="isPublished">
                    <Typography.Text>Publish this Product</Typography.Text>
                </ProFormCheckbox>
            </ModalForm>
            <Card
                title={'PRODUCTS'}
                extra={
                    <Row gutter={[12, 12]} wrap={false}>
                        {/* <Col>
                            <Button key="Import">Import Products</Button>
                        </Col>
                        <Col>
                            <Button key="Export">Export Products</Button>
                        </Col> */}
                        <Col>
                            <Button
                                icon={<PlusOutlined />}
                                key="Product"
                                onClick={handleOpenNewProduct}
                            >
                                New Product
                            </Button>
                        </Col>
                    </Row>
                }
            >
                <Table
                    dataSource={storeProducts}
                    columns={[
                        {
                            title: 'Title',
                            dataIndex: 'title',
                        },
                        {
                            title: 'Collection',
                            dataIndex: 'collection',
                        },
                        {
                            title: 'Status',
                            dataIndex: 'isPublished',
                            render(value, record, index) {
                                const msg = value ? 'Published' : 'Not Active'
                                return (
                                    <Tag color={value ? 'success' : ''}>
                                        {msg}
                                    </Tag>
                                )
                            },
                        },
                        {
                            title: 'Actions',

                            render: (text, row) => {
                                return (
                                    <Row gutter={[12, 12]}>
                                        <Col>
                                            <Tooltip title={'Update'}>
                                                <Button
                                                    type={'link'}
                                                    onClick={() =>
                                                        handleUpdateCategory(
                                                            row
                                                        )
                                                    }
                                                    style={{ padding: 0 }}
                                                >
                                                    <EditOutlined
                                                        style={{ fontSize: 20 }}
                                                    />
                                                </Button>
                                            </Tooltip>
                                        </Col>
                                        <Col>
                                            <Tooltip title={'Copy Link'}>
                                                <Button
                                                    type={'link'}
                                                    onClick={() =>
                                                        handleGenerateLink(row)
                                                    }
                                                    style={{ padding: 0 }}
                                                >
                                                    <CopyFilled
                                                        style={{ fontSize: 20 }}
                                                    />
                                                </Button>
                                            </Tooltip>
                                        </Col>
                                    </Row>
                                )
                            },
                        },
                    ]}
                />
            </Card>
        </div>
    )
}

export default StoreProducts
