import { Product, ProductCategory } from './types';

export const MOCK_PRODUCTS: Product[] = [
  {
    _id: '1',
    name: 'Aviator Classic',
    description: 'Timeless style with advanced UV protection. Perfect for sunny days.',
    price: 3500,
    category: ProductCategory.SUNGLASSES,
    image: 'https://th.bing.com/th/id/R.81d9ae45cb78970c5924548d7fad36fa?rik=ev%2bQc5T952pnbg&riu=http%3a%2f%2fmedia.istockphoto.com%2fphotos%2fsunglasses-picture-id477953204%3fk%3d6%26m%3d477953204%26s%3d612x612%26w%3d0%26h%3dyICbuEqsdqktBpkOgy-4M5ZsWvezerTcN_dfvFCs1Yg%3d&ehk=gs9LstTILdoQL8k5SSTDzHHSt2XQGGb4nNQb2QmBNAw%3d&risl=&pid=ImgRaw&r=0',
    modelUrl: '/models/sunglasses.glb',
    rating: 4.5,
    reviews: 128
  },
  {
    _id: '2',
    name: 'Retro Plastic Shades',
    description: 'Bold plastic frames for a statement look.',
    price: 999,
    category: ProductCategory.SUNGLASSES,
    image: 'https://img.freepik.com/premium-photo/vintage-sunglasses-with-black-plastic-frame-isolated-white-background_106006-8683.jpg?w=740',
    modelUrl: '/models/plastic_sunglasses.glb',
    rating: 4.2,
    reviews: 45
  },
  {
    _id: '3',
    name: 'Classic Occhiali',
    description: 'Italian designed reading glasses with a sophisticated profile.',
    price: 2500,
    category: ProductCategory.READING_GLASSES,
    image: 'https://cdn11.bigcommerce.com/s-46485/images/stencil/500x659/products/1198/13025/TF_Occhiali_1318_7_001__29966.1518622338.jpg?c=2',
    modelUrl: '/models/eyeglasses_occhiali.glb',
    rating: 4.7,
    reviews: 89
  },
  {
    _id: '4',
    name: 'Rubywear Smart Specs',
    description: 'High-end frames tailored for digital comfort.',
    price: 3200,
    category: ProductCategory.READING_GLASSES,
    image: 'https://robots.net/wp-content/uploads/2023/10/what-are-smart-glasses-1697018503.jpg',
    modelUrl: '/models/realistic_rubywear_eyeglasses.glb',
    rating: 4.9,
    reviews: 210
  },
  {
    _id: '5',
    name: 'Modern Rounded Frames',
    description: 'Minimalist rounded rectangle glasses for everyday wear.',
    price: 1800,
    category: ProductCategory.READING_GLASSES,
    image: 'https://i.etsystatic.com/34399495/r/il/26166c/4110537110/il_1588xN.4110537110_nsnl.jpg',
    modelUrl: '/models/rounded_rectangle_eyeglasses.glb',
    rating: 4.4,
    reviews: 67
  },
  {
    _id: '6',
    name: 'Western Cowboy Hat',
    description: 'Rugged leather style cowboy hat for the adventurous spirit.',
    price: 1500,
    category: ProductCategory.HAT,
    image: 'https://m.media-amazon.com/images/I/911H78BuKCL._AC_UY1000_.jpg',
    modelUrl: '/models/cowboy_hat.glb',
    rating: 4.6,
    reviews: 112
  },
  {
    _id: '7',
    name: 'Noir Detective Fedora',
    description: 'Classic detective style fedora. Mystery included.',
    price: 1200,
    category: ProductCategory.HAT,
    image: 'https://i.pinimg.com/originals/9c/38/64/9c3864ffa99c4d00d8859bbecb6bdf3b.jpg',
    modelUrl: '/models/detective_hat.glb',
    rating: 4.3,
    reviews: 34
  },
  {
    _id: '8',
    name: 'Vintage Crew Cap',
    description: 'Worn-look crew hat for casual urban styling.',
    price: 799,
    category: ProductCategory.HAT,
    image: 'https://tse1.explicit.bing.net/th/id/OIP.Z_ZT5VuZlmhr3hcCwqf-wwHaJ4?rs=1&pid=ImgDetMain&o=7&rm=3',
    modelUrl: '/models/worn_crew_hat.glb',
    rating: 4.1,
    reviews: 28
  },
  {
    _id: '9',
    name: 'Sunflower Studs',
    description: 'Delicate metal sunflower earrings.',
    price: 899,
    category: ProductCategory.EARRING,
    image: 'https://i.pinimg.com/originals/81/e3/7a/81e37ae2252099c22ce9a1e6074d965e.jpg',
    modelUrl: '/models/metal_sunflower_earrings.glb',
    rating: 4.8,
    reviews: 156
  },
  {
    _id: '10',
    name: 'Classic Hoops',
    description: 'Timeless gold hoops for any occasion.',
    price: 1200,
    category: ProductCategory.EARRING,
    image: 'https://tse4.mm.bing.net/th/id/OIP.rDTweMeOVJLxFKue3-L9uAHaHa?rs=1&pid=ImgDetMain&o=7&rm=3',
    modelUrl: '/models/pierced_ears_for_neddy.glb',
    rating: 4.5,
    reviews: 92
  },
   {
    _id: '11',
    name: 'Silver Septum',
    description: 'Sterling silver nose ring with intricate detailing.',
    price: 600,
    category: ProductCategory.NOSE_RING,
    image: 'https://tse1.mm.bing.net/th/id/OIP.j2-uLbmSTo05J5BjGoHj4AHaHa?rs=1&pid=ImgDetMain&o=7&rm=3',
    modelUrl: '/models/nose_ring.glb',
    rating: 4.6,
    reviews: 89
  }
];

export const API_URL = 'http://localhost:5000/api';