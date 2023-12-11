// import { useIsMobile } from "@/app/utils/customHooks"
// import { RootState } from "@/data/utils/rootState"
import {
    LeftOutlined,
    FolderOpenOutlined,
    FolderOutlined,
} from '@ant-design/icons'
// import { t, Trans } from "@lingui/macro"
import { Row, Col, Empty, Typography, Button, Grid } from 'antd'
import moment from 'moment'
import React, { useEffect, useState } from 'react'
import { shallowEqual } from 'react-redux'
import { iconCheckerHandler, computeBytesHandler } from './filesHelper'
import InsideFolder from './InsideFolder'
// import { mixPanel } from '@/data/utils/mixpanelClass'
import PreviewFilesModal, { EachFileProps } from './PreviewFilesModal'
import useBreakpoint from 'antd/lib/grid/hooks/useBreakpoint'
import { useAppSelector } from '../../store'

const { Text } = Typography
// interface CompanyFilesProps {
//     partnerCode: string
// }
const CompanyFiles = () => {
    const { company } = useAppSelector(
        (state) => ({ company: state.team.selectedTeamData }),
        shallowEqual
    )
    const [studentFiles, setStudentFiles] = useState<any[]>([])
    const [previewModal, setPreviewModal] = useState(false)
    const [studentFilesRef, setStudentFilesRef] = useState<any>(null)
    const screen = useBreakpoint()
    const [previewFile, setPreviewFile] = useState({
        creation: 0,
        id: '',
        link: '',
        name: '',
        size: 0,
        type: '',
    })
    const [selectedFolderString, setSelectedFolderString] = useState('')
    const [selectedFolderData, setSelectedFolderData] = useState<any>([])
    const [studentFolders, setStudentFolders] = useState<any[]>([])
    const { xs } = Grid.useBreakpoint()
    const isMobile = xs
    const backFolderHandler = () => {
        setSelectedFolderData([])
        setSelectedFolderString('')
    }

    const previewFileHandler = (selectedFile: EachFileProps) => {
        // mixPanel.track('Preview File')
        setPreviewFile(selectedFile)
        setPreviewModal(true)
    }

    const openSelectedFolderHandler = (folderName: string) => {
        setSelectedFolderString(folderName)
    }

    const cancelHandler = () => {
        setPreviewModal(false)
        setPreviewFile({
            creation: 0,
            id: '',
            link: '',
            name: '',
            size: 0,
            type: '',
        })
    }
    useEffect(() => {
        if (!company.folders || !company.files) return
        setStudentFolders(company.folders)

        setStudentFiles(company.files.parentFolder || [])
        setStudentFilesRef(company.files)
    }, [company.folders, company.files])

    useEffect(() => {
        if (selectedFolderString) {
            setSelectedFolderData(studentFilesRef[selectedFolderString])
        }

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedFolderString, studentFilesRef])
    return (
        <Row justify="center">
            <Col xs={22} sm={22} lg={20} xl={16} xxl={15}>
                <Row
                    style={{
                        height:
                            studentFiles.length < 1 || studentFolders.length < 1
                                ? '50vh'
                                : 'auto',
                        paddingBottom:
                            studentFiles.length < 1 || studentFolders.length < 1
                                ? '0px'
                                : '30px',
                        borderLeft: '1px solid #ccc',
                        borderBottom: '1px solid #ccc',
                        borderRight: '1px solid #ccc',
                    }}
                    justify="center"
                >
                    <Col span="23">
                        {selectedFolderString ? (
                            <div style={{ marginTop: '15px' }}>
                                <Row align="middle">
                                    <Col>
                                        <Button
                                            type="link"
                                            onClick={backFolderHandler}
                                            style={{
                                                fontSize: isMobile
                                                    ? '16px'
                                                    : '18px',
                                                color: 'black',
                                                fontWeight: 600,
                                                paddingLeft: 0,
                                            }}
                                        >
                                            <LeftOutlined
                                                style={{ marginRight: '7px' }}
                                            />
                                            Back
                                        </Button>
                                    </Col>
                                    <Col>
                                        <div style={{ marginTop: 5 }}>
                                            <Button
                                                type="link"
                                                style={{ cursor: 'default' }}
                                            >
                                                <FolderOpenOutlined />
                                                {selectedFolderString || ''}
                                            </Button>
                                        </div>
                                    </Col>
                                </Row>
                            </div>
                        ) : (
                            <div
                                style={{
                                    display: 'flex',
                                    justifyContent: 'end',
                                    alignItems: 'center',
                                    width: '100%',
                                }}
                            >
                                {/* <div style={{ display: "flex", gap: 15, marginTop: "15px" }}>
                                <Button
                                    style={{ borderRadius: 0 }}
                                    onClick={() => setFoldersModal(true)}
                                    icon={<FolderAddOutlined style={{ margin: "auto 7px auto 0px", padding: "3px 0px 0px 0px", borderRadius: "0px" }} />}
                                >
                                    Add Folder
                                </Button>
                            </div> */}
                            </div>
                        )}

                        <br />
                        {/* {fetchLoading ? (
                        <Row justify="center" align="middle">
                            <Col>
                                <Spin />
                            </Col>
                        </Row>
                    ) : ( */}
                        <>
                            <Row>
                                <Col span="24">
                                    {(studentFiles &&
                                        studentFiles.length > 0) ||
                                    (studentFolders &&
                                        studentFolders.length > 0) ? (
                                        <>
                                            <Row
                                                justify="space-between"
                                                style={{
                                                    padding: '10px 15px',
                                                    marginBottom: '10px',
                                                }}
                                            >
                                                <Col
                                                    span="8"
                                                    style={{
                                                        fontWeight: 600,
                                                        fontSize: !screen.md
                                                            ? '12px'
                                                            : '14px',
                                                    }}
                                                >
                                                    NAME
                                                </Col>
                                                <Col
                                                    span="5"
                                                    style={{
                                                        fontWeight: 600,
                                                        fontSize: !screen.md
                                                            ? '12px'
                                                            : '14px',
                                                    }}
                                                >
                                                    COURSE
                                                </Col>
                                                <Col
                                                    span="3"
                                                    style={{
                                                        fontWeight: 600,
                                                        fontSize: !screen.md
                                                            ? '12px'
                                                            : '14px',
                                                    }}
                                                >
                                                    SIZE
                                                </Col>
                                                <Col
                                                    span="5"
                                                    style={{
                                                        fontWeight: 600,
                                                        fontSize: !screen.md
                                                            ? '12px'
                                                            : '14px',
                                                    }}
                                                >
                                                    DATE MODIFIED
                                                </Col>
                                                <Col span="1"></Col>
                                            </Row>

                                            {!selectedFolderString ? (
                                                <>
                                                    {studentFiles &&
                                                    studentFiles.length > 0 ? (
                                                        studentFiles.map(
                                                            (eachFile: any) => (
                                                                <Row
                                                                    key={
                                                                        eachFile.id
                                                                    }
                                                                    align="middle"
                                                                    justify="space-between"
                                                                    style={{
                                                                        border: '1px solid #000',
                                                                        padding:
                                                                            '13px 15px',
                                                                        marginBottom:
                                                                            '10px',
                                                                        position:
                                                                            'relative',
                                                                    }}
                                                                >
                                                                    <Col span="8">
                                                                        {/* {renameFileData && renameFileData.id === eachFile.id ? (
                                                                        <Input
                                                                            value={renameFileData.name}
                                                                            onChange={(e) => setRenameFileData({ ...renameFileData, name: e.target.value })}
                                                                            autoFocus
                                                                            onBlur={() => renameOnSaveHandler("file", eachFile)}
                                                                            onPressEnter={() => renameOnSaveHandler("file", eachFile)}
                                                                        />
                                                                    ) : ( */}
                                                                        <Row align="middle">
                                                                            <Col
                                                                                style={{
                                                                                    whiteSpace:
                                                                                        'nowrap',
                                                                                    overflow:
                                                                                        'hidden',
                                                                                    textOverflow:
                                                                                        'ellipsis',
                                                                                }}
                                                                            >
                                                                                <Text
                                                                                    onClick={() =>
                                                                                        previewFileHandler(
                                                                                            eachFile
                                                                                        )
                                                                                    }
                                                                                    style={{
                                                                                        cursor: 'pointer',
                                                                                    }}
                                                                                >
                                                                                    {iconCheckerHandler(
                                                                                        eachFile.type
                                                                                    )}{' '}
                                                                                    {
                                                                                        eachFile.name
                                                                                    }
                                                                                </Text>
                                                                            </Col>
                                                                        </Row>
                                                                    </Col>
                                                                    <Col span="5">
                                                                        <Text
                                                                            italic={
                                                                                eachFile &&
                                                                                !eachFile.course
                                                                            }
                                                                        >
                                                                            {eachFile.course ||
                                                                                `Manual upload`}
                                                                        </Text>
                                                                    </Col>
                                                                    <Col span="3">
                                                                        {computeBytesHandler(
                                                                            eachFile.size
                                                                        )}
                                                                    </Col>
                                                                    <Col span="5">
                                                                        {eachFile.dateModified
                                                                            ? moment
                                                                                  .unix(
                                                                                      eachFile.dateModified
                                                                                  )
                                                                                  .format(
                                                                                      'MMM DD, YYYY h:mma'
                                                                                  )
                                                                            : moment
                                                                                  .unix(
                                                                                      eachFile.creation
                                                                                  )
                                                                                  .format(
                                                                                      'MMM DD, YYYY h:mma'
                                                                                  )}
                                                                    </Col>
                                                                    {/* <Col span="1">
                                                                    <Dropdown
                                                                        disabled={openDisable}
                                                                        overlay={
                                                                            <Menu style={{ width: isMobile ? "unset" : "150px" }}>
                                                                                <Item key="downloadFile" icon={<CloudDownloadOutlined />} onClick={() => window.open(eachFile.link, "_blank")}>
                                                                                    Download
                                                                                </Item>
                                                                                <Item key="renameFile" icon={<EditOutlined />} onClick={() => setRenameFileData(eachFile)}>
                                                                                    Rename
                                                                                </Item>
                                                                                <Menu.SubMenu key="moveFolder" title="Move to" icon={<MdDriveFileMoveOutline />}>
                                                                                    {studentFolders && studentFolders.length > 0 ? (
                                                                                        studentFolders.map((eachFolder) => (
                                                                                            <Menu.Item key={eachFolder} onClick={() => moveFolderHandler(eachFolder, eachFile)}>
                                                                                                <Text key={eachFolder}>{eachFolder}</Text>
                                                                                            </Menu.Item>
                                                                                        ))
                                                                                    ) : (
                                                                                        <Menu.Item key="emptyFiles">
                                                                                            <Text disabled={true}>Empty folder</Text>
                                                                                        </Menu.Item>
                                                                                    )}
                                                                                </Menu.SubMenu>
                                                                                <Item key="deleteFile" icon={<DeleteOutlined />} onClick={() => openModalHandler(eachFile.id, "parentFolder", "file")}>
                                                                                    Delete
                                                                                </Item>
                                                                            </Menu>
                                                                        }
                                                                        trigger={["click"]}
                                                                    >
                                                                        <FiMoreVertical style={{ cursor: "pointer", width: "100%" }} />
                                                                    </Dropdown>
                                                                </Col> */}
                                                                </Row>
                                                            )
                                                        )
                                                    ) : studentFiles &&
                                                      studentFiles.length < 1 &&
                                                      studentFolders.length <
                                                          1 ? (
                                                        <Empty description="No files" />
                                                    ) : (
                                                        ''
                                                    )}
                                                </>
                                            ) : (
                                                <InsideFolder
                                                    selectedFolderData={
                                                        selectedFolderData
                                                    }
                                                    selectedFolderString={
                                                        selectedFolderString
                                                    }
                                                    studentFolders={
                                                        studentFolders
                                                    }
                                                    folderId={
                                                        selectedFolderData.id
                                                    }
                                                />
                                            )}
                                        </>
                                    ) : (
                                        <Row
                                            style={{ height: '41vh' }}
                                            justify="center"
                                        >
                                            <Empty />
                                        </Row>
                                    )}
                                </Col>
                            </Row>
                            {!selectedFolderString && (
                                <Row>
                                    <Col span="24">
                                        {studentFolders &&
                                        studentFolders.length > 0
                                            ? studentFolders.map(
                                                  (eachFolder) => (
                                                      <Row
                                                          key={eachFolder}
                                                          justify="space-between"
                                                          style={{
                                                              border: '1px solid #007BFF',
                                                              padding:
                                                                  '13px 15px',
                                                              marginBottom:
                                                                  '10px',
                                                          }}
                                                      >
                                                          <Col span="23">
                                                              {/* {renameFolderData && renameFolderData.id === index ? (
                                                              <Input
                                                                  value={renameFolderData.name}
                                                                  onChange={(e) => setRenameFolderData({ ...renameFolderData, name: e.target.value })}
                                                                  autoFocus
                                                                  onBlur={() => renameOnSaveHandler("folder", eachFolder)}
                                                                  onPressEnter={() => renameOnSaveHandler("folder", eachFolder)}
                                                              />
                                                          ) : ( */}
                                                              <Text
                                                                  style={{
                                                                      color: '#007BFF',
                                                                      cursor: 'pointer',
                                                                  }}
                                                                  onClick={() =>
                                                                      openSelectedFolderHandler(
                                                                          eachFolder
                                                                      )
                                                                  }
                                                              >
                                                                  <FolderOutlined
                                                                      style={{
                                                                          marginRight:
                                                                              '5px',
                                                                      }}
                                                                  />
                                                                  {eachFolder}
                                                              </Text>
                                                              {/* )} */}
                                                          </Col>
                                                          {/* <Col span="1" style={{ color: "#007BFF" }}>
                                                          <Dropdown
                                                              disabled={openDisable}
                                                              overlay={
                                                                  <Menu style={{ width: isMobile ? "unset" : "150px" }}>
                                                                      <Item key="renameFolder" icon={<EditOutlined />} onClick={() => setRenameFolderData({ id: index, name: eachFolder })}>
                                                                          Rename
                                                                      </Item>
                                                                      <Item key="deleteFolder" icon={<DeleteOutlined />} onClick={() => openModalHandler(index.toString(), eachFolder, "folder")}>
                                                                          Delete
                                                                      </Item>
                                                                  </Menu>
                                                              }
                                                              trigger={["click"]}
                                                          >
                                                              <FiMoreVertical style={{ cursor: "pointer", width: "100%" }} />
                                                          </Dropdown>
                                                      </Col> */}
                                                      </Row>
                                                  )
                                              )
                                            : ''}
                                    </Col>
                                </Row>
                            )}
                        </>
                    </Col>
                </Row>
                {previewModal && (
                    <PreviewFilesModal
                        previewModal={previewModal}
                        eachFile={previewFile}
                        cancelHandler={cancelHandler}
                    />
                )}
            </Col>
        </Row>
    )
}

export default CompanyFiles
