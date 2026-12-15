import { Product } from '../data/clothesData';

export const getProductLikeCount = (product: Product, isWishlisted: boolean): number => {
  const baseLikes = Math.max(
    24,
    Math.round(product.salesVolume * 0.18 + product.reviewCount * 1.15)
  );
  return baseLikes + (isWishlisted ? 1 : 0);
};
