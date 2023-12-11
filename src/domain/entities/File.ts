import { Actions } from './default/actions'

export interface MoveFileProps {
    dateModified?: number
    creation?: number
    id: string
    link?: string
    name: string
    size?: number
    type?: string
    course?: string
}
export type FileTab = 'my-files' | 'vip-files'

export interface FolderProps extends Actions {
    id?: string
    folderName: string
    partnerCode: string
}
