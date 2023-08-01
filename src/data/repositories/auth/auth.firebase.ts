import { AuthRepository } from '../../../domain/repositories/auth.repository'
import { LoginProp, User } from '../../../domain/entities/default/AdminUser'
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
} from 'firebase/auth'
import { app, auth, currentAuth, db } from '../../../app/boot'
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore'
import { firebaseAdd, getErrorMessage } from '../default'
import { USERS_REPOSITORY } from '../constants'
import { message } from 'antd'
export class AuthFirebaseImplementation implements AuthRepository {
    async getUser(id: string): Promise<undefined | User> {
        const docData = (await getDoc(doc(db, USERS_REPOSITORY, id))).data()
        if (!docData) return undefined
        const payload: User = {
            firstName: docData.firstName || '',
            lastName: docData.lastName || '',
            email: docData.email,
            emailVerified: docData.emailVerified,
            displayName: docData.displayName,
            partnerCode: docData.partnerCode,
            type: docData.type,
            myTeams: docData.myTeams || [],
            activeTeam: docData.activeTeam || '',
            dontShowWelcomeMessage: docData.dontShowWelcomeMessage,
            id,
        }
        return payload
    }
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
        const { email, password } = payload
        // if (email === 'administrator' && password === 'ThouShallNotPass01!') {
        //     const user: User = {
        //         type: 'superadmin',
        //         email,
        //         name: email,
        //         emailVerified: true,
        //         partnerCode: 'perati',
        //     }
        //     this.setStorage('auth', user)
        //     return user
        // }
        const auth = currentAuth(app)
        const resp = await signInWithEmailAndPassword(auth, email, password)
        localStorage.setItem('uid', resp.user.uid)
        const user = await this.getUser(resp.user.uid)
        return user
        // try {
        //
        //     return user
        // } catch (err) {
        //     // eslint-disable-next-line no-console
        //     console.log(err)
        //     throw err
        // }
        // .then((userCredential) => {
        //     // Signed in
        //     const user = userCredential.user;
        //     // ...
        // })
        // .catch((error) => {
        //     const errorCode = error.code;
        //     const errorMessage = error.message;
        // });
    }
    async isLoggedIn(callback?: (resp?: User | null) => void): Promise<User> {
        const uid = localStorage.getItem('uid')
        if (!uid) {
            callback && callback(undefined)
            // eslint-disable-next-line no-throw-literal
            throw undefined
        }
        return await new Promise((res, rej) => {
            auth.onAuthStateChanged(
                async function (user) {
                    if (user) {
                        const authuser = auth.currentUser
                        if (!authuser) return
                        const docSnap = await getDoc(
                            doc(db, USERS_REPOSITORY, authuser.uid)
                        )
                        const docData = docSnap.data()
                        if (!docData) return
                        const payload: User = {
                            email: docData.email,
                            emailVerified: docData.emailVerified,
                            displayName: docData.displayName,
                            partnerCode: docData.partnerCode || '',
                            type: docData.type,
                            myTeams: docData.myTeams || [],
                            id: docSnap.id,
                            activeTeam: docData.activeTeam || '',
                            dontShowWelcomeMessage:
                                docData.dontShowWelcomeMessage,
                            firstName: docData.firstName || '',
                            lastName: docData.lastName || '',
                        }
                        res(payload)
                        callback && callback(payload)
                        // User is signed in.
                        // Only after this happens does my app redirect from the login to the main screen and start making authenticated calls with the token. This is what I meant when I said the user is authenticated, but it still fails intermittently after this.
                    } else {
                        callback && callback(user)
                    }
                },
                () => {
                    rej()
                    // callback && callback(undefined)
                }
            )
        })
    }
    async Register(
        payload: User
    ): Promise<{ status: string; message: string; user?: User }> {
        try {
            const { user } = await createUserWithEmailAndPassword(
                auth,
                payload.email,
                payload.password as string
            )
            delete payload.password
            const userRecord: User = firebaseAdd(payload)
            // if (userRecord.type === 'admin') {
            //     let invitePayload = {
            //         partnerCode: userRecord.partnerCode,
            //         owner: userRecord.email,
            //     }
            //     invitePayload = firebaseAdd(invitePayload)
            //     await setDoc(
            //         doc(db, 'partnerCodes', userRecord.partnerCode),
            //         invitePayload
            //     )
            // }
            const userId = user.uid
            userRecord.id = userId

            await setDoc(doc(db, USERS_REPOSITORY, userId), userRecord)
            if (!payload.activeTeam) {
                // auth.signOut()
            } else {
                localStorage.setItem('uid', userId)
            }

            return {
                status: 'success',
                message: 'User successfully registered',
                user: userRecord,
            }
        } catch (err: any) {
            // eslint-disable-next-line no-console
            console.log(err)
            return {
                status: err.code,
                message: err.message as string,
                user: undefined,
            }
        }
    }
    async Logout(callback: () => void) {
        await signOut(auth)
        localStorage.removeItem('uid')
        callback()
    }

    async verifyCode(code: string): Promise<boolean> {
        const docData = await getDoc(doc(db, 'partnerCodes', code))
        return docData.exists()
    }

    async updateUser(payload: Partial<User>, uid: string): Promise<boolean> {
        try {
            await updateDoc(doc(db, USERS_REPOSITORY, uid), payload)
            return true
        } catch (err) {
            message.error(getErrorMessage(err))
            return false
        }
    }
}
