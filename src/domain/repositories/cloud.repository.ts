import { UploadTypeResponse } from '../../data/repositories/api/cloud.firebase'

export interface CloudFirebaseRepository {
    uploadFile(
        folderName: string,
        fileName: string,
        file: any,
        callback?: (payload: { type: UploadTypeResponse; resp: any }) => void
    ): Promise<any>
}
