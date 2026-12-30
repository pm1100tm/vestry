const wonFormatter = new Intl.NumberFormat('ko-KR');

export const formatPrice = (priceInWon: number) => `${wonFormatter.format(priceInWon)}원`;

export const calculateDiscountPercent = (price: number, originalPrice: number) =>
  Math.round((1 - price / originalPrice) * 100);
