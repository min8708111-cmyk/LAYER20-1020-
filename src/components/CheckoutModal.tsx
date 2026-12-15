import React, { useState, useEffect } from 'react';
import {
  X,
  MapPin,
  Ticket,
  CheckCircle2,
  CreditCard,
  Truck,
  ShieldCheck,
  AlertCircle,
  Search,
  Plus,
  Lock,
  Trash2,
  Landmark,
  Smartphone,
  Wallet,
  Check,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Product, ColorOption, RouletteOption } from '../data/clothesData';
import { OrderRecord } from '../types/order';
import { soundEffects } from '../utils/soundEffects';
import { LuxuryRouletteWheel } from './LuxuryRouletteWheel';

export interface CheckoutItem {
  id: string;
  product: Product;
  color: ColorOption;
  size: string;
  quantity: number;
}

interface SavedCard {
  id: string;
  issuer: string;
  nickname: string;
  maskedNumber: string;
  last4: string;
  expiry: string;
  tone: 'obsidian' | 'bronze' | 'slate';
}

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CheckoutItem[];
  activeCoupon: RouletteOption | null;
  onCouponChange?: (coupon: RouletteOption | null) => void;
  onOpenRouletteForCheckout?: (product: Product, color: ColorOption, size: string) => void;
  onOrderComplete: (order: OrderRecord, clearedFromCart: boolean) => void;
  isCartCheckout: boolean;
}

const CARDS_STORAGE_KEY = 'urban_silhouette_cards_v1';

const DEFAULT_SAVED_CARDS: SavedCard[] = [
  {
    id: 'card-default-hyundai',
    issuer: '현대카드',
    nickname: '현대카드 M Edition',
    maskedNumber: '4518 •••• •••• 8824',
    last4: '8824',
    expiry: '08/28',
    tone: 'obsidian',
  },
];

const CARD_ISSUERS = ['현대카드', '신한카드', 'KB국민카드', '삼성카드', '우리카드', '롯데카드'];
const INSTALLMENT_OPTIONS = ['일시불 (무이자)', '2개월 (무이자)', '3개월 (무이자)', '6개월'];

const EASY_PAY_PROVIDERS = [
  {
    id: 'kakaopay',
    name: '카카오페이',
    badgeText: 'pay',
    badgeBg: '#FEE500',
    badgeColor: '#191919',
    benefit: '카카오페이 머니·카드 결제 시 1% 포인트 적립',
  },
  {
    id: 'naverpay',
    name: '네이버페이',
    badgeText: 'N pay',
    badgeBg: '#03C75A',
    badgeColor: '#FFFFFF',
    benefit: '네이버페이 포인트 기본 1% + 멤버십 추가 적립',
  },
  {
    id: 'tosspay',
    name: '토스페이',
    badgeText: 'toss',
    badgeBg: '#0064FF',
    badgeColor: '#FFFFFF',
    benefit: '토스페이 첫 결제 2,000원 즉시 캐시백 혜택',
  },
] as const;

const BANK_OPTIONS = ['국민은행', '신한은행', '우리은행', '하나은행', '카카오뱅크', '토스뱅크'];
const MOBILE_CARRIERS = ['SKT', 'KT', 'LG U+', '알뜰폰'];

const DELIVERY_OPTIONS = [
  '문 앞에 놓아주세요',
  '경비실에 맡겨주세요',
  '배송 전 연락 부탁드립니다',
  '무인 택배함에 넣어주세요',
  '직접 입력',
];


const PROMO_CODES: Record<string, { label: string; type: 'percent' | 'fixed'; value: number }> = {
  URBAN10: { label: '신규 멤버 10% 추가 할인', type: 'percent', value: 10 },
  WELCOME5000: { label: '웰컴 5,000원 즉시 할인', type: 'fixed', value: 5000 },
  SILHOUETTE: { label: '시즌 스페셜 3,000원 할인', type: 'fixed', value: 3000 },
};

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  items,
  activeCoupon,
  onCouponChange,
  onOrderComplete,
  isCartCheckout,
}) => {
  const [localItems, setLocalItems] = useState<CheckoutItem[]>(items);
  const [checkoutCoupon, setCheckoutCoupon] = useState<RouletteOption | null>(activeCoupon);

  // Customer & Shipping Address State
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [baseAddress, setBaseAddress] = useState('');
  const [detailAddress, setDetailAddress] = useState('');
  const [showPostalLookup, setShowPostalLookup] = useState(false);
  const [postalSearchQuery, setPostalSearchQuery] = useState('');
  const [postalDraftZip, setPostalDraftZip] = useState('');
  const [postalDraftBase, setPostalDraftBase] = useState('');

  // Delivery Request State
  const [deliveryPreset, setDeliveryPreset] = useState(DELIVERY_OPTIONS[0]);
  const [customDeliveryNote, setCustomDeliveryNote] = useState('');

  // Discount Coupon Code State
  const [couponInput, setCouponInput] = useState('');
  const [appliedPromoCode, setAppliedPromoCode] = useState<string | null>(null);
  const [couponFeedback, setCouponFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Payment Method State
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'easy' | 'bank' | 'mobile'>('card');

  // Card Registration & Selection State
  const [savedCards, setSavedCards] = useState<SavedCard[]>(() => {
    try {
      const raw = localStorage.getItem(CARDS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage error
    }
    return DEFAULT_SAVED_CARDS;
  });
  const [selectedCardId, setSelectedCardId] = useState<string>(DEFAULT_SAVED_CARDS[0].id);
  const [installment, setInstallment] = useState<string>(INSTALLMENT_OPTIONS[0]);
  const [isCardFormOpen, setIsCardFormOpen] = useState(false);
  const [newCardIssuer, setNewCardIssuer] = useState(CARD_ISSUERS[0]);
  const [newCardNickname, setNewCardNickname] = useState('');
  const [newCardNumber, setNewCardNumber] = useState('');
  const [newCardExpiry, setNewCardExpiry] = useState('');
  const [newCardCvc, setNewCardCvc] = useState('');
  const [newCardPin2, setNewCardPin2] = useState('');
  const [cardFormError, setCardFormError] = useState<string | null>(null);

  // Easy Pay State
  const [easyPayProvider, setEasyPayProvider] = useState<'kakaopay' | 'naverpay' | 'tosspay'>(
    'kakaopay'
  );

  // Virtual Account / Bank Transfer State
  const [selectedBank, setSelectedBank] = useState(BANK_OPTIONS[0]);
  const [depositorName, setDepositorName] = useState('');
  const [cashReceiptType, setCashReceiptType] = useState<'none' | 'personal' | 'business'>('personal');
  const [cashReceiptNumber, setCashReceiptNumber] = useState('');

  // Mobile Payment State
  const [mobileCarrier, setMobileCarrier] = useState(MOBILE_CARRIERS[0]);
  const [mobilePhone, setMobilePhone] = useState('');

  const [isSpinningRoulette, setIsSpinningRoulette] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [orderCompleted, setOrderCompleted] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(CARDS_STORAGE_KEY, JSON.stringify(savedCards));
    } catch {
      // Ignore storage error
    }
  }, [savedCards]);

  useEffect(() => {
    if (savedCards.length > 0 && !savedCards.some((c) => c.id === selectedCardId)) {
      setSelectedCardId(savedCards[0].id);
    }
  }, [savedCards, selectedCardId]);

  useEffect(() => {
    if (isOpen) {
      setRecipientName('');
      setRecipientPhone('');
      setZipCode('');
      setBaseAddress('');
      setDetailAddress('');
      setShowPostalLookup(false);
      setPostalSearchQuery('');
      setPostalDraftZip('');
      setPostalDraftBase('');
      setCustomDeliveryNote('');
      setDepositorName('');
      setCashReceiptNumber('');
      setMobilePhone('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      setLocalItems(items);
      setCheckoutCoupon(activeCoupon);
      setOrderCompleted(false);
      setFormError(null);
      setCardFormError(null);
      setIsSpinningRoulette(false);
    }
  }, [isOpen, items, activeCoupon]);

  if (!isOpen || localItems.length === 0) return null;

  const originalSubtotal = localItems.reduce(
    (sum, item) => sum + item.product.originalPrice * item.quantity,
    0
  );
  const subtotal = localItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const productSaleDiscount = Math.max(0, originalSubtotal - subtotal);

  let promoDiscount = 0;
  if (appliedPromoCode && PROMO_CODES[appliedPromoCode]) {
    const promo = PROMO_CODES[appliedPromoCode];
    promoDiscount =
      promo.type === 'percent' ? Math.round((subtotal * promo.value) / 100) : promo.value;
  }

  const rouletteDiscount = checkoutCoupon?.discount || 0;
  const totalDiscount = Math.min(subtotal, promoDiscount + rouletteDiscount);
  const finalAmount = Math.max(0, subtotal - totalDiscount);

  const selectedCard = savedCards.find((c) => c.id === selectedCardId) || savedCards[0];

  const handleUpdateQty = (id: string, delta: number) => {
    soundEffects.playClick();
    setLocalItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item
      )
    );
  };

  const handleApplyCouponCode = (codeOverride?: string) => {
    soundEffects.playClick();
    const normalized = (codeOverride ?? couponInput).trim().toUpperCase();
    if (!normalized) {
      setCouponFeedback({ type: 'error', message: '쿠폰 코드를 입력해 주세요.' });
      return;
    }
    if (PROMO_CODES[normalized]) {
      setAppliedPromoCode(normalized);
      setCouponInput(normalized);
      setCouponFeedback({
        type: 'success',
        message: `${PROMO_CODES[normalized].label} 적용 완료`,
      });
    } else {
      setCouponFeedback({
        type: 'error',
        message: '유효하지 않은 코드입니다. (예: URBAN10, WELCOME5000)',
      });
    }
  };

  // Input auto-formatters for Credit Card Registration
  const handleCardNumberChange = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    const groups = digits.match(/.{1,4}/g) || [];
    setNewCardNumber(groups.join('-'));
    setCardFormError(null);
  };

  const handleExpiryChange = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) {
      setNewCardExpiry(`${digits.slice(0, 2)}/${digits.slice(2)}`);
    } else {
      setNewCardExpiry(digits);
    }
    setCardFormError(null);
  };

  const handleSaveNewCard = () => {
    const digits = newCardNumber.replace(/\D/g, '');
    if (digits.length < 15) {
      setCardFormError('카드 번호 15~16자리를 정확히 입력해 주세요.');
      return;
    }

    const expDigits = newCardExpiry.replace(/\D/g, '');
    const expMonth = Number(expDigits.slice(0, 2));
    if (expDigits.length !== 4 || expMonth < 1 || expMonth > 12) {
      setCardFormError('유효기간을 MM/YY 형식(01~12월)으로 입력해 주세요.');
      return;
    }

    if (newCardCvc.replace(/\D/g, '').length !== 3) {
      setCardFormError('카드 뒷면 CVC 3자리를 입력해 주세요.');
      return;
    }

    if (newCardPin2.replace(/\D/g, '').length !== 2) {
      setCardFormError('카드 비밀번호 앞 2자리를 입력해 주세요.');
      return;
    }

    soundEffects.playClick();
    const first4 = digits.slice(0, 4);
    const last4 = digits.slice(-4);
    const tonePool: SavedCard['tone'][] = ['bronze', 'obsidian', 'slate'];
    const nextTone = tonePool[savedCards.length % tonePool.length];

    const createdCard: SavedCard = {
      id: `card-${Date.now()}`,
      issuer: newCardIssuer,
      nickname: newCardNickname.trim() || `${newCardIssuer} 개인`,
      maskedNumber: `${first4} •••• •••• ${last4}`,
      last4,
      expiry: `${expDigits.slice(0, 2)}/${expDigits.slice(2)}`,
      tone: nextTone,
    };

    setSavedCards((prev) => [createdCard, ...prev]);
    setSelectedCardId(createdCard.id);
    setNewCardNickname('');
    setNewCardNumber('');
    setNewCardExpiry('');
    setNewCardCvc('');
    setNewCardPin2('');
    setCardFormError(null);
    setIsCardFormOpen(false);
    setFormError(null);
  };

  const handleRemoveCard = (id: string) => {
    if (savedCards.length <= 1) return;
    soundEffects.playClick();
    setSavedCards((prev) => prev.filter((c) => c.id !== id));
  };

  const formatTimestamp = (date: Date) => {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())} ${pad(
      date.getHours()
    )}:${pad(date.getMinutes())}`;
  };

  const getPaymentDetailSummary = (): string => {
    if (paymentMethod === 'card' && selectedCard) {
      return `${selectedCard.issuer} (•••• ${selectedCard.last4}) · ${installment}`;
    }
    if (paymentMethod === 'easy') {
      const found = EASY_PAY_PROVIDERS.find((p) => p.id === easyPayProvider);
      return `간편결제 (${found?.name || '카카오페이'})`;
    }
    if (paymentMethod === 'bank') {
      const receiptSuffix =
        cashReceiptType === 'none'
          ? '현금영수증 미신청'
          : cashReceiptType === 'personal'
            ? '현금영수증 개인소득공제'
            : '현금영수증 지출증빙';
      return `${selectedBank} 가상계좌 · ${receiptSuffix}`;
    }
    return `휴대폰 결제 (${mobileCarrier})`;
  };

  const handleCompletePayment = () => {
    if (!recipientName.trim() || !recipientPhone.trim() || !zipCode.trim() || !baseAddress.trim()) {
      setFormError('받는 분 성함, 연락처, 우편번호 및 기본 주소를 모두 입력해 주세요.');
      return;
    }
    if (deliveryPreset === '직접 입력' && !customDeliveryNote.trim()) {
      setFormError('배송 요청사항을 입력해 주세요.');
      return;
    }
    if (paymentMethod === 'card' && isCardFormOpen) {
      setFormError('입력 중인 카드 등록을 완료하거나 취소한 뒤 결제를 진행해 주세요.');
      return;
    }
    if (paymentMethod === 'bank' && !depositorName.trim()) {
      setFormError('무통장입금/가상계좌 입금자명을 입력해 주세요.');
      return;
    }
    if (
      paymentMethod === 'bank' &&
      cashReceiptType !== 'none' &&
      !cashReceiptNumber.trim()
    ) {
      setFormError('현금영수증 발급 번호를 입력해 주세요.');
      return;
    }
    if (paymentMethod === 'mobile' && !mobilePhone.trim()) {
      setFormError('휴대폰 결제에 사용할 휴대폰 번호를 입력해 주세요.');
      return;
    }

    setFormError(null);
    soundEffects.playWinFanfare(true);
    confetti({
      particleCount: 85,
      spread: 72,
      origin: { y: 0.5 },
      colors: ['#8C7A5B', '#141414', '#C4B395', '#F1F0EC'],
    });
    const now = new Date();
    const generatedOrderNumber = `US-${now.getFullYear()}${Math.floor(100000 + Math.random() * 900000)}`;
    const trackingNumber = `6842-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;
    const timestamp = formatTimestamp(now);
    const deliveryText =
      deliveryPreset === '직접 입력' ? customDeliveryNote.trim() : deliveryPreset;

    const newOrder: OrderRecord = {
      orderNumber: generatedOrderNumber,
      orderedAt: timestamp,
      items: localItems.map((it) => ({ ...it })),
      subtotal,
      promoCode: appliedPromoCode,
      promoDiscount,
      rouletteDiscount,
      totalDiscount,
      finalAmount,
      recipientName: recipientName.trim(),
      recipientPhone: recipientPhone.trim(),
      zipCode: zipCode.trim(),
      baseAddress: baseAddress.trim(),
      detailAddress: detailAddress.trim(),
      deliveryNote: deliveryText,
      paymentMethod,
      paymentDetail: getPaymentDetailSummary(),
      courierName: 'CJ대한통운',
      courierPhone: '1588-1255',
      trackingNumber,
      currentStep: 0,
      stepTimestamps: [timestamp],
    };

    setOrderNumber(generatedOrderNumber);
    setOrderCompleted(true);
    onOrderComplete(newOrder, isCartCheckout);
  };

  const effectiveDeliveryNote =
    deliveryPreset === '직접 입력' ? customDeliveryNote : deliveryPreset;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141414]/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl bg-[#FAF9F6] border border-[#E5E3DD] rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col text-[#141414]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E3DD] bg-[#FAF9F6]">
          <div className="flex items-center gap-2.5">
            <CreditCard className="w-5 h-5 text-[#141414]" />
            <div>
              <span className="text-[10px] font-display font-semibold tracking-[0.14em] uppercase text-[#8C7A5B]">
                URBAN SILHOUETTE CHECKOUT
              </span>
              <h3 className="text-base sm:text-lg font-bold text-[#141414]">
                {orderCompleted ? '주문 및 결제 완료' : '주문서 작성 및 결제'}
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#6E6D68] hover:text-[#141414] rounded-lg hover:bg-[#F1F0EC] transition-colors"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {orderCompleted ? (
            <div className="py-8 max-w-md mx-auto text-center space-y-5">
              <div className="w-16 h-16 rounded-full bg-[#F3EFE8] text-[#5C4D3C] border border-[#DED6C6] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <div>
                <h4 className="text-xl font-bold text-[#141414]">주문이 정상적으로 완료되었습니다</h4>
                <p className="text-xs text-[#6E6D68] mt-1.5">
                  주문번호 <span className="font-mono font-bold text-[#141414]">{orderNumber}</span>
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#F7F6F2] border border-[#E5E3DD] text-left text-xs space-y-2.5">
                <div className="flex justify-between">
                  <span className="text-[#6E6D68]">받는 분</span>
                  <span className="font-semibold text-[#141414]">
                    {recipientName} ({recipientPhone})
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#6E6D68] shrink-0">배송지</span>
                  <span className="font-medium text-[#141414] text-right">
                    [{zipCode}] {baseAddress} {detailAddress}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#6E6D68] shrink-0">결제 수단</span>
                  <span className="font-medium text-[#141414] text-right">
                    {getPaymentDetailSummary()}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#6E6D68] shrink-0">배송 요청사항</span>
                  <span className="text-[#141414] text-right">{effectiveDeliveryNote}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6E6D68]">총 할인 금액</span>
                  <span className="text-[#8C7A5B] font-bold tabular-nums">
                    -{(productSaleDiscount + totalDiscount).toLocaleString()}원
                  </span>
                </div>
                <div className="pt-2.5 border-t border-[#E5E3DD] flex justify-between text-sm font-bold text-[#141414] tabular-nums">
                  <span>최종 결제 금액</span>
                  <span className="text-[#5C4D3C]">₩{finalAmount.toLocaleString()}</span>
                </div>
              </div>

              <button
                onClick={onClose}
                className="w-full py-3.5 rounded-xl bg-[#141414] text-[#FAF9F6] font-bold text-sm hover:bg-[#2A2926] transition-colors"
              >
                쇼핑 계속하기
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Products, Shipping, Detailed Payment */}
              <div className="lg:col-span-7 space-y-6">
                {/* 1. Order Products */}
                <section className="space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#6E6D68]">
                    주문 상품 ({localItems.length})
                  </h4>
                  <div className="space-y-2">
                    {localItems.map((item) => (
                      <div
                        key={item.id}
                        className="p-3 bg-[#F7F6F2] rounded-xl border border-[#E5E3DD] flex items-center gap-3"
                      >
                        <img
                          src={item.product.colorImages?.[item.color.name] || item.product.image}
                          alt={`${item.product.name} - ${item.color.name}`}
                          className="w-14 h-16 object-contain p-1.5 rounded-lg border border-[#E5E3DD] bg-[#F1F0EC] shrink-0"
                          referrerPolicy="no-referrer"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-[11px] font-semibold text-[#6E6D68] uppercase">
                            {item.product.brand}
                          </p>
                          <p className="text-xs font-bold text-[#141414] truncate">
                            {item.product.name}
                          </p>
                          <div className="flex items-center gap-2 mt-1 text-[11px] text-[#6E6D68]">
                            <span className="inline-flex items-center gap-1">
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-[#D5D2CA]"
                                style={{ backgroundColor: item.color.hex }}
                              />
                              Color: <strong className="text-[#141414]">{item.color.name}</strong>
                            </span>
                            <span>/</span>
                            <span>
                              Size: <strong className="text-[#141414]">{item.size}</strong>
                            </span>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1.5 shrink-0">
                          <span className="text-xs font-bold text-[#141414] tabular-nums">
                            ₩{(item.product.price * item.quantity).toLocaleString()}
                          </span>
                          {!isCartCheckout && (
                            <div className="flex items-center border border-[#E5E3DD] rounded-md bg-[#FFFFFF] text-xs">
                              <button
                                type="button"
                                onClick={() => handleUpdateQty(item.id, -1)}
                                className="px-2 py-0.5 text-[#6E6D68] hover:text-[#141414]"
                              >
                                -
                              </button>
                              <span className="px-2 font-semibold tabular-nums">{item.quantity}</span>
                              <button
                                type="button"
                                onClick={() => handleUpdateQty(item.id, 1)}
                                className="px-2 py-0.5 text-[#6E6D68] hover:text-[#141414]"
                              >
                                +
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* 2. Shipping Address */}
                <section className="space-y-3 pt-4 border-t border-[#E5E3DD]">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#6E6D68] flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#5C4D3C]" />
                      배송지 정보
                    </h4>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block text-[#6E6D68] font-semibold mb-1">받는 분</label>
                      <input
                        type="text"
                        value={recipientName}
                        onChange={(e) => setRecipientName(e.target.value)}
                        placeholder="수령인 성함을 입력해 주세요"
                        className="w-full px-3 py-2.5 rounded-lg border border-[#E5E3DD] bg-[#FFFFFF] text-[#141414] placeholder:text-[#9A9891] focus:outline-none focus:border-[#8C7A5B]"
                      />
                    </div>
                    <div>
                      <label className="block text-[#6E6D68] font-semibold mb-1">연락처</label>
                      <input
                        type="tel"
                        value={recipientPhone}
                        onChange={(e) => setRecipientPhone(e.target.value)}
                        placeholder="010-0000-0000"
                        className="w-full px-3 py-2.5 rounded-lg border border-[#E5E3DD] bg-[#FFFFFF] text-[#141414] placeholder:text-[#9A9891] focus:outline-none focus:border-[#8C7A5B] font-mono"
                      />
                    </div>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex gap-2">
                      <div className="w-36">
                        <label className="block text-[#6E6D68] font-semibold mb-1">우편번호</label>
                        <input
                          type="text"
                          value={zipCode}
                          onChange={(e) => setZipCode(e.target.value)}
                          placeholder="00000"
                          className="w-full px-3 py-2.5 rounded-lg border border-[#E5E3DD] bg-[#FFFFFF] text-[#141414] placeholder:text-[#9A9891] focus:outline-none focus:border-[#8C7A5B] font-mono"
                        />
                      </div>
                      <div className="flex-1 flex items-end">
                        <button
                          type="button"
                          onClick={() => {
                            soundEffects.playClick();
                            setShowPostalLookup((prev) => !prev);
                          }}
                          className="px-4 py-2.5 rounded-lg border border-[#E5E3DD] bg-[#F7F6F2] hover:bg-[#F1F0EC] text-[#141414] font-semibold transition-colors whitespace-nowrap inline-flex items-center gap-1.5"
                        >
                          <Search className="w-3.5 h-3.5 text-[#5C4D3C]" />
                          <span>우편번호 찾기</span>
                        </button>
                      </div>
                    </div>

                    {showPostalLookup && (
                      <div className="p-3.5 rounded-xl bg-[#F7F6F2] border border-[#DED6C6] space-y-3 animate-in fade-in duration-150">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-[#141414] flex items-center gap-1.5">
                            <Search className="w-3.5 h-3.5 text-[#5C4D3C]" />
                            우편번호 및 주소 찾기
                          </span>
                          <button
                            type="button"
                            onClick={() => setShowPostalLookup(false)}
                            className="p-1 text-[#6E6D68] hover:text-[#141414] rounded"
                            aria-label="우편번호 찾기 닫기"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="relative">
                          <Search className="w-3.5 h-3.5 text-[#9A9891] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            type="text"
                            value={postalSearchQuery}
                            onChange={(e) => setPostalSearchQuery(e.target.value)}
                            placeholder="도로명, 지번 또는 건물명을 검색해 주세요"
                            className="w-full pl-8 pr-3 py-2 rounded-lg border border-[#E5E3DD] bg-[#FFFFFF] text-xs text-[#141414] placeholder:text-[#9A9891] focus:outline-none focus:border-[#8C7A5B]"
                          />
                        </div>

                        <div className="p-3 rounded-lg bg-[#FFFFFF] border border-dashed border-[#DED6C6] text-center space-y-1">
                          <p className="text-[11px] font-semibold text-[#6E6D68]">
                            {postalSearchQuery.trim()
                              ? `'${postalSearchQuery.trim()}'에 대한 저장된 주소 내역이 없습니다.`
                              : '저장된 주소록 또는 최근 배송지 내역이 없습니다.'}
                          </p>
                          <p className="text-[10px] text-[#9A9891]">
                            아래 입력란에 우편번호와 주소를 직접 입력해 적용해 주세요.
                          </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <input
                            type="text"
                            value={postalDraftZip}
                            onChange={(e) => setPostalDraftZip(e.target.value)}
                            placeholder="우편번호 (예: 00000)"
                            className="px-2.5 py-2 rounded-lg border border-[#E5E3DD] bg-[#FFFFFF] text-xs font-mono text-[#141414] placeholder:text-[#9A9891] focus:outline-none focus:border-[#8C7A5B]"
                          />
                          <input
                            type="text"
                            value={postalDraftBase}
                            onChange={(e) => setPostalDraftBase(e.target.value)}
                            placeholder="도로명 또는 지번 주소 직접 입력"
                            className="sm:col-span-2 px-2.5 py-2 rounded-lg border border-[#E5E3DD] bg-[#FFFFFF] text-xs text-[#141414] placeholder:text-[#9A9891] focus:outline-none focus:border-[#8C7A5B]"
                          />
                        </div>

                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              soundEffects.playClick();
                              if (postalDraftZip.trim()) setZipCode(postalDraftZip.trim());
                              const resolvedBase =
                                postalDraftBase.trim() || postalSearchQuery.trim();
                              if (resolvedBase) setBaseAddress(resolvedBase);
                              setShowPostalLookup(false);
                            }}
                            className="px-3.5 py-1.5 rounded-lg bg-[#141414] hover:bg-[#2A2926] text-[#FAF9F6] text-[11px] font-bold transition-colors"
                          >
                            입력 주소 적용
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[#6E6D68] font-semibold mb-1">기본 주소</label>
                        <input
                          type="text"
                          value={baseAddress}
                          onChange={(e) => setBaseAddress(e.target.value)}
                          placeholder="도로명 또는 지번 주소 입력"
                          className="w-full px-3 py-2.5 rounded-lg border border-[#E5E3DD] bg-[#FFFFFF] text-[#141414] placeholder:text-[#9A9891] focus:outline-none focus:border-[#8C7A5B]"
                        />
                      </div>
                      <div>
                        <label className="block text-[#6E6D68] font-semibold mb-1">상세 주소</label>
                        <input
                          type="text"
                          value={detailAddress}
                          onChange={(e) => setDetailAddress(e.target.value)}
                          placeholder="상세 주소 입력"
                          className="w-full px-3 py-2.5 rounded-lg border border-[#E5E3DD] bg-[#FFFFFF] text-[#141414] placeholder:text-[#9A9891] focus:outline-none focus:border-[#8C7A5B]"
                        />
                      </div>
                    </div>
                  </div>
                </section>

                {/* 3. Delivery Request */}
                <section className="space-y-2 pt-4 border-t border-[#E5E3DD] text-xs">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#6E6D68]">
                    배송 요청사항
                  </label>
                  <select
                    value={deliveryPreset}
                    onChange={(e) => setDeliveryPreset(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg border border-[#E5E3DD] bg-[#FFFFFF] text-[#141414] focus:outline-none focus:border-[#8C7A5B]"
                  >
                    {DELIVERY_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  {deliveryPreset === '직접 입력' && (
                    <input
                      type="text"
                      value={customDeliveryNote}
                      onChange={(e) => setCustomDeliveryNote(e.target.value)}
                      placeholder="기사님께 전달할 배송 메모를 입력해 주세요"
                      className="w-full px-3 py-2.5 rounded-lg border border-[#E5E3DD] bg-[#FFFFFF] text-[#141414] focus:outline-none focus:border-[#8C7A5B]"
                    />
                  )}
                </section>

                {/* 4. Upgraded Payment Method Section (Card Registration + Detailed Methods) */}
                <section className="space-y-4 pt-4 border-t border-[#E5E3DD]">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#6E6D68] flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5 text-[#5C4D3C]" />
                      결제 수단 선택
                    </h4>
                    <span className="text-[11px] text-[#8C7A5B] font-medium">
                      SSL 암호화 안전 결제
                    </span>
                  </div>

                  {/* 4-Method Tabs */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    {[
                      { id: 'card', label: '신용/체크카드', icon: CreditCard },
                      { id: 'easy', label: '간편결제', icon: Wallet },
                      { id: 'bank', label: '가상계좌/입금', icon: Landmark },
                      { id: 'mobile', label: '휴대폰 결제', icon: Smartphone },
                    ].map((pm) => {
                      const IconComp = pm.icon;
                      const isActive = paymentMethod === pm.id;
                      return (
                        <button
                          key={pm.id}
                          type="button"
                          onClick={() => {
                            soundEffects.playClick();
                            setPaymentMethod(pm.id as 'card' | 'easy' | 'bank' | 'mobile');
                            setFormError(null);
                          }}
                          className={`py-2.5 px-2.5 rounded-xl border font-semibold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap ${
                            isActive
                              ? 'border-[#141414] bg-[#141414] text-[#FAF9F6]'
                              : 'border-[#E5E3DD] bg-[#FFFFFF] text-[#141414] hover:border-[#8C7A5B]'
                          }`}
                        >
                          <IconComp className={`w-3.5 h-3.5 ${isActive ? 'text-[#C4B395]' : 'text-[#6E6D68]'}`} />
                          <span>{pm.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Method 1: Credit/Debit Card + Saved Card Snippets + "+ 새 카드 등록하기" */}
                  {paymentMethod === 'card' && (
                    <div className="p-4 rounded-xl bg-[#F7F6F2] border border-[#E5E3DD] space-y-3.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#141414]">
                          등록된 결제 카드 ({savedCards.length})
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            soundEffects.playClick();
                            setIsCardFormOpen((prev) => !prev);
                            setCardFormError(null);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#8C7A5B]/50 bg-[#F3EFE8] hover:bg-[#EAE2D3] text-[#5C4D3C] text-[11px] font-bold transition-colors"
                        >
                          <Plus className="w-3 h-3" />
                          <span>{isCardFormOpen ? '등록 창 닫기' : '새 카드 등록하기'}</span>
                        </button>
                      </div>

                      {/* Registered Visual Card Snippets */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {savedCards.map((card) => {
                          const isSelected = selectedCard?.id === card.id;
                          const toneBg =
                            card.tone === 'bronze'
                              ? 'bg-gradient-to-br from-[#5C4D3C] via-[#463A2C] to-[#2B231B] text-[#FAF9F6]'
                              : card.tone === 'slate'
                                ? 'bg-gradient-to-br from-[#34363A] to-[#1D1E20] text-[#FAF9F6]'
                                : 'bg-gradient-to-br from-[#232220] to-[#141414] text-[#FAF9F6]';

                          return (
                            <div
                              key={card.id}
                              onClick={() => {
                                soundEffects.playClick();
                                setSelectedCardId(card.id);
                              }}
                              className={`relative rounded-xl p-3.5 cursor-pointer transition-all border ${
                                isSelected
                                  ? 'ring-2 ring-[#8C7A5B] border-[#8C7A5B] shadow-md'
                                  : 'border-[#302E2A] opacity-85 hover:opacity-100'
                              } ${toneBg}`}
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  {/* Metallic EMV Chip Icon */}
                                  <span
                                    aria-hidden="true"
                                    className="w-6 h-4 rounded-xs bg-gradient-to-br from-[#DECBA4] to-[#9E8861] border border-[#F3EFE8]/30 inline-block"
                                  />
                                  <span className="text-[11px] font-bold tracking-wide text-[#FAF9F6]">
                                    {card.issuer}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  {savedCards.length > 1 && (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleRemoveCard(card.id);
                                      }}
                                      className="p-1 rounded text-[#A8A49B] hover:text-[#FAF9F6]"
                                      aria-label={`${card.nickname} 삭제`}
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  )}
                                  {isSelected && (
                                    <span className="w-4 h-4 rounded-full bg-[#C4B395] text-[#141414] flex items-center justify-center">
                                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                                    </span>
                                  )}
                                </div>
                              </div>

                              <p className="mt-3 font-mono text-xs tracking-wider text-[#E5E3DD] tabular-nums">
                                {card.maskedNumber}
                              </p>

                              <div className="mt-2.5 flex items-center justify-between text-[10px] text-[#C4B395]">
                                <span className="truncate max-w-[130px] font-medium">
                                  {card.nickname}
                                </span>
                                <span className="font-mono tabular-nums">EXP {card.expiry}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Expandable New Card Registration Form */}
                      {isCardFormOpen && (
                        <div className="p-4 rounded-xl bg-[#FFFFFF] border border-[#DED6C6] space-y-3 animate-in fade-in duration-200">
                          <div className="flex items-center justify-between border-b border-[#E5E3DD] pb-2">
                            <span className="text-xs font-bold text-[#141414] flex items-center gap-1.5">
                              <Lock className="w-3.5 h-3.5 text-[#8C7A5B]" />
                              신규 신용/체크카드 등록
                            </span>
                            <span className="text-[10px] text-[#6E6D68]">1-Click 간편결제 등록</span>
                          </div>

                          {/* Card Issuer Pills */}
                          <div>
                            <label className="block text-[11px] font-semibold text-[#6E6D68] mb-1.5">
                              카드사 선택
                            </label>
                            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                              {CARD_ISSUERS.map((issuer) => (
                                <button
                                  key={issuer}
                                  type="button"
                                  onClick={() => {
                                    soundEffects.playClick();
                                    setNewCardIssuer(issuer);
                                  }}
                                  className={`py-1.5 px-1.5 rounded-lg border text-[11px] font-semibold transition-colors ${
                                    newCardIssuer === issuer
                                      ? 'bg-[#141414] text-[#FAF9F6] border-[#141414]'
                                      : 'bg-[#F7F6F2] text-[#141414] border-[#E5E3DD] hover:border-[#8C7A5B]'
                                  }`}
                                >
                                  {issuer.replace('카드', '')}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                            <div className="sm:col-span-2">
                              <label className="block text-[11px] font-semibold text-[#6E6D68] mb-1">
                                카드 번호 (16자리)
                              </label>
                              <input
                                type="text"
                                inputMode="numeric"
                                value={newCardNumber}
                                onChange={(e) => handleCardNumberChange(e.target.value)}
                                placeholder="0000-0000-0000-0000"
                                maxLength={19}
                                className="w-full px-3 py-2 rounded-lg border border-[#E5E3DD] bg-[#FAF9F6] font-mono text-xs text-[#141414] focus:outline-none focus:border-[#8C7A5B]"
                              />
                            </div>

                            <div>
                              <label className="block text-[11px] font-semibold text-[#6E6D68] mb-1">
                                유효기간 (MM/YY)
                              </label>
                              <input
                                type="text"
                                inputMode="numeric"
                                value={newCardExpiry}
                                onChange={(e) => handleExpiryChange(e.target.value)}
                                placeholder="MM/YY"
                                maxLength={5}
                                className="w-full px-3 py-2 rounded-lg border border-[#E5E3DD] bg-[#FAF9F6] font-mono text-xs text-[#141414] focus:outline-none focus:border-[#8C7A5B]"
                              />
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className="block text-[11px] font-semibold text-[#6E6D68] mb-1">
                                  CVC (3자리)
                                </label>
                                <input
                                  type="password"
                                  inputMode="numeric"
                                  value={newCardCvc}
                                  onChange={(e) => {
                                    setNewCardCvc(e.target.value.replace(/\D/g, '').slice(0, 3));
                                    setCardFormError(null);
                                  }}
                                  placeholder="•••"
                                  maxLength={3}
                                  className="w-full px-3 py-2 rounded-lg border border-[#E5E3DD] bg-[#FAF9F6] font-mono text-xs text-[#141414] focus:outline-none focus:border-[#8C7A5B]"
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] font-semibold text-[#6E6D68] mb-1">
                                  비밀번호 앞 2자리
                                </label>
                                <input
                                  type="password"
                                  inputMode="numeric"
                                  value={newCardPin2}
                                  onChange={(e) => {
                                    setNewCardPin2(e.target.value.replace(/\D/g, '').slice(0, 2));
                                    setCardFormError(null);
                                  }}
                                  placeholder="••"
                                  maxLength={2}
                                  className="w-full px-3 py-2 rounded-lg border border-[#E5E3DD] bg-[#FAF9F6] font-mono text-xs text-[#141414] focus:outline-none focus:border-[#8C7A5B]"
                                />
                              </div>
                            </div>

                            <div className="sm:col-span-2">
                              <label className="block text-[11px] font-semibold text-[#6E6D68] mb-1">
                                카드 별칭 (선택)
                              </label>
                              <input
                                type="text"
                                value={newCardNickname}
                                onChange={(e) => setNewCardNickname(e.target.value)}
                                placeholder={`예: ${newCardIssuer} 메인 결제용`}
                                maxLength={24}
                                className="w-full px-3 py-2 rounded-lg border border-[#E5E3DD] bg-[#FAF9F6] text-xs text-[#141414] focus:outline-none focus:border-[#8C7A5B]"
                              />
                            </div>
                          </div>

                          {cardFormError && (
                            <p className="text-[11px] font-semibold text-rose-700 flex items-center gap-1">
                              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                              <span>{cardFormError}</span>
                            </p>
                          )}

                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={handleSaveNewCard}
                              className="flex-1 py-2.5 px-4 rounded-lg bg-[#5C4D3C] hover:bg-[#493D2F] text-[#FAF9F6] text-xs font-bold transition-colors"
                            >
                              카드 등록 완료
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setIsCardFormOpen(false);
                                setCardFormError(null);
                              }}
                              className="py-2.5 px-3.5 rounded-lg border border-[#E5E3DD] bg-[#FAF9F6] text-xs font-semibold text-[#6E6D68] hover:text-[#141414]"
                            >
                              취소
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Installment Option */}
                      <div className="flex items-center justify-between gap-3 pt-1 text-xs">
                        <span className="font-semibold text-[#6E6D68] shrink-0">할부 개월</span>
                        <select
                          value={installment}
                          onChange={(e) => setInstallment(e.target.value)}
                          className="flex-1 max-w-xs px-3 py-2 rounded-lg border border-[#E5E3DD] bg-[#FFFFFF] text-[#141414] font-medium focus:outline-none focus:border-[#8C7A5B]"
                        >
                          {INSTALLMENT_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}

                  {/* Method 2: Detailed Simple Pay (KakaoPay, NaverPay, Toss Pay) */}
                  {paymentMethod === 'easy' && (
                    <div className="p-4 rounded-xl bg-[#F7F6F2] border border-[#E5E3DD] space-y-2.5">
                      <span className="text-xs font-bold text-[#141414] block">
                        간편결제 서비스 선택
                      </span>
                      <div className="space-y-2">
                        {EASY_PAY_PROVIDERS.map((provider) => {
                          const isSelected = easyPayProvider === provider.id;
                          return (
                            <button
                              key={provider.id}
                              type="button"
                              onClick={() => {
                                soundEffects.playClick();
                                setEasyPayProvider(provider.id);
                              }}
                              className={`w-full p-3 rounded-xl border text-left transition-all flex items-center justify-between gap-3 ${
                                isSelected
                                  ? 'border-[#141414] bg-[#FFFFFF] ring-1 ring-[#141414]'
                                  : 'border-[#E5E3DD] bg-[#FAF9F6] hover:border-[#8C7A5B]'
                              }`}
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <span
                                  className="px-2.5 py-1 rounded-md text-[11px] font-extrabold font-display tracking-tight shrink-0"
                                  style={{
                                    backgroundColor: provider.badgeBg,
                                    color: provider.badgeColor,
                                  }}
                                >
                                  {provider.badgeText}
                                </span>
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-[#141414]">{provider.name}</p>
                                  <p className="text-[11px] text-[#6E6D68] truncate">
                                    {provider.benefit}
                                  </p>
                                </div>
                              </div>
                              <span
                                className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                  isSelected
                                    ? 'bg-[#141414] border-[#141414] text-[#FAF9F6]'
                                    : 'border-[#D5D2CA]'
                                }`}
                              >
                                {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Method 3: Virtual Account / Bank Transfer */}
                  {paymentMethod === 'bank' && (
                    <div className="p-4 rounded-xl bg-[#F7F6F2] border border-[#E5E3DD] space-y-3 text-xs">
                      <div>
                        <label className="block font-bold text-[#141414] mb-1.5">
                          가상계좌 발급 은행 선택
                        </label>
                        <div className="grid grid-cols-3 gap-1.5">
                          {BANK_OPTIONS.map((bank) => (
                            <button
                              key={bank}
                              type="button"
                              onClick={() => {
                                soundEffects.playClick();
                                setSelectedBank(bank);
                              }}
                              className={`py-2 px-2 rounded-lg border font-semibold transition-colors ${
                                selectedBank === bank
                                  ? 'bg-[#141414] text-[#FAF9F6] border-[#141414]'
                                  : 'bg-[#FFFFFF] text-[#141414] border-[#E5E3DD] hover:border-[#8C7A5B]'
                              }`}
                            >
                              {bank}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block font-semibold text-[#6E6D68] mb-1">입금자명</label>
                        <input
                          type="text"
                          value={depositorName}
                          onChange={(e) => setDepositorName(e.target.value)}
                          placeholder="입금하시는 분 성함을 입력해 주세요"
                          className="w-full px-3 py-2 rounded-lg border border-[#E5E3DD] bg-[#FFFFFF] text-[#141414] placeholder:text-[#9A9891] focus:outline-none focus:border-[#8C7A5B]"
                        />
                      </div>

                      <div className="space-y-2 pt-1 border-t border-[#E5E3DD]">
                        <label className="block font-semibold text-[#6E6D68]">현금영수증 발급</label>
                        <div className="grid grid-cols-3 gap-1.5">
                          {[
                            { id: 'personal', label: '개인소득공제' },
                            { id: 'business', label: '사업자지출증빙' },
                            { id: 'none', label: '신청 안함' },
                          ].map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() =>
                                setCashReceiptType(opt.id as 'none' | 'personal' | 'business')
                              }
                              className={`py-1.5 px-2 rounded-lg border text-[11px] font-semibold transition-colors ${
                                cashReceiptType === opt.id
                                  ? 'bg-[#F3EFE8] border-[#8C7A5B] text-[#5C4D3C]'
                                  : 'bg-[#FFFFFF] border-[#E5E3DD] text-[#6E6D68]'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                        {cashReceiptType !== 'none' && (
                          <input
                            type="text"
                            value={cashReceiptNumber}
                            onChange={(e) => setCashReceiptNumber(e.target.value)}
                            placeholder={
                              cashReceiptType === 'personal'
                                ? '휴대폰 번호 입력 (예: 010-0000-0000)'
                                : '사업자등록번호 10자리 입력'
                            }
                            className="w-full px-3 py-2 rounded-lg border border-[#E5E3DD] bg-[#FFFFFF] font-mono text-xs text-[#141414] focus:outline-none focus:border-[#8C7A5B]"
                          />
                        )}
                      </div>

                      <p className="text-[11px] text-[#6E6D68]">
                        주문 완료 시 전용 1회용 가상계좌가 발급되며 24시간 이내 입금 시 자동 확인됩니다.
                      </p>
                    </div>
                  )}

                  {/* Method 4: Mobile Carrier Payment */}
                  {paymentMethod === 'mobile' && (
                    <div className="p-4 rounded-xl bg-[#F7F6F2] border border-[#E5E3DD] space-y-3 text-xs">
                      <div>
                        <label className="block font-bold text-[#141414] mb-1.5">통신사 선택</label>
                        <div className="grid grid-cols-4 gap-1.5">
                          {MOBILE_CARRIERS.map((carrier) => (
                            <button
                              key={carrier}
                              type="button"
                              onClick={() => {
                                soundEffects.playClick();
                                setMobileCarrier(carrier);
                              }}
                              className={`py-2 px-2 rounded-lg border font-semibold transition-colors ${
                                mobileCarrier === carrier
                                  ? 'bg-[#141414] text-[#FAF9F6] border-[#141414]'
                                  : 'bg-[#FFFFFF] text-[#141414] border-[#E5E3DD] hover:border-[#8C7A5B]'
                              }`}
                            >
                              {carrier}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block font-semibold text-[#6E6D68] mb-1">
                          결제 휴대폰 번호
                        </label>
                        <input
                          type="tel"
                          value={mobilePhone}
                          onChange={(e) => setMobilePhone(e.target.value)}
                          placeholder="010-0000-0000"
                          className="w-full px-3 py-2 rounded-lg border border-[#E5E3DD] bg-[#FFFFFF] font-mono text-[#141414] focus:outline-none focus:border-[#8C7A5B]"
                        />
                      </div>

                      <p className="text-[11px] text-[#6E6D68]">
                        결제 금액은 당월 {mobileCarrier} 통신 요금에 합산 청구되며 별도 수수료가 없습니다.
                      </p>
                    </div>
                  )}
                </section>
              </div>

              {/* Right Column: Coupon, Editorial Benefit Draw & Final Summary */}
              <div className="lg:col-span-5 space-y-5">
                {/* 5. Discount Coupon & Editorial Benefit Draw */}
                <div className="p-4 rounded-xl bg-[#F7F6F2] border border-[#E5E3DD] space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#141414] flex items-center gap-1.5">
                      <Ticket className="w-3.5 h-3.5 text-[#8C7A5B]" />
                      할인 쿠폰 적용
                    </h4>
                  </div>

                  {/* Coupon Code Input */}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="쿠폰 코드 입력 (예: URBAN10)"
                      className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-[#E5E3DD] bg-[#FFFFFF] text-xs text-[#141414] focus:outline-none focus:border-[#8C7A5B] uppercase font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => handleApplyCouponCode()}
                      className="px-3.5 py-2 rounded-lg bg-[#141414] text-[#FAF9F6] text-xs font-bold hover:bg-[#2A2926] shrink-0"
                    >
                      적용
                    </button>
                  </div>

                  {/* Quick Hint Chips */}
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="text-[#6E6D68]">사용 가능 코드:</span>
                    {Object.keys(PROMO_CODES).map((code) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => handleApplyCouponCode(code)}
                        className={`px-2 py-0.5 rounded border font-mono transition-colors ${
                          appliedPromoCode === code
                            ? 'bg-[#5C4D3C] text-[#FAF9F6] border-[#5C4D3C]'
                            : 'bg-[#FFFFFF] text-[#141414] border-[#E5E3DD] hover:border-[#8C7A5B]'
                        }`}
                      >
                        {code}
                      </button>
                    ))}
                  </div>

                  {couponFeedback && (
                    <p
                      className={`text-[11px] font-medium ${
                        couponFeedback.type === 'success' ? 'text-[#5C4D3C]' : 'text-rose-700'
                      }`}
                    >
                      {couponFeedback.message}
                    </p>
                  )}

                  {/* Integrated Editorial Benefit Raffle */}
                  <div className="pt-3 border-t border-[#E5E3DD]">
                    <div className="flex items-center justify-between mb-2.5">
                      <div>
                        <span className="text-[10px] font-display font-semibold text-[#8C7A5B] tracking-[0.12em] uppercase block">
                          26SS SEASON BENEFIT DRAW
                        </span>
                        <span className="text-xs font-bold text-[#141414]">
                          어반 실루엣 시크릿 혜택 추첨
                        </span>
                      </div>
                      <span className="font-serif-editorial italic text-xs text-[#5C4D3C] tabular-nums">
                        Max ₩10,000 Off
                      </span>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#FFFFFF] border border-[#E5E3DD]">
                      <LuxuryRouletteWheel
                        compact
                        initialResult={checkoutCoupon}
                        spinButtonLabel="시크릿 혜택 추첨하기"
                        onSpinStart={() => setIsSpinningRoulette(true)}
                        onSpinComplete={(won) => {
                          setIsSpinningRoulette(false);
                          setCheckoutCoupon(won);
                          onCouponChange?.(won);
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Final Price Summary Breakdown */}
                <div className="p-4 rounded-xl bg-[#FFFFFF] border border-[#E5E3DD] space-y-2 text-xs tabular-nums">
                  <div className="flex justify-between text-[#6E6D68]">
                    <span>상품 정상가 합계</span>
                    <span className="text-[#141414] font-medium">
                      ₩{originalSubtotal.toLocaleString()}
                    </span>
                  </div>
                  {productSaleDiscount > 0 && (
                    <div className="flex justify-between text-[#6E6D68]">
                      <span>시즌 기본 할인</span>
                      <span className="text-[#141414] font-medium">
                        -{productSaleDiscount.toLocaleString()}원
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#6E6D68]">
                    <span>배송비</span>
                    <span className="text-[#141414] font-medium">무료배송 (0원)</span>
                  </div>
                  {promoDiscount > 0 && (
                    <div className="flex justify-between text-[#8C7A5B] font-medium">
                      <span>프로모션 코드 ({appliedPromoCode})</span>
                      <span>-{promoDiscount.toLocaleString()}원</span>
                    </div>
                  )}
                  {rouletteDiscount > 0 && (
                    <div className="flex justify-between text-[#8C7A5B] font-semibold">
                      <span>시크릿 혜택 (룰렛) 할인</span>
                      <span>-{rouletteDiscount.toLocaleString()}원</span>
                    </div>
                  )}
                  <div className="pt-2.5 border-t border-[#E5E3DD] space-y-1">
                    <div className="flex justify-between items-baseline">
                      <span className="text-sm font-bold text-[#141414]">최종 결제 금액</span>
                      <span className="text-xl font-extrabold font-display text-[#5C4D3C]">
                        ₩{finalAmount.toLocaleString()}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#6E6D68] text-right truncate">
                      {getPaymentDetailSummary()}
                    </p>
                  </div>
                </div>

                {formError && (
                  <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleCompletePayment}
                  disabled={isSpinningRoulette}
                  className="w-full py-3.5 px-5 rounded-xl bg-[#141414] hover:bg-[#2A2926] disabled:opacity-60 text-[#FAF9F6] font-bold text-sm transition-all tabular-nums active:scale-[0.99]"
                >
                  {totalDiscount > 0
                    ? `할인가 ${finalAmount.toLocaleString()}원 구매하기`
                    : `${finalAmount.toLocaleString()}원 구매하기`}
                </button>

                <div className="flex items-center justify-center gap-4 text-[11px] text-[#6E6D68]">
                  <span className="flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5 text-[#8C7A5B]" /> 오늘 출발 무료배송
                  </span>
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#8C7A5B]" /> 안전 결제 보장
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
