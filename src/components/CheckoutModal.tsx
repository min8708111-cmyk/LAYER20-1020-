import React, { useState, useEffect } from 'react';
import {
  X,
  MapPin,
  Ticket,
  Sparkles,
  CheckCircle2,
  CreditCard,
  Truck,
  ShieldCheck,
  AlertCircle,
  Search,
  ChevronRight,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Product, ColorOption, RouletteOption } from '../data/clothesData';
import { OrderRecord } from '../types/order';
import { soundEffects } from '../utils/soundEffects';

export interface CheckoutItem {
  id: string;
  product: Product;
  color: ColorOption;
  size: string;
  quantity: number;
}

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CheckoutItem[];
  activeCoupon: RouletteOption | null;
  onOpenRouletteForCheckout: (product: Product, color: ColorOption, size: string) => void;
  onOrderComplete: (order: OrderRecord, clearedFromCart: boolean) => void;
  isCartCheckout: boolean;
}

const DELIVERY_OPTIONS = [
  '문 앞에 놓아주세요',
  '경비실에 맡겨주세요',
  '배송 전 연락 부탁드립니다',
  '무인 택배함에 넣어주세요',
  '직접 입력',
];

const ADDRESS_PRESETS = [
  { zip: '06035', base: '서울특별시 강남구 도산대로 13길 22', detail: '3층' },
  { zip: '04054', base: '서울특별시 마포구 와우산로 21길 19', detail: '201호' },
  { zip: '04778', base: '서울특별시 성동구 연무장길 45', detail: '101동 1204호' },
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
  onOpenRouletteForCheckout,
  onOrderComplete,
  isCartCheckout,
}) => {
  const [localItems, setLocalItems] = useState<CheckoutItem[]>(items);

  // Customer & Shipping Address State
  const [recipientName, setRecipientName] = useState('김도현');
  const [recipientPhone, setRecipientPhone] = useState('010-4821-9034');
  const [zipCode, setZipCode] = useState('04778');
  const [baseAddress, setBaseAddress] = useState('서울특별시 성동구 연무장길 45');
  const [detailAddress, setDetailAddress] = useState('101동 1204호');
  const [showAddressPresets, setShowAddressPresets] = useState(false);

  // Delivery Request State
  const [deliveryPreset, setDeliveryPreset] = useState(DELIVERY_OPTIONS[0]);
  const [customDeliveryNote, setCustomDeliveryNote] = useState('');

  // Discount Coupon Code State
  const [couponInput, setCouponInput] = useState('');
  const [appliedPromoCode, setAppliedPromoCode] = useState<string | null>(null);
  const [couponFeedback, setCouponFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Payment State
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'easy' | 'bank'>('card');
  const [formError, setFormError] = useState<string | null>(null);
  const [orderCompleted, setOrderCompleted] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');

  useEffect(() => {
    if (isOpen) {
      setLocalItems(items);
      setOrderCompleted(false);
      setFormError(null);
    }
  }, [isOpen, items]);

  if (!isOpen || localItems.length === 0) return null;

  const subtotal = localItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  let promoDiscount = 0;
  if (appliedPromoCode && PROMO_CODES[appliedPromoCode]) {
    const promo = PROMO_CODES[appliedPromoCode];
    promoDiscount =
      promo.type === 'percent' ? Math.round((subtotal * promo.value) / 100) : promo.value;
  }

  const rouletteDiscount = activeCoupon?.discount || 0;
  const totalDiscount = Math.min(subtotal, promoDiscount + rouletteDiscount);
  const finalAmount = Math.max(0, subtotal - totalDiscount);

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

  const formatTimestamp = (date: Date) => {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())} ${pad(
      date.getHours()
    )}:${pad(date.getMinutes())}`;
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

    setFormError(null);
    soundEffects.playWinFanfare(true);
    confetti({
      particleCount: 90,
      spread: 75,
      origin: { y: 0.5 },
      colors: ['#2563EB', '#171717', '#60A5FA', '#E5E5E5'],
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/55 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl bg-white border border-neutral-200 rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col text-neutral-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 bg-white">
          <div className="flex items-center gap-2.5">
            <CreditCard className="w-5 h-5 text-neutral-900" />
            <div>
              <span className="text-[10px] font-bold tracking-widest uppercase text-blue-600">
                URBAN SILHOUETTE CHECKOUT
              </span>
              <h3 className="text-base sm:text-lg font-bold text-neutral-900">
                {orderCompleted ? '주문 및 결제 완료' : '주문서 작성 및 결제'}
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-neutral-900 rounded-lg hover:bg-neutral-100 transition-colors"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {orderCompleted ? (
            <div className="py-8 max-w-md mx-auto text-center space-y-5">
              <div className="w-16 h-16 rounded-full bg-blue-50 text-blue-600 border border-blue-200 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <div>
                <h4 className="text-xl font-bold text-neutral-900">주문이 정상적으로 완료되었습니다</h4>
                <p className="text-xs text-neutral-500 mt-1.5">
                  주문번호 <span className="font-mono font-bold text-neutral-900">{orderNumber}</span>
                </p>
              </div>

              <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 text-left text-xs space-y-2.5">
                <div className="flex justify-between">
                  <span className="text-neutral-500">받는 분</span>
                  <span className="font-semibold text-neutral-900">
                    {recipientName} ({recipientPhone})
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-neutral-500 shrink-0">배송지</span>
                  <span className="font-medium text-neutral-900 text-right">
                    [{zipCode}] {baseAddress} {detailAddress}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-neutral-500 shrink-0">배송 요청사항</span>
                  <span className="text-neutral-800 text-right">{effectiveDeliveryNote}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">총 할인 금액</span>
                  <span className="text-blue-600 font-bold tabular-nums">
                    -{totalDiscount.toLocaleString()}원
                  </span>
                </div>
                <div className="pt-2.5 border-t border-neutral-200 flex justify-between text-sm font-bold text-neutral-900 tabular-nums">
                  <span>최종 결제 금액</span>
                  <span className="text-blue-600">₩{finalAmount.toLocaleString()}</span>
                </div>
              </div>

              <button
                onClick={onClose}
                className="w-full py-3.5 rounded-xl bg-neutral-900 text-white font-bold text-sm hover:bg-neutral-800 transition-colors"
              >
                쇼핑 계속하기
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Form Column */}
              <div className="lg:col-span-7 space-y-6">
                {/* 1. Order Products */}
                <section className="space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                    주문 상품 ({localItems.length})
                  </h4>
                  <div className="space-y-2">
                    {localItems.map((item) => (
                      <div
                        key={item.id}
                        className="p-3 bg-neutral-50 rounded-xl border border-neutral-200 flex items-center gap-3"
                      >
                        <img
                          src={item.product.colorImages?.[item.color.name] || item.product.image}
                          alt={`${item.product.name} - ${item.color.name}`}
                          className="w-14 h-16 object-contain p-1 rounded-lg border border-neutral-200 bg-white shrink-0"
                          referrerPolicy="no-referrer"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-[11px] font-semibold text-neutral-500 uppercase">
                            {item.product.brand}
                          </p>
                          <p className="text-xs font-bold text-neutral-900 truncate">
                            {item.product.name}
                          </p>
                          <div className="flex items-center gap-2 mt-1 text-[11px] text-neutral-600">
                            <span className="inline-flex items-center gap-1">
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-neutral-300"
                                style={{ backgroundColor: item.color.hex }}
                              />
                              {item.color.name}
                            </span>
                            <span>·</span>
                            <span>사이즈 {item.size}</span>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1.5 shrink-0">
                          <span className="text-xs font-bold text-neutral-900 tabular-nums">
                            ₩{(item.product.price * item.quantity).toLocaleString()}
                          </span>
                          {!isCartCheckout && (
                            <div className="flex items-center border border-neutral-200 rounded-md bg-white text-xs">
                              <button
                                type="button"
                                onClick={() => handleUpdateQty(item.id, -1)}
                                className="px-2 py-0.5 text-neutral-600 hover:text-neutral-900"
                              >
                                -
                              </button>
                              <span className="px-2 font-semibold tabular-nums">{item.quantity}</span>
                              <button
                                type="button"
                                onClick={() => handleUpdateQty(item.id, 1)}
                                className="px-2 py-0.5 text-neutral-600 hover:text-neutral-900"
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
                <section className="space-y-3 pt-2 border-t border-neutral-200">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-500 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-neutral-900" />
                      배송지 정보
                    </h4>
                    <button
                      type="button"
                      onClick={() => setShowAddressPresets(!showAddressPresets)}
                      className="text-[11px] font-semibold text-blue-600 hover:underline flex items-center gap-1"
                    >
                      <Search className="w-3 h-3" />
                      <span>자주 쓰는 주소 선택</span>
                    </button>
                  </div>

                  {showAddressPresets && (
                    <div className="p-2.5 rounded-xl bg-blue-50/70 border border-blue-200 space-y-1.5">
                      <p className="text-[11px] font-semibold text-blue-900">저장된 배송지 빠르게 입력</p>
                      {ADDRESS_PRESETS.map((preset) => (
                        <button
                          key={preset.zip}
                          type="button"
                          onClick={() => {
                            soundEffects.playClick();
                            setZipCode(preset.zip);
                            setBaseAddress(preset.base);
                            setDetailAddress(preset.detail);
                            setShowAddressPresets(false);
                          }}
                          className="w-full text-left p-2 rounded-lg bg-white border border-blue-100 hover:border-blue-400 text-xs flex items-center justify-between transition-colors"
                        >
                          <span>
                            <strong className="font-mono text-blue-700 mr-1.5">[{preset.zip}]</strong>
                            {preset.base} {preset.detail}
                          </span>
                          <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block text-neutral-600 font-semibold mb-1">받는 분</label>
                      <input
                        type="text"
                        value={recipientName}
                        onChange={(e) => setRecipientName(e.target.value)}
                        placeholder="이름 입력"
                        className="w-full px-3 py-2.5 rounded-lg border border-neutral-300 bg-white text-neutral-900 focus:outline-none focus:border-neutral-900"
                      />
                    </div>
                    <div>
                      <label className="block text-neutral-600 font-semibold mb-1">연락처</label>
                      <input
                        type="tel"
                        value={recipientPhone}
                        onChange={(e) => setRecipientPhone(e.target.value)}
                        placeholder="010-0000-0000"
                        className="w-full px-3 py-2.5 rounded-lg border border-neutral-300 bg-white text-neutral-900 focus:outline-none focus:border-neutral-900 font-mono"
                      />
                    </div>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex gap-2">
                      <div className="w-32">
                        <label className="block text-neutral-600 font-semibold mb-1">우편번호</label>
                        <input
                          type="text"
                          value={zipCode}
                          onChange={(e) => setZipCode(e.target.value)}
                          placeholder="00000"
                          className="w-full px-3 py-2.5 rounded-lg border border-neutral-300 bg-white text-neutral-900 focus:outline-none focus:border-neutral-900 font-mono"
                        />
                      </div>
                      <div className="flex-1 flex items-end">
                        <button
                          type="button"
                          onClick={() => setShowAddressPresets(!showAddressPresets)}
                          className="px-4 py-2.5 rounded-lg border border-neutral-300 bg-neutral-50 hover:bg-neutral-100 text-neutral-800 font-semibold transition-colors whitespace-nowrap"
                        >
                          우편번호 찾기
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-neutral-600 font-semibold mb-1">기본 주소</label>
                      <input
                        type="text"
                        value={baseAddress}
                        onChange={(e) => setBaseAddress(e.target.value)}
                        placeholder="도로명 또는 지번 주소"
                        className="w-full px-3 py-2.5 rounded-lg border border-neutral-300 bg-white text-neutral-900 focus:outline-none focus:border-neutral-900"
                      />
                    </div>

                    <div>
                      <label className="block text-neutral-600 font-semibold mb-1">상세 주소</label>
                      <input
                        type="text"
                        value={detailAddress}
                        onChange={(e) => setDetailAddress(e.target.value)}
                        placeholder="동 / 호수 입력"
                        className="w-full px-3 py-2.5 rounded-lg border border-neutral-300 bg-white text-neutral-900 focus:outline-none focus:border-neutral-900"
                      />
                    </div>
                  </div>
                </section>

                {/* 3. Delivery Request */}
                <section className="space-y-2 pt-2 border-t border-neutral-200 text-xs">
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500">
                    배송 요청사항
                  </label>
                  <select
                    value={deliveryPreset}
                    onChange={(e) => setDeliveryPreset(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg border border-neutral-300 bg-white text-neutral-900 focus:outline-none focus:border-neutral-900"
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
                      className="w-full px-3 py-2.5 rounded-lg border border-neutral-300 bg-white text-neutral-900 focus:outline-none focus:border-neutral-900"
                    />
                  )}
                </section>
              </div>

              {/* Right Column: Coupon, Roulette & Payment Summary */}
              <div className="lg:col-span-5 space-y-5">
                {/* 4. Discount Coupon & Roulette */}
                <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-700 flex items-center gap-1.5">
                      <Ticket className="w-3.5 h-3.5 text-blue-600" />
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
                      className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-neutral-300 bg-white text-xs text-neutral-900 focus:outline-none focus:border-neutral-900 uppercase font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => handleApplyCouponCode()}
                      className="px-3.5 py-2 rounded-lg bg-neutral-900 text-white text-xs font-bold hover:bg-neutral-800 shrink-0"
                    >
                      적용
                    </button>
                  </div>

                  {/* Quick Hint Chips */}
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="text-neutral-500">사용 가능 코드:</span>
                    {Object.keys(PROMO_CODES).map((code) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => handleApplyCouponCode(code)}
                        className={`px-2 py-0.5 rounded border font-mono transition-colors ${
                          appliedPromoCode === code
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-white text-neutral-700 border-neutral-300 hover:border-neutral-900'
                        }`}
                      >
                        {code}
                      </button>
                    ))}
                  </div>

                  {couponFeedback && (
                    <p
                      className={`text-[11px] font-medium ${
                        couponFeedback.type === 'success' ? 'text-blue-600' : 'text-rose-600'
                      }`}
                    >
                      {couponFeedback.message}
                    </p>
                  )}

                  {/* Roulette Voucher Integration */}
                  <div className="pt-2.5 border-t border-neutral-200">
                    {activeCoupon && activeCoupon.discount > 0 ? (
                      <div className="p-2.5 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-between text-xs">
                        <div>
                          <p className="font-bold text-blue-900">럭키 룰렛 바우처 적용됨</p>
                          <p className="text-[11px] text-blue-700">{activeCoupon.badge}</p>
                        </div>
                        <span className="font-bold text-blue-600 tabular-nums">
                          -{activeCoupon.discount.toLocaleString()}원
                        </span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          const first = localItems[0];
                          onOpenRouletteForCheckout(first.product, first.color, first.size);
                        }}
                        className="w-full py-2.5 px-3 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>럭키 룰렛 돌리고 최대 1만원 추가 할인</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* 5. Payment Method */}
                <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-700">
                    결제 수단
                  </h4>
                  <div className="grid grid-cols-3 gap-1.5 text-xs">
                    {[
                      { id: 'card', label: '신용/체크카드' },
                      { id: 'easy', label: '간편결제' },
                      { id: 'bank', label: '계좌이체' },
                    ].map((pm) => (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => {
                          soundEffects.playClick();
                          setPaymentMethod(pm.id as 'card' | 'easy' | 'bank');
                        }}
                        className={`py-2 px-2 rounded-lg border font-semibold transition-all ${
                          paymentMethod === pm.id
                            ? 'border-neutral-900 bg-neutral-900 text-white'
                            : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400'
                        }`}
                      >
                        {pm.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Final Price Summary */}
                <div className="p-4 rounded-xl bg-white border border-neutral-200 space-y-2 text-xs tabular-nums">
                  <div className="flex justify-between text-neutral-500">
                    <span>상품 합계</span>
                    <span className="text-neutral-900 font-medium">₩{subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-neutral-500">
                    <span>배송비</span>
                    <span className="text-neutral-900 font-medium">무료배송 (0원)</span>
                  </div>
                  {promoDiscount > 0 && (
                    <div className="flex justify-between text-blue-600 font-medium">
                      <span>프로모션 코드 ({appliedPromoCode})</span>
                      <span>-{promoDiscount.toLocaleString()}원</span>
                    </div>
                  )}
                  {rouletteDiscount > 0 && (
                    <div className="flex justify-between text-blue-600 font-medium">
                      <span>럭키 룰렛 즉시 할인</span>
                      <span>-{rouletteDiscount.toLocaleString()}원</span>
                    </div>
                  )}
                  <div className="pt-2.5 border-t border-neutral-200 flex justify-between items-baseline">
                    <span className="text-sm font-bold text-neutral-900">최종 결제 금액</span>
                    <span className="text-xl font-extrabold font-display text-blue-600">
                      ₩{finalAmount.toLocaleString()}
                    </span>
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
                  className="w-full py-3.5 px-5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-sm transition-colors shadow-sm"
                >
                  ₩{finalAmount.toLocaleString()} 결제 완료하기
                </button>

                <div className="flex items-center justify-center gap-4 text-[11px] text-neutral-400">
                  <span className="flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5" /> 오늘 출발 무료배송
                  </span>
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> 안전 결제 보장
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
