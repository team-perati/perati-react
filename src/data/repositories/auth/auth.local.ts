import {
    creatorProp,
    LoginProp,
    User,
} from '../../../domain/entities/default/AdminUser'

export class AuthLocalImplementation {
    setStorage(key: string, data: any) {
        localStorage.setItem(key, JSON.stringify(data))
    }
    getStorage(key: string): undefined | any {
        const item = localStorage.getItem(key)
        if (item) {
            return JSON.parse(item)
        } else {
            return undefined
        }
    }

    async Login(payload: LoginProp): Promise<User | undefined> {
        const keys = 'users'
        let users: User[] = this.getStorage(keys)
        if (!users) {
            users = []
            this.setStorage(keys, users)
        }
        if (users) {
            // const { email, password } = payload
            // if (
            //     email === 'administrator' &&
            //     password === 'ThouShallNotPass01!'
            // ) {
            //     const user: User = {
            //         type: 'superadmin',
            //         email,
            //         displayName: email,
            //         emailVerified: false,
            //         partnerCode: 'perati',
            //         myTeams: [],
            //         activeTeam: '',
            //         permissions: {
            //             role: 'viewer',
            //         },
            //     }
            //     this.setStorage('auth', user)
            //     return user
            // }
            const idx = users.findIndex(
                (user: any) =>
                    user.username === payload.email &&
                    user.password === payload.password
            )
            if (users[idx]) {
                const newUserObj: User & { password?: string } = {
                    ...users[idx],
                }
                if (newUserObj.password) {
                    delete newUserObj.password
                }
                this.setStorage('auth', newUserObj)
                return newUserObj
            }
            // eslint-disable-next-line no-throw-literal
            throw 'Wrong Password or Email. Please contact system administrator!'
        }
    }
    async isLoggedIn(): Promise<false | User> {
        const keys = 'auth'
        const auth: User = this.getStorage(keys)
        if (auth) return auth
        return false
    }
    async Register(
        payload: LoginProp,
        creatorType: creatorProp
    ): Promise<{ status: string; message: string } | undefined> {
        const keys = 'users'
        let users: User[] = this.getStorage(keys)
        if (!users) {
            users = []
            this.setStorage(keys, users)
        }
        const idx = users.findIndex(
            (user: User) => user.email === payload.email
        )
        if (idx >= 0) {
            return { status: 'error', message: 'User already exists' }
        }

        if (idx === -1) {
            const user: any = {
                ...payload,
                type: creatorType.type === 'superadmin' ? 'admin' : 'staff',
                createdBy: creatorType.email,
            }
            users.push(user)
            this.setStorage(keys, users)
            return {
                status: 'success',
                message: 'User successfully registered',
            }
        }
    }
    async Logout() {
        localStorage.removeItem('auth')
    }
}
