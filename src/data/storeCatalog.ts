// The 22 products added on 2026-12-05 from the owner's product list (names, per-kg / per-litre rates and pack sizes
// exactly as given). Pack prices = the given rate x pack weight. Descriptions, ingredients, origin, shelf life etc. were
// not provided, so they are left empty (and hidden on the product page) instead of being made up.
// Images: the owner's own pack artwork (second, sharper sheet), cut out and upscaled 4x (4xNomosWebPhoto ESRGAN).
import type { Category, Product } from "@/lib/types";
import { LEGACY_PRODUCTS } from "./products";
import { CATEGORIES } from "./business";

export const NEW_PRODUCTS: Product[] = [
  {
    "id": "7",
    "name": "Premium Barley Flour (Jau Atta)",
    "slug": "premium-barley-flour-jau-atta",
    "category": "Flours, Grains & Daals",
    "categorySlug": "flours-grains-daals",
    "price": 400,
    "originalPrice": 400,
    "discountPercent": 0,
    "unitRate": "Rs 400/Kg",
    "rating": 0,
    "reviewsCount": 0,
    "image": "/images/products/premium-barley-flour-jau-atta-hd.webp",
    "gallery": [
      "/images/products/premium-barley-flour-jau-atta-hd.webp"
    ],
    "description": "",
    "detailedDescription": "",
    "netWeight": "1 kg / 2 kg / 5 kg / 10 kg",
    "origin": "",
    "inStock": true,
    "stockStatus": "In Stock",
    "bestseller": false,
    "isOrganic": false,
    "benefits": [],
    "ingredients": "",
    "howToUse": "",
    "storageInstructions": "",
    "deliveryInfo": "",
    "shelfLife": "",
    "tags": [
      "Flours, Grains & Daals"
    ],
    "variants": [
      {
        "size": "1 kg",
        "price": 400,
        "originalPrice": 400
      },
      {
        "size": "2 kg",
        "price": 800,
        "originalPrice": 800
      },
      {
        "size": "5 kg",
        "price": 2000,
        "originalPrice": 2000
      },
      {
        "size": "10 kg",
        "price": 4000,
        "originalPrice": 4000
      }
    ],
    "localImage": "/images/products/premium-barley-flour-jau-atta-hd.webp",
    "localThumb": "/images/products/premium-barley-flour-jau-atta-hd-sm.webp"
  },
  {
    "id": "8",
    "name": "Premium Gluten Free Flour",
    "slug": "premium-gluten-free-flour",
    "category": "Flours, Grains & Daals",
    "categorySlug": "flours-grains-daals",
    "price": 400,
    "originalPrice": 400,
    "discountPercent": 0,
    "unitRate": "Rs 400/Kg",
    "rating": 0,
    "reviewsCount": 0,
    "image": "/images/products/premium-gluten-free-flour-hd.webp",
    "gallery": [
      "/images/products/premium-gluten-free-flour-hd.webp"
    ],
    "description": "",
    "detailedDescription": "",
    "netWeight": "1 kg / 2 kg / 5 kg / 10 kg",
    "origin": "",
    "inStock": true,
    "stockStatus": "In Stock",
    "bestseller": false,
    "isOrganic": false,
    "benefits": [],
    "ingredients": "",
    "howToUse": "",
    "storageInstructions": "",
    "deliveryInfo": "",
    "shelfLife": "",
    "tags": [
      "Flours, Grains & Daals"
    ],
    "variants": [
      {
        "size": "1 kg",
        "price": 400,
        "originalPrice": 400
      },
      {
        "size": "2 kg",
        "price": 800,
        "originalPrice": 800
      },
      {
        "size": "5 kg",
        "price": 2000,
        "originalPrice": 2000
      },
      {
        "size": "10 kg",
        "price": 4000,
        "originalPrice": 4000
      }
    ],
    "localImage": "/images/products/premium-gluten-free-flour-hd.webp",
    "localThumb": "/images/products/premium-gluten-free-flour-hd-sm.webp"
  },
  {
    "id": "9",
    "name": "Premium Chickpeas Flour (Besan)",
    "slug": "premium-chickpeas-flour-besan",
    "category": "Flours, Grains & Daals",
    "categorySlug": "flours-grains-daals",
    "price": 450,
    "originalPrice": 450,
    "discountPercent": 0,
    "unitRate": "Rs 450/Kg",
    "rating": 0,
    "reviewsCount": 0,
    "image": "/images/products/premium-chickpeas-flour-besan-hd.webp",
    "gallery": [
      "/images/products/premium-chickpeas-flour-besan-hd.webp"
    ],
    "description": "",
    "detailedDescription": "",
    "netWeight": "1 kg / 2 kg / 5 kg / 10 kg",
    "origin": "",
    "inStock": true,
    "stockStatus": "In Stock",
    "bestseller": false,
    "isOrganic": false,
    "benefits": [],
    "ingredients": "",
    "howToUse": "",
    "storageInstructions": "",
    "deliveryInfo": "",
    "shelfLife": "",
    "tags": [
      "Flours, Grains & Daals"
    ],
    "variants": [
      {
        "size": "1 kg",
        "price": 450,
        "originalPrice": 450
      },
      {
        "size": "2 kg",
        "price": 900,
        "originalPrice": 900
      },
      {
        "size": "5 kg",
        "price": 2250,
        "originalPrice": 2250
      },
      {
        "size": "10 kg",
        "price": 4500,
        "originalPrice": 4500
      }
    ],
    "localImage": "/images/products/premium-chickpeas-flour-besan-hd.webp",
    "localThumb": "/images/products/premium-chickpeas-flour-besan-hd-sm.webp"
  },
  {
    "id": "10",
    "name": "Premium Barley Porridge (Daliya)",
    "slug": "premium-barley-porridge-daliya",
    "category": "Flours, Grains & Daals",
    "categorySlug": "flours-grains-daals",
    "price": 450,
    "originalPrice": 450,
    "discountPercent": 0,
    "unitRate": "Rs 450/Kg",
    "rating": 0,
    "reviewsCount": 0,
    "image": "/images/products/premium-barley-porridge-daliya-hd.webp",
    "gallery": [
      "/images/products/premium-barley-porridge-daliya-hd.webp"
    ],
    "description": "",
    "detailedDescription": "",
    "netWeight": "1 kg / 2 kg / 5 kg / 10 kg",
    "origin": "",
    "inStock": true,
    "stockStatus": "In Stock",
    "bestseller": false,
    "isOrganic": false,
    "benefits": [],
    "ingredients": "",
    "howToUse": "",
    "storageInstructions": "",
    "deliveryInfo": "",
    "shelfLife": "",
    "tags": [
      "Flours, Grains & Daals"
    ],
    "variants": [
      {
        "size": "1 kg",
        "price": 450,
        "originalPrice": 450
      },
      {
        "size": "2 kg",
        "price": 900,
        "originalPrice": 900
      },
      {
        "size": "5 kg",
        "price": 2250,
        "originalPrice": 2250
      },
      {
        "size": "10 kg",
        "price": 4500,
        "originalPrice": 4500
      }
    ],
    "localImage": "/images/products/premium-barley-porridge-daliya-hd.webp",
    "localThumb": "/images/products/premium-barley-porridge-daliya-hd-sm.webp"
  },
  {
    "id": "11",
    "name": "Premium Maize Flour (Makai Atta)",
    "slug": "premium-maize-flour-makai-atta",
    "category": "Flours, Grains & Daals",
    "categorySlug": "flours-grains-daals",
    "price": 450,
    "originalPrice": 450,
    "discountPercent": 0,
    "unitRate": "Rs 450/Kg",
    "rating": 0,
    "reviewsCount": 0,
    "image": "/images/products/premium-maize-flour-makai-atta-hd.webp",
    "gallery": [
      "/images/products/premium-maize-flour-makai-atta-hd.webp"
    ],
    "description": "",
    "detailedDescription": "",
    "netWeight": "1 kg / 2 kg / 5 kg / 10 kg",
    "origin": "",
    "inStock": true,
    "stockStatus": "In Stock",
    "bestseller": false,
    "isOrganic": false,
    "benefits": [],
    "ingredients": "",
    "howToUse": "",
    "storageInstructions": "",
    "deliveryInfo": "",
    "shelfLife": "",
    "tags": [
      "Flours, Grains & Daals"
    ],
    "variants": [
      {
        "size": "1 kg",
        "price": 450,
        "originalPrice": 450
      },
      {
        "size": "2 kg",
        "price": 900,
        "originalPrice": 900
      },
      {
        "size": "5 kg",
        "price": 2250,
        "originalPrice": 2250
      },
      {
        "size": "10 kg",
        "price": 4500,
        "originalPrice": 4500
      }
    ],
    "localImage": "/images/products/premium-maize-flour-makai-atta-hd.webp",
    "localThumb": "/images/products/premium-maize-flour-makai-atta-hd-sm.webp"
  },
  {
    "id": "12",
    "name": "Premium Millet Flour (Bajra Atta)",
    "slug": "premium-millet-flour-bajra-atta",
    "category": "Flours, Grains & Daals",
    "categorySlug": "flours-grains-daals",
    "price": 400,
    "originalPrice": 400,
    "discountPercent": 0,
    "unitRate": "Rs 400/Kg",
    "rating": 0,
    "reviewsCount": 0,
    "image": "/images/products/premium-millet-flour-bajra-atta-hd.webp",
    "gallery": [
      "/images/products/premium-millet-flour-bajra-atta-hd.webp"
    ],
    "description": "",
    "detailedDescription": "",
    "netWeight": "1 kg / 2 kg / 5 kg / 10 kg",
    "origin": "",
    "inStock": true,
    "stockStatus": "In Stock",
    "bestseller": false,
    "isOrganic": false,
    "benefits": [],
    "ingredients": "",
    "howToUse": "",
    "storageInstructions": "",
    "deliveryInfo": "",
    "shelfLife": "",
    "tags": [
      "Flours, Grains & Daals"
    ],
    "variants": [
      {
        "size": "1 kg",
        "price": 400,
        "originalPrice": 400
      },
      {
        "size": "2 kg",
        "price": 800,
        "originalPrice": 800
      },
      {
        "size": "5 kg",
        "price": 2000,
        "originalPrice": 2000
      },
      {
        "size": "10 kg",
        "price": 4000,
        "originalPrice": 4000
      }
    ],
    "localImage": "/images/products/premium-millet-flour-bajra-atta-hd.webp",
    "localThumb": "/images/products/premium-millet-flour-bajra-atta-hd-sm.webp"
  },
  {
    "id": "13",
    "name": "Premium Daal Masoor",
    "slug": "premium-daal-masoor",
    "category": "Flours, Grains & Daals",
    "categorySlug": "flours-grains-daals",
    "price": 145,
    "originalPrice": 145,
    "discountPercent": 0,
    "unitRate": "Rs 290/Kg",
    "rating": 0,
    "reviewsCount": 0,
    "image": "/images/products/premium-daal-masoor-hd.webp",
    "gallery": [
      "/images/products/premium-daal-masoor-hd.webp"
    ],
    "description": "",
    "detailedDescription": "",
    "netWeight": "500 gm / 1 kg",
    "origin": "",
    "inStock": true,
    "stockStatus": "In Stock",
    "bestseller": false,
    "isOrganic": false,
    "benefits": [],
    "ingredients": "",
    "howToUse": "",
    "storageInstructions": "",
    "deliveryInfo": "",
    "shelfLife": "",
    "tags": [
      "Flours, Grains & Daals"
    ],
    "variants": [
      {
        "size": "500 gm",
        "price": 145,
        "originalPrice": 145
      },
      {
        "size": "1 kg",
        "price": 290,
        "originalPrice": 290
      }
    ],
    "localImage": "/images/products/premium-daal-masoor-hd.webp",
    "localThumb": "/images/products/premium-daal-masoor-hd-sm.webp"
  },
  {
    "id": "14",
    "name": "Premium Sabat Masar",
    "slug": "premium-sabat-masar",
    "category": "Flours, Grains & Daals",
    "categorySlug": "flours-grains-daals",
    "price": 150,
    "originalPrice": 150,
    "discountPercent": 0,
    "unitRate": "Rs 300/Kg",
    "rating": 0,
    "reviewsCount": 0,
    "image": "/images/products/premium-sabat-masar-hd.webp",
    "gallery": [
      "/images/products/premium-sabat-masar-hd.webp"
    ],
    "description": "",
    "detailedDescription": "",
    "netWeight": "500 gm / 1 kg",
    "origin": "",
    "inStock": true,
    "stockStatus": "In Stock",
    "bestseller": false,
    "isOrganic": false,
    "benefits": [],
    "ingredients": "",
    "howToUse": "",
    "storageInstructions": "",
    "deliveryInfo": "",
    "shelfLife": "",
    "tags": [
      "Flours, Grains & Daals"
    ],
    "variants": [
      {
        "size": "500 gm",
        "price": 150,
        "originalPrice": 150
      },
      {
        "size": "1 kg",
        "price": 300,
        "originalPrice": 300
      }
    ],
    "localImage": "/images/products/premium-sabat-masar-hd.webp",
    "localThumb": "/images/products/premium-sabat-masar-hd-sm.webp"
  },
  {
    "id": "15",
    "name": "Premium Daal Chana",
    "slug": "premium-daal-chana",
    "category": "Flours, Grains & Daals",
    "categorySlug": "flours-grains-daals",
    "price": 240,
    "originalPrice": 240,
    "discountPercent": 0,
    "unitRate": "Rs 480/Kg",
    "rating": 0,
    "reviewsCount": 0,
    "image": "/images/products/premium-daal-chana-hd.webp",
    "gallery": [
      "/images/products/premium-daal-chana-hd.webp"
    ],
    "description": "",
    "detailedDescription": "",
    "netWeight": "500 gm / 1 kg",
    "origin": "",
    "inStock": true,
    "stockStatus": "In Stock",
    "bestseller": false,
    "isOrganic": false,
    "benefits": [],
    "ingredients": "",
    "howToUse": "",
    "storageInstructions": "",
    "deliveryInfo": "",
    "shelfLife": "",
    "tags": [
      "Flours, Grains & Daals"
    ],
    "variants": [
      {
        "size": "500 gm",
        "price": 240,
        "originalPrice": 240
      },
      {
        "size": "1 kg",
        "price": 480,
        "originalPrice": 480
      }
    ],
    "localImage": "/images/products/premium-daal-chana-hd.webp",
    "localThumb": "/images/products/premium-daal-chana-hd-sm.webp"
  },
  {
    "id": "16",
    "name": "Premium Desi Rice",
    "slug": "premium-desi-rice",
    "category": "Flours, Grains & Daals",
    "categorySlug": "flours-grains-daals",
    "price": 260,
    "originalPrice": 260,
    "discountPercent": 0,
    "unitRate": "Rs 520/Kg",
    "rating": 0,
    "reviewsCount": 0,
    "image": "/images/products/premium-desi-rice-hd.webp",
    "gallery": [
      "/images/products/premium-desi-rice-hd.webp"
    ],
    "description": "",
    "detailedDescription": "",
    "netWeight": "500 gm / 1 kg",
    "origin": "",
    "inStock": true,
    "stockStatus": "In Stock",
    "bestseller": false,
    "isOrganic": false,
    "benefits": [],
    "ingredients": "",
    "howToUse": "",
    "storageInstructions": "",
    "deliveryInfo": "",
    "shelfLife": "",
    "tags": [
      "Flours, Grains & Daals"
    ],
    "variants": [
      {
        "size": "500 gm",
        "price": 260,
        "originalPrice": 260
      },
      {
        "size": "1 kg",
        "price": 520,
        "originalPrice": 520
      }
    ],
    "localImage": "/images/products/premium-desi-rice-hd.webp",
    "localThumb": "/images/products/premium-desi-rice-hd-sm.webp"
  },
  {
    "id": "17",
    "name": "Premium Daal Mash",
    "slug": "premium-daal-mash",
    "category": "Flours, Grains & Daals",
    "categorySlug": "flours-grains-daals",
    "price": 280,
    "originalPrice": 280,
    "discountPercent": 0,
    "unitRate": "Rs 560/Kg",
    "rating": 0,
    "reviewsCount": 0,
    "image": "/images/products/premium-daal-mash-hd.webp",
    "gallery": [
      "/images/products/premium-daal-mash-hd.webp"
    ],
    "description": "",
    "detailedDescription": "",
    "netWeight": "500 gm / 1 kg",
    "origin": "",
    "inStock": true,
    "stockStatus": "In Stock",
    "bestseller": false,
    "isOrganic": false,
    "benefits": [],
    "ingredients": "",
    "howToUse": "",
    "storageInstructions": "",
    "deliveryInfo": "",
    "shelfLife": "",
    "tags": [
      "Flours, Grains & Daals"
    ],
    "variants": [
      {
        "size": "500 gm",
        "price": 280,
        "originalPrice": 280
      },
      {
        "size": "1 kg",
        "price": 560,
        "originalPrice": 560
      }
    ],
    "localImage": "/images/products/premium-daal-mash-hd.webp",
    "localThumb": "/images/products/premium-daal-mash-hd-sm.webp"
  },
  {
    "id": "18",
    "name": "Premium Daal Mong",
    "slug": "premium-daal-mong",
    "category": "Flours, Grains & Daals",
    "categorySlug": "flours-grains-daals",
    "price": 215,
    "originalPrice": 215,
    "discountPercent": 0,
    "unitRate": "Rs 430/Kg",
    "rating": 0,
    "reviewsCount": 0,
    "image": "/images/products/premium-daal-mong-hd.webp",
    "gallery": [
      "/images/products/premium-daal-mong-hd.webp"
    ],
    "description": "",
    "detailedDescription": "",
    "netWeight": "500 gm / 1 kg",
    "origin": "",
    "inStock": true,
    "stockStatus": "In Stock",
    "bestseller": false,
    "isOrganic": false,
    "benefits": [],
    "ingredients": "",
    "howToUse": "",
    "storageInstructions": "",
    "deliveryInfo": "",
    "shelfLife": "",
    "tags": [
      "Flours, Grains & Daals"
    ],
    "variants": [
      {
        "size": "500 gm",
        "price": 215,
        "originalPrice": 215
      },
      {
        "size": "1 kg",
        "price": 430,
        "originalPrice": 430
      }
    ],
    "localImage": "/images/products/premium-daal-mong-hd.webp",
    "localThumb": "/images/products/premium-daal-mong-hd-sm.webp"
  },
  {
    "id": "19",
    "name": "Premium Daal Mong Chilka",
    "slug": "premium-daal-mong-chilka",
    "category": "Flours, Grains & Daals",
    "categorySlug": "flours-grains-daals",
    "price": 200,
    "originalPrice": 200,
    "discountPercent": 0,
    "unitRate": "Rs 400/Kg",
    "rating": 0,
    "reviewsCount": 0,
    "image": "/images/products/premium-daal-mong-chilka-hd.webp",
    "gallery": [
      "/images/products/premium-daal-mong-chilka-hd.webp"
    ],
    "description": "",
    "detailedDescription": "",
    "netWeight": "500 gm / 1 kg",
    "origin": "",
    "inStock": true,
    "stockStatus": "In Stock",
    "bestseller": false,
    "isOrganic": false,
    "benefits": [],
    "ingredients": "",
    "howToUse": "",
    "storageInstructions": "",
    "deliveryInfo": "",
    "shelfLife": "",
    "tags": [
      "Flours, Grains & Daals"
    ],
    "variants": [
      {
        "size": "500 gm",
        "price": 200,
        "originalPrice": 200
      },
      {
        "size": "1 kg",
        "price": 400,
        "originalPrice": 400
      }
    ],
    "localImage": "/images/products/premium-daal-mong-chilka-hd.webp",
    "localThumb": "/images/products/premium-daal-mong-chilka-hd-sm.webp"
  },
  {
    "id": "20",
    "name": "Premium Canola Oil",
    "slug": "premium-canola-oil",
    "category": "Oils, Ghee & Sweeteners",
    "categorySlug": "oils-ghee-sweeteners",
    "price": 849,
    "originalPrice": 849,
    "discountPercent": 0,
    "unitRate": "Rs 849/Litre",
    "rating": 0,
    "reviewsCount": 0,
    "image": "/images/products/premium-canola-oil-hd.webp",
    "gallery": [
      "/images/products/premium-canola-oil-hd.webp"
    ],
    "description": "",
    "detailedDescription": "",
    "netWeight": "1 litre",
    "origin": "",
    "inStock": true,
    "stockStatus": "In Stock",
    "bestseller": false,
    "isOrganic": false,
    "benefits": [],
    "ingredients": "",
    "howToUse": "",
    "storageInstructions": "",
    "deliveryInfo": "",
    "shelfLife": "",
    "tags": [
      "Oils, Ghee & Sweeteners"
    ],
    "variants": [
      {
        "size": "1 litre",
        "price": 849,
        "originalPrice": 849
      }
    ],
    "localImage": "/images/products/premium-canola-oil-hd.webp",
    "localThumb": "/images/products/premium-canola-oil-hd-sm.webp"
  },
  {
    "id": "21",
    "name": "Premium Mustard Oil",
    "slug": "premium-mustard-oil",
    "category": "Oils, Ghee & Sweeteners",
    "categorySlug": "oils-ghee-sweeteners",
    "price": 949,
    "originalPrice": 949,
    "discountPercent": 0,
    "unitRate": "Rs 949/Litre",
    "rating": 0,
    "reviewsCount": 0,
    "image": "/images/products/premium-mustard-oil-hd.webp",
    "gallery": [
      "/images/products/premium-mustard-oil-hd.webp"
    ],
    "description": "",
    "detailedDescription": "",
    "netWeight": "1 litre",
    "origin": "",
    "inStock": true,
    "stockStatus": "In Stock",
    "bestseller": false,
    "isOrganic": false,
    "benefits": [],
    "ingredients": "",
    "howToUse": "",
    "storageInstructions": "",
    "deliveryInfo": "",
    "shelfLife": "",
    "tags": [
      "Oils, Ghee & Sweeteners"
    ],
    "variants": [
      {
        "size": "1 litre",
        "price": 949,
        "originalPrice": 949
      }
    ],
    "localImage": "/images/products/premium-mustard-oil-hd.webp",
    "localThumb": "/images/products/premium-mustard-oil-hd-sm.webp"
  },
  {
    "id": "22",
    "name": "Premium Desi Gurr",
    "slug": "premium-desi-gurr",
    "category": "Oils, Ghee & Sweeteners",
    "categorySlug": "oils-ghee-sweeteners",
    "price": 450,
    "originalPrice": 450,
    "discountPercent": 0,
    "unitRate": "Rs 450/Kg",
    "rating": 0,
    "reviewsCount": 0,
    "image": "/images/products/premium-desi-gurr-hd.webp",
    "gallery": [
      "/images/products/premium-desi-gurr-hd.webp"
    ],
    "description": "",
    "detailedDescription": "",
    "netWeight": "1 kg / 2 kg / 5 kg / 10 kg",
    "origin": "",
    "inStock": true,
    "stockStatus": "In Stock",
    "bestseller": false,
    "isOrganic": false,
    "benefits": [],
    "ingredients": "",
    "howToUse": "",
    "storageInstructions": "",
    "deliveryInfo": "",
    "shelfLife": "",
    "tags": [
      "Oils, Ghee & Sweeteners"
    ],
    "variants": [
      {
        "size": "1 kg",
        "price": 450,
        "originalPrice": 450
      },
      {
        "size": "2 kg",
        "price": 900,
        "originalPrice": 900
      },
      {
        "size": "5 kg",
        "price": 2250,
        "originalPrice": 2250
      },
      {
        "size": "10 kg",
        "price": 4500,
        "originalPrice": 4500
      }
    ],
    "localImage": "/images/products/premium-desi-gurr-hd.webp",
    "localThumb": "/images/products/premium-desi-gurr-hd-sm.webp"
  },
  {
    "id": "23",
    "name": "Premium Turmeric Powder (Haldi)",
    "slug": "premium-turmeric-powder-haldi",
    "category": "Spices & Seeds",
    "categorySlug": "spices-seeds",
    "price": 150,
    "originalPrice": 150,
    "discountPercent": 0,
    "unitRate": "Rs 1,500/Kg",
    "rating": 0,
    "reviewsCount": 0,
    "image": "/images/products/premium-turmeric-powder-haldi-hd.webp",
    "gallery": [
      "/images/products/premium-turmeric-powder-haldi-hd.webp"
    ],
    "description": "",
    "detailedDescription": "",
    "netWeight": "100 gm / 250 gm / 500 gm / 1 kg",
    "origin": "",
    "inStock": true,
    "stockStatus": "In Stock",
    "bestseller": false,
    "isOrganic": false,
    "benefits": [],
    "ingredients": "",
    "howToUse": "",
    "storageInstructions": "",
    "deliveryInfo": "",
    "shelfLife": "",
    "tags": [
      "Spices & Seeds"
    ],
    "variants": [
      {
        "size": "100 gm",
        "price": 150,
        "originalPrice": 150
      },
      {
        "size": "250 gm",
        "price": 375,
        "originalPrice": 375
      },
      {
        "size": "500 gm",
        "price": 750,
        "originalPrice": 750
      },
      {
        "size": "1 kg",
        "price": 1500,
        "originalPrice": 1500
      }
    ],
    "localImage": "/images/products/premium-turmeric-powder-haldi-hd.webp",
    "localThumb": "/images/products/premium-turmeric-powder-haldi-hd-sm.webp"
  },
  {
    "id": "24",
    "name": "Premium Alsi Seed",
    "slug": "premium-alsi-seed",
    "category": "Spices & Seeds",
    "categorySlug": "spices-seeds",
    "price": 350,
    "originalPrice": 350,
    "discountPercent": 0,
    "unitRate": "Rs 3,500/Kg",
    "rating": 0,
    "reviewsCount": 0,
    "image": "/images/products/premium-alsi-seed-hd.webp",
    "gallery": [
      "/images/products/premium-alsi-seed-hd.webp"
    ],
    "description": "",
    "detailedDescription": "",
    "netWeight": "100 gm / 250 gm / 500 gm",
    "origin": "",
    "inStock": true,
    "stockStatus": "In Stock",
    "bestseller": false,
    "isOrganic": false,
    "benefits": [],
    "ingredients": "",
    "howToUse": "",
    "storageInstructions": "",
    "deliveryInfo": "",
    "shelfLife": "",
    "tags": [
      "Spices & Seeds"
    ],
    "variants": [
      {
        "size": "100 gm",
        "price": 350,
        "originalPrice": 350
      },
      {
        "size": "250 gm",
        "price": 875,
        "originalPrice": 875
      },
      {
        "size": "500 gm",
        "price": 1750,
        "originalPrice": 1750
      }
    ],
    "localImage": "/images/products/premium-alsi-seed-hd.webp",
    "localThumb": "/images/products/premium-alsi-seed-hd-sm.webp"
  },
  {
    "id": "25",
    "name": "Premium Red Chilli Powder",
    "slug": "premium-red-chilli-powder",
    "category": "Spices & Seeds",
    "categorySlug": "spices-seeds",
    "price": 150,
    "originalPrice": 150,
    "discountPercent": 0,
    "unitRate": "Rs 1,500/Kg",
    "rating": 0,
    "reviewsCount": 0,
    "image": "/images/products/premium-red-chilli-powder-hd.webp",
    "gallery": [
      "/images/products/premium-red-chilli-powder-hd.webp"
    ],
    "description": "",
    "detailedDescription": "",
    "netWeight": "100 gm / 250 gm / 500 gm / 1 kg",
    "origin": "",
    "inStock": true,
    "stockStatus": "In Stock",
    "bestseller": false,
    "isOrganic": false,
    "benefits": [],
    "ingredients": "",
    "howToUse": "",
    "storageInstructions": "",
    "deliveryInfo": "",
    "shelfLife": "",
    "tags": [
      "Spices & Seeds"
    ],
    "variants": [
      {
        "size": "100 gm",
        "price": 150,
        "originalPrice": 150
      },
      {
        "size": "250 gm",
        "price": 375,
        "originalPrice": 375
      },
      {
        "size": "500 gm",
        "price": 750,
        "originalPrice": 750
      },
      {
        "size": "1 kg",
        "price": 1500,
        "originalPrice": 1500
      }
    ],
    "localImage": "/images/products/premium-red-chilli-powder-hd.webp",
    "localThumb": "/images/products/premium-red-chilli-powder-hd-sm.webp"
  },
  {
    "id": "26",
    "name": "Premium Garam Masala Powder",
    "slug": "premium-garam-masala-powder",
    "category": "Spices & Seeds",
    "categorySlug": "spices-seeds",
    "price": 250,
    "originalPrice": 250,
    "discountPercent": 0,
    "unitRate": "Rs 2,500/Kg",
    "rating": 0,
    "reviewsCount": 0,
    "image": "/images/products/premium-garam-masala-powder-hd.webp",
    "gallery": [
      "/images/products/premium-garam-masala-powder-hd.webp"
    ],
    "description": "",
    "detailedDescription": "",
    "netWeight": "100 gm / 250 gm / 500 gm / 1 kg",
    "origin": "",
    "inStock": true,
    "stockStatus": "In Stock",
    "bestseller": false,
    "isOrganic": false,
    "benefits": [],
    "ingredients": "",
    "howToUse": "",
    "storageInstructions": "",
    "deliveryInfo": "",
    "shelfLife": "",
    "tags": [
      "Spices & Seeds"
    ],
    "variants": [
      {
        "size": "100 gm",
        "price": 250,
        "originalPrice": 250
      },
      {
        "size": "250 gm",
        "price": 625,
        "originalPrice": 625
      },
      {
        "size": "500 gm",
        "price": 1250,
        "originalPrice": 1250
      },
      {
        "size": "1 kg",
        "price": 2500,
        "originalPrice": 2500
      }
    ],
    "localImage": "/images/products/premium-garam-masala-powder-hd.webp",
    "localThumb": "/images/products/premium-garam-masala-powder-hd-sm.webp"
  },
  {
    "id": "27",
    "name": "Premium Coriander Powder (Dhania)",
    "slug": "premium-coriander-powder-dhania",
    "category": "Spices & Seeds",
    "categorySlug": "spices-seeds",
    "price": 150,
    "originalPrice": 150,
    "discountPercent": 0,
    "unitRate": "Rs 1,500/Kg",
    "rating": 0,
    "reviewsCount": 0,
    "image": "/images/products/premium-coriander-powder-dhania-hd.webp",
    "gallery": [
      "/images/products/premium-coriander-powder-dhania-hd.webp"
    ],
    "description": "",
    "detailedDescription": "",
    "netWeight": "100 gm / 250 gm / 500 gm / 1 kg",
    "origin": "",
    "inStock": true,
    "stockStatus": "In Stock",
    "bestseller": false,
    "isOrganic": false,
    "benefits": [],
    "ingredients": "",
    "howToUse": "",
    "storageInstructions": "",
    "deliveryInfo": "",
    "shelfLife": "",
    "tags": [
      "Spices & Seeds"
    ],
    "variants": [
      {
        "size": "100 gm",
        "price": 150,
        "originalPrice": 150
      },
      {
        "size": "250 gm",
        "price": 375,
        "originalPrice": 375
      },
      {
        "size": "500 gm",
        "price": 750,
        "originalPrice": 750
      },
      {
        "size": "1 kg",
        "price": 1500,
        "originalPrice": 1500
      }
    ],
    "localImage": "/images/products/premium-coriander-powder-dhania-hd.webp",
    "localThumb": "/images/products/premium-coriander-powder-dhania-hd-sm.webp"
  },
  {
    "id": "28",
    "name": "Premium Brown Sugar",
    "slug": "premium-brown-sugar",
    "category": "Spices & Seeds",
    "categorySlug": "spices-seeds",
    "price": 240,
    "originalPrice": 240,
    "discountPercent": 0,
    "unitRate": "Rs 480/Kg",
    "rating": 0,
    "reviewsCount": 0,
    "image": "/images/products/premium-brown-sugar-hd.webp",
    "gallery": [
      "/images/products/premium-brown-sugar-hd.webp"
    ],
    "description": "",
    "detailedDescription": "",
    "netWeight": "500 gm / 1 kg",
    "origin": "",
    "inStock": true,
    "stockStatus": "In Stock",
    "bestseller": false,
    "isOrganic": false,
    "benefits": [],
    "ingredients": "",
    "howToUse": "",
    "storageInstructions": "",
    "deliveryInfo": "",
    "shelfLife": "",
    "tags": [
      "Spices & Seeds"
    ],
    "variants": [
      {
        "size": "500 gm",
        "price": 240,
        "originalPrice": 240
      },
      {
        "size": "1 kg",
        "price": 480,
        "originalPrice": 480
      }
    ],
    "localImage": "/images/products/premium-brown-sugar-hd.webp",
    "localThumb": "/images/products/premium-brown-sugar-hd-sm.webp"
  }
];

/** The full storefront catalog: the original products (Desi Ghee now under Oils, Ghee & Sweeteners) plus the new ones. */
export const STORE_PRODUCTS: Product[] = [
  ...LEGACY_PRODUCTS.map((p) =>
    p.categorySlug === "ghee" ? { ...p, category: "Oils, Ghee & Sweeteners", categorySlug: "oils-ghee-sweeteners" } : p,
  ),
  ...NEW_PRODUCTS,
];

export const STORE_CATEGORIES: Category[] = CATEGORIES;
