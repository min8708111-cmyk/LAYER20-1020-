import { CheckoutItem } from '../components/CheckoutModal';

export type DeliveryStepIndex = 0 | 1 | 2 | 3;

export interface DeliveryStepMeta {
  index: DeliveryStepIndex;
  label: string;
  englishLabel: string;
  location: string;
  detail: string;
}

export const DELIVERY_STEPS: DeliveryStepMeta[] = [
  {
    index: 0,
    label: '택배사로 출발',
    englishLabel: 'Dispatched to Courier',
    location: 'URBAN SILHOUETTE 성수 물류센터',
    detail: '상품 검수 및 안전 포장을 마치고 지정 택배사로 인계되었습니다.',
  },
  {
    index: 1,
    label: '택배사 도착',
    englishLabel: 'Arrived at Courier Facility',
    location: '서울 동남권 HUB 터미널',
    detail: '택배사 물류 허브에 입고되어 배송지 관할 대리점으로 분류 중입니다.',
  },
  {
    index: 2,
    label: '배송 출발',
    englishLabel: 'Out for Delivery',
    location: '배송지 관할 지점',
    detail: '담당 배송기사가 고객님 댁으로 이동 중입니다.',
  },
  {
    index: 3,
    label: '배송 완료',
    englishLabel: 'Delivered',
    location: '수령지 전달 완료',
    detail: '요청하신 배송 장소에 안전하게 전달되었습니다.',
  },
];

export interface OrderRecord {
  orderNumber: string;
  orderedAt: string;
  items: CheckoutItem[];
  subtotal: number;
  promoCode: string | null;
  promoDiscount: number;
  rouletteDiscount: number;
  totalDiscount: number;
  finalAmount: number;
  recipientName: string;
  recipientPhone: string;
  zipCode: string;
  baseAddress: string;
  detailAddress: string;
  deliveryNote: string;
  paymentMethod: 'card' | 'easy' | 'bank' | 'mobile';
  paymentDetail?: string;
  courierName: string;
  courierPhone: string;
  trackingNumber: string;
  currentStep: DeliveryStepIndex;
  stepTimestamps: string[];
}
