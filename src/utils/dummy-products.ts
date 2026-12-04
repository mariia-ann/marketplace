import toaster from '../../assets/images/productInCatalog/toaster.png';
import shoes from '../../assets/images/productInCatalog/shoes.png';
import shoesgold from '../../assets/images/productInCatalog/shoesgold.png';
import reddress from '../../assets/images/productInCatalog/reddress.png';
import bagpic from '../../assets/images/bagpic.png';
import whitedress from '../../assets/images/productInCatalog/whitedress.png';
import { Product } from '@/src/types/Product';

export const dummyProducts: Product[] = [
  {
    id: 1,
    title: 'Жіночі черевики на підборах з натураль…',
    price: 3600,
    oldPrice: 4200,
    rating: 4.5,
    image: shoes,
    isFavorite: false,
  },
  {
    id: 2,
    title: 'Чоботи Марсала жіночі осінні',
    price: 4199,
    rating: 4.5,
    image: shoesgold,
    isFavorite: false,
  },
  {
    id: 3,
    title: 'Жіноче плаття лляне літнє “Summer Bre…”',
    price: 6290,
    rating: 5.0,
    image: reddress,
    isFavorite: true,
  },
  {
    id: 4,
    title: 'Тостер Tefal "Vintage Home" з 2 слотами…',
    price: 1500,
    oldPrice: 1700,
    rating: 4.5,
    image: toaster,
    isFavorite: false,
  },
  {
    id: 5,
    title: 'Чоботи Марсала жіночі осінні ',
    price: 4199,
    oldPrice: null,
    rating: 4.5,
    image: bagpic,
    isFavorite: false,
  },
  {
    id: 6,
    title: 'Тостер Tefal "Vintage Home" з 2 слотами…',
    price: 4199,
    oldPrice: null,
    rating: 4.5,
    image: whitedress,
    isFavorite: false,
  },
];
