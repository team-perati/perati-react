export interface StoreProduct {
    title: string
    description: string
    price: number
    quantity: number
    collection: string
    isPublished: boolean
    creation: number
    modifiedBy: string
    modified: number
    partnerCode: string
    isRemoved: boolean
    images: string[]
    id?: string
    coverImage: string
}
