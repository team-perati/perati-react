import { Email } from '../entities/default/api'
import { APIRepository } from '../repositories/api.repository'

export class APIService {
    apiRepo: APIRepository

    constructor(ir: APIRepository) {
        this.apiRepo = ir
    }

    async sendMail(payload: Email): Promise<boolean> {
        return await this.apiRepo.sendMail(payload)
    }
}
