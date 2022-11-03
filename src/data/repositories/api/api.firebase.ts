import { Email } from '../../../domain/entities/default/api'
import { APIRepository } from '../../../domain/repositories/api.repository'

export class APIRepositoryFirebaseImplementation implements APIRepository {
    async makeRequest(method: any, url: any, data?: any) {
        return new Promise(function (resolve, reject) {
            const xhr = new XMLHttpRequest()
            xhr.open(method, url)
            xhr.setRequestHeader(
                'Content-type',
                'application/x-www-form-urlencoded'
            )
            xhr.onload = function () {
                if (this.status >= 200 && this.status < 300) {
                    resolve(JSON.parse(xhr.response))
                } else {
                    reject({
                        status: this.status,
                        statusText: xhr.statusText,
                    })
                }
            }
            xhr.onerror = function () {
                reject({
                    status: this.status,
                    statusText: xhr.statusText,
                })
            }
            xhr.send(data)
        })
    }

    async sendMail(payload: Email): Promise<boolean> {
        return new Promise(() => {})
    }
}
