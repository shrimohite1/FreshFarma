import { ProduceCard } from './ProduceCard';
import type { ProduceItem } from '../types';

export interface ProductCardProps {
  produce: ProduceItem;
  qtyInCart?: number;
}

export const ProductCard = ProduceCard;
export default ProductCard;
