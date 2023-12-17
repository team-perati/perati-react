// interface TeamGroupMember {
//     id: string
//     name: string
// }
export interface TeamGroup {
    name: string
    supervisorId: string
    supervisorName: string
    members: string[]
    scheduleIn: string
    scheduleOut: string
    id?: string
    partnerCode: string
    isRemoved: boolean
}
