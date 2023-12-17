interface TeamGroupMember {
    id: string
    name: string
}
export interface TeamGroup {
    name: string
    supervisorId: string
    supervisorName: string
    members: TeamGroupMember[]
    scheduleIn: number
    scheduleOut: number
    id?: string
    partnerCode: string
    isRemoved: boolean
}
