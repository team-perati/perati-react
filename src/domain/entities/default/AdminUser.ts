import { Personnel } from '../Transport'

export interface User {
    email: string
    displayName: string
    firstName: string
    lastName: string
    partnerCode: string
    emailVerified: boolean
    type: 'admin' | 'superadmin' | 'staff' | 'member'
    password?: string
    myTeams: string[]
    id?: string
    activeTeam: string
    dontShowWelcomeMessage: boolean
    uid?: string
    role?: Personnel['role']
}

export interface LoginProp {
    email: string
    password: string
}

export interface creatorProp {
    email: string
    partnerCode: string
    type: User['type']
}
