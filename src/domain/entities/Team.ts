export interface Team {
    name: string
    partnerCode: string
    owner: string
    id?: string
    avatar: string
    memberIds: string[]
    members: {
        [key: string]: 'owner' | 'editor' | 'viewer'
    }
}
