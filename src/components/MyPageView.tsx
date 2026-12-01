import React from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  MapPin,
  Package,
  RefreshCw,
  ShoppingBag,
  Truck,
  X,
} from 'lucide-react';
import { DELIVERY_STEPS, DeliveryStepIndex, OrderRecord } from '../types/order';
import { Product } from '../data/clothesData';
import { soundEffects } from '../utils/soundEffects';

interface MyPageViewProps {
  orders: OrderRecord[];
  justPaidOrderNumber: string | null;
  onDismissJustPaid: () => void;
  onBackToShop: () => void;
  onAdvanceDeliveryStep: (orderNumber: string) => void;
  onOpenProductDetail: (product: Product) => void;
}

const PAYMENT_METHOD_LABEL: Record<OrderRecord['paymentMethod'], string> = {
  card: '신용/체크카드',
  easy: '간편결제',
  bank: '계좌이체',
};

export const MyPageView: React.FC<MyPageViewProps> = ({
  orders,
  justPaidOrderNumber,
  onDismissJustPaid,
  onBackToShop,
  onAdvanceDeliveryStep,
  onOpenProductDetail,
}) => {
  const latestPaidOrder = justPaidOrderNumber
    ? orders.find((o) => o.orderNumber === justPaidOrderNumber)
    : null;

  const totalSpent = orders.reduce((sum, o) => sum + o.finalAmount, 0);
  const inTransitCount = orders.filter((o) => o.currentStep < 3).length;
  const deliveredCount = orders.filter((o) => o.currentStep === 3).length;

  return (
    <section
      aria-label="마이페이지 주문 및 배송 조회"
      className="flex-1 bg-neutral-50/60 py-8 sm:py-12"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Breadcrumb & Title Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-neutral-200">
          <div>
            <button
              type="button"
              onClick={() => {
                soundEffects.playClick();
                onBackToShop();
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-neutral-900 transition-colors mb-3"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>스토어로 돌아가기</span>
            </button>
            <h1 className="text-2xl sm:text-3xl font-black font-display tracking-tight text-neutral-900">
              마이페이지
            </h1>
            <p className="text-xs sm:text-sm text-neutral-500 mt-1">
              구매 내역 확인 및 실시간 4단계 배송 추적 현황
            </p>
          </div>

          {/* Summary KPI Strip (unboxed clean typographic metrics) */}
          <div className="flex items-center gap-6 sm:gap-8 text-xs tabular-nums">
            <div>
              <span className="text-neutral-500 block">전체 주문</span>
              <span className="text-lg font-extrabold text-neutral-900">{orders.length}건</span>
            </div>
            <div className="h-7 w-px bg-neutral-200" />
            <div>
              <span className="text-neutral-500 block">배송 진행중</span>
              <span className="text-lg font-extrabold text-blue-600">{inTransitCount}건</span>
            </div>
            <div className="h-7 w-px bg-neutral-200" />
            <div>
              <span className="text-neutral-500 block">배송 완료</span>
              <span className="text-lg font-extrabold text-neutral-900">{deliveredCount}건</span>
            </div>
            <div className="h-7 w-px bg-neutral-200 hidden sm:block" />
            <div className="hidden sm:block">
              <span className="text-neutral-500 block">누적 결제액</span>
              <span className="text-lg font-extrabold text-neutral-900">
                ₩{totalSpent.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Post-Payment Confirmation Banner */}
        {latestPaidOrder && (
          <div
            role="status"
            className="rounded-2xl border border-blue-200 bg-white p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-blue-600 font-bold">
                  <span>Payment Successful</span>
                  <span aria-hidden="true">·</span>
                  <span>주문번호 {latestPaidOrder.orderNumber}</span>
                </div>
                <h2 className="text-base sm:text-lg font-bold text-neutral-900">
                  결제가 성공적으로 완료되었습니다
                </h2>
                <p className="text-xs text-neutral-600 leading-relaxed tabular-nums">
                  {latestPaidOrder.recipientName}님 주문(₩
                  {latestPaidOrder.finalAmount.toLocaleString()})이 정상 접수되어{' '}
                  <strong className="text-neutral-900">
                    {DELIVERY_STEPS[latestPaidOrder.currentStep].label}
                  </strong>{' '}
                  단계가 시작되었습니다.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onDismissJustPaid}
              className="self-end sm:self-center p-1.5 text-neutral-400 hover:text-neutral-900 rounded-lg hover:bg-neutral-100 transition-colors"
              aria-label="결제 완료 알림 닫기"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Order History & Delivery Tracking List */}
        {orders.length === 0 ? (
          <div className="rounded-2xl border border-neutral-200 bg-white py-20 px-6 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-neutral-100 text-neutral-500 flex items-center justify-center mx-auto">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-neutral-900">아직 완료된 주문 내역이 없습니다</h2>
              <p className="text-xs sm:text-sm text-neutral-500">
                마음에 드는 아이템을 결제하시면 이곳에서 구매 내역과 4단계 실시간 배송 추적을 확인하실 수 있습니다.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEffects.playClick();
                onBackToShop();
              }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs sm:text-sm font-bold transition-colors"
            >
              <span>컬렉션 둘러보기</span>
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => {
              const currentMeta = DELIVERY_STEPS[order.currentStep];
              const isDelivered = order.currentStep === 3;

              return (
                <article
                  key={order.orderNumber}
                  className="rounded-2xl border border-neutral-200 bg-white overflow-hidden"
                >
                  {/* Order Top Metadata Strip */}
                  <div className="px-5 sm:px-6 py-4 bg-neutral-50/80 border-b border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-600 tabular-nums">
                      <span className="font-mono font-bold text-neutral-900 text-sm">
                        {order.orderNumber}
                      </span>
                      <span aria-hidden="true" className="text-neutral-300">
                        ·
                      </span>
                      <span>결제일시 {order.orderedAt}</span>
                      <span aria-hidden="true" className="text-neutral-300">
                        ·
                      </span>
                      <span>{PAYMENT_METHOD_LABEL[order.paymentMethod]}</span>
                    </div>

                    <div className="flex items-center gap-3 tabular-nums">
                      {order.totalDiscount > 0 && (
                        <span className="text-xs text-neutral-500">
                          할인 적용 -₩{order.totalDiscount.toLocaleString()}
                        </span>
                      )}
                      <span className="text-base font-extrabold text-neutral-900">
                        ₩{order.finalAmount.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Delivery Progress Tracker (4 Standard Steps) */}
                  <div className="px-5 sm:px-6 py-6 border-b border-neutral-200 space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <Truck
                          className={`w-4 h-4 shrink-0 ${
                            isDelivered ? 'text-neutral-900' : 'text-blue-600'
                          }`}
                        />
                        <div className="text-xs sm:text-sm">
                          <span className="font-bold text-neutral-900">{currentMeta.label}</span>
                          <span className="text-neutral-400 mx-1.5">/</span>
                          <span className="text-neutral-500 text-xs">{currentMeta.englishLabel}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-600 tabular-nums">
                        <span>
                          {order.courierName} · 송장{' '}
                          <strong className="font-mono text-neutral-900">
                            {order.trackingNumber}
                          </strong>
                        </span>
                        {!isDelivered && (
                          <button
                            type="button"
                            onClick={() => {
                              soundEffects.playClick();
                              onAdvanceDeliveryStep(order.orderNumber);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-300 bg-white hover:border-neutral-900 text-neutral-800 text-[11px] font-semibold transition-colors whitespace-nowrap"
                          >
                            <RefreshCw className="w-3 h-3" />
                            <span>배송 단계 업데이트</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Horizontal 4-Step Visual Progress Bar */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-1">
                      {DELIVERY_STEPS.map((step) => {
                        const isCompleted = order.currentStep > step.index;
                        const isCurrent = order.currentStep === step.index;
                        const isReached = order.currentStep >= step.index;
                        const timestamp = order.stepTimestamps[step.index];

                        return (
                          <div key={step.index} className="relative flex flex-col gap-2">
                            {/* Connector Bar + Node */}
                            <div className="flex items-center gap-2">
                              <div
                                className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 transition-colors tabular-nums ${
                                  isCurrent
                                    ? 'bg-blue-600 text-white ring-4 ring-blue-50'
                                    : isCompleted
                                      ? 'bg-neutral-900 text-white'
                                      : 'bg-neutral-100 text-neutral-400 border border-neutral-200'
                                }`}
                              >
                                {isCompleted || (isCurrent && isDelivered) ? (
                                  <Check className="w-3.5 h-3.5" />
                                ) : (
                                  step.index + 1
                                )}
                              </div>
                              <div
                                className={`h-0.5 flex-1 rounded-full transition-colors ${
                                  isReached ? 'bg-neutral-900' : 'bg-neutral-200'
                                }`}
                              />
                            </div>

                            {/* Step Labels & Timestamp */}
                            <div className="pr-2">
                              <p
                                className={`text-xs font-bold ${
                                  isCurrent
                                    ? 'text-blue-600'
                                    : isReached
                                      ? 'text-neutral-900'
                                      : 'text-neutral-400'
                                }`}
                              >
                                {step.label}
                              </p>
                              <p className="text-[11px] text-neutral-400 mt-0.5">
                                {step.englishLabel}
                              </p>
                              <p className="text-[11px] font-mono text-neutral-500 mt-1 tabular-nums">
                                {timestamp || '대기 중'}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Latest Courier Detail & Shipping Address Row */}
                    <div className="pt-4 border-t border-neutral-100 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="space-y-1">
                        <span className="text-neutral-500 font-semibold flex items-center gap-1.5">
                          <Package className="w-3.5 h-3.5 text-neutral-700" />
                          <span>최근 배송 상세 내역</span>
                        </span>
                        <p className="text-neutral-900 font-medium">
                          [{currentMeta.location}] {currentMeta.detail}
                        </p>
                        <p className="text-[11px] text-neutral-500 tabular-nums">
                          업데이트 시각: {order.stepTimestamps[order.currentStep as DeliveryStepIndex]} · 택배사 고객센터 {order.courierPhone}
                        </p>
                      </div>

                      <div className="space-y-1">
                        <span className="text-neutral-500 font-semibold flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-neutral-700" />
                          <span>배송지 및 수령 정보</span>
                        </span>
                        <p className="text-neutral-900 font-medium tabular-nums">
                          {order.recipientName} ({order.recipientPhone}) · [{order.zipCode}] {order.baseAddress}{' '}
                          {order.detailAddress}
                        </p>
                        <p className="text-[11px] text-neutral-500">
                          요청사항: {order.deliveryNote}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Purchased Items List */}
                  <div className="px-5 sm:px-6 py-4 divide-y divide-neutral-100">
                    {order.items.map((item) => {
                      const imgUrl =
                        item.product.colorImages?.[item.color.name] || item.product.image;
                      return (
                        <div
                          key={item.id}
                          className="py-3 first:pt-0 last:pb-0 flex items-center gap-4"
                        >
                          <button
                            type="button"
                            onClick={() => onOpenProductDetail(item.product)}
                            className="w-16 h-20 rounded-xl border border-neutral-200 bg-white p-1 shrink-0 hover:border-neutral-400 transition-colors overflow-hidden"
                            aria-label={`${item.product.name} 상세 보기`}
                          >
                            <img
                              src={imgUrl}
                              alt={`${item.product.name} - ${item.color.name}`}
                              className="w-full h-full object-contain"
                              referrerPolicy="no-referrer"
                            />
                          </button>

                          <div className="flex-1 min-w-0 space-y-1">
                            <div className="flex items-center gap-1.5 text-[11px] text-neutral-500">
                              <span className="font-semibold text-neutral-700 uppercase">
                                {item.product.brand}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{item.product.category}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => onOpenProductDetail(item.product)}
                              className="text-xs sm:text-sm font-bold text-neutral-900 hover:text-blue-600 transition-colors text-left truncate block max-w-full"
                            >
                              {item.product.name}
                            </button>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 tabular-nums">
                              <span className="inline-flex items-center gap-1">
                                <span
                                  className="w-2.5 h-2.5 rounded-full border border-neutral-300 inline-block"
                                  style={{ backgroundColor: item.color.hex }}
                                />
                                {item.color.name}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>사이즈 {item.size}</span>
                              <span aria-hidden="true">·</span>
                              <span>수량 {item.quantity}개</span>
                            </div>
                          </div>

                          <div className="text-right shrink-0 tabular-nums">
                            <span className="text-xs sm:text-sm font-bold text-neutral-900">
                              ₩{(item.product.price * item.quantity).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
