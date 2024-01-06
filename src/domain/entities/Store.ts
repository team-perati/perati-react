export interface Product {
    productName: string
    productPrice: number
    productQuantity: number
}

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
    products: Product[]
    sellerName: string
    sellerAddress: string
    sellerProductsSold: number
    sellerRatings: number
    sellerReviews: number
    ratings: ProductRating[]
    color: string
    productName: string
    productQuantity: number
    productPrice: number
    productImages?: any | undefined
}

export interface ProductRating {
    avatar: string
    href: string
    title: string
    description: string
    content: string
    rating: number
    creation: number
    modified: number
}
