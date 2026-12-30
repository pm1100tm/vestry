/** 상품 이름과 가격은 나중에 바뀌어도 살 때의 값을 보여 줘야 하므로 따로 남긴다. */
export interface PurchaseLine {
  productId: string;
  productName: string;
  colorId: string;
  colorName: string;
  sizeName: string;
  quantity: number;
  unitPrice: number;
}

export interface Purchase {
  /** 주문번호 */
  purchaseId: string;
  /** YYYY-MM-DD */
  purchasedOn: string;
  purchaseLines: PurchaseLine[];
}

/** 시작일과 종료일을 포함한다. 비워 두면 그쪽으로는 제한하지 않는다. */
export interface PurchasePeriod {
  startOn?: string;
  endOn?: string;
}
