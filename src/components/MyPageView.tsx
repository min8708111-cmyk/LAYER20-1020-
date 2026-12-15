import React from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronRight,
  Heart,
  MapPin,
  Package,
  RefreshCw,
  ShoppingBag,
  Star,
  Truck,
  X,
} from 'lucide-react';
import { DELIVERY_STEPS, DeliveryStepIndex, OrderRecord } from '../types/order';
import { ColorOption, Product } from '../data/clothesData';
import { soundEffects } from '../utils/soundEffects';
import { getProductLikeCount } from '../utils/productLikes';

export type MyPageTab = 'orders' | 'wishlist';

interface MyPageViewProps {
  activeTab: MyPageTab;
  onTabChange: (tab: MyPageTab) => void;
  orders: OrderRecord[];
  wishlistedProducts: Product[];
  cardSelectedColors: Record<string, ColorOption>;
  onSelectCardColor: (productId: string, color: ColorOption) => void;
  onToggleWishlist: (productId: string) => void;
  justPaidOrderNumber: string | null;
  onDismissJustPaid: () => void;
  onBackToShop: () => void;
  onAdvanceDeliveryStep: (orderNumber: string) => void;
  onOpenProductDetail: (product: Product) => void;
}

const PAYMENT_METHOD_LABEL: Record<OrderRecord['paymentMethod'], string> = {
  card: '신용/체크카드',
  easy: '간편결제',
  bank: '가상계좌/무통장',
  mobile: '휴대폰 결제',
};

export const MyPageView: React.FC<MyPageViewProps> = ({
  activeTab,
  onTabChange,
  orders,
  wishlistedProducts,
  cardSelectedColors,
  onSelectCardColor,
  onToggleWishlist,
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
      aria-label="마이페이지"
      className="flex-1 bg-[#F7F6F2] py-8 sm:py-12"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
        {/* Top Breadcrumb & Title Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E5E3DD]">
          <div>
            <button
              type="button"
              onClick={() => {
                soundEffects.playClick();
                onBackToShop();
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6E6D68] hover:text-[#141414] transition-colors mb-3"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>스토어로 돌아가기</span>
            </button>
            <h1 className="text-2xl sm:text-3xl font-black font-display tracking-tight text-[#141414]">
              마이페이지
            </h1>
            <p className="text-xs sm:text-sm text-[#6E6D68] mt-1">
              구매 내역 · 4단계 배송 추적 및 찜한 상품 컬렉션 관리
            </p>
          </div>

          {/* Summary KPI Strip (unboxed clean typographic metrics) */}
          <div className="flex flex-wrap items-center gap-5 sm:gap-7 text-xs tabular-nums">
            <div>
              <span className="text-[#6E6D68] block">찜한 상품</span>
              <button
                type="button"
                onClick={() => {
                  soundEffects.playClick();
                  onTabChange('wishlist');
                }}
                className="text-lg font-extrabold text-[#5C4D3C] hover:underline"
              >
                {wishlistedProducts.length}개
              </button>
            </div>
            <div className="h-7 w-px bg-[#E5E3DD]" />
            <div>
              <span className="text-[#6E6D68] block">전체 주문</span>
              <span className="text-lg font-extrabold text-[#141414]">{orders.length}건</span>
            </div>
            <div className="h-7 w-px bg-[#E5E3DD]" />
            <div>
              <span className="text-[#6E6D68] block">배송 진행중</span>
              <span className="text-lg font-extrabold text-[#5C4D3C]">{inTransitCount}건</span>
            </div>
            <div className="h-7 w-px bg-[#E5E3DD] hidden sm:block" />
            <div className="hidden sm:block">
              <span className="text-[#6E6D68] block">배송 완료</span>
              <span className="text-lg font-extrabold text-[#141414]">{deliveredCount}건</span>
            </div>
            <div className="h-7 w-px bg-[#E5E3DD] hidden md:block" />
            <div className="hidden md:block">
              <span className="text-[#6E6D68] block">누적 결제액</span>
              <span className="text-lg font-extrabold text-[#141414]">
                ₩{totalSpent.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Clean Editorial Tab Switcher */}
        <div
          role="tablist"
          aria-label="마이페이지 메뉴"
          className="flex items-center gap-2 border-b border-[#E5E3DD]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'orders'}
            onClick={() => {
              soundEffects.playClick();
              onTabChange('orders');
            }}
            className={`relative px-4 py-3 text-xs sm:text-sm font-bold transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'orders'
                ? 'text-[#141414]'
                : 'text-[#6E6D68] hover:text-[#141414]'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>주문 / 배송 조회 ({orders.length})</span>
            {activeTab === 'orders' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#141414]" />
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'wishlist'}
            onClick={() => {
              soundEffects.playClick();
              onTabChange('wishlist');
            }}
            className={`relative px-4 py-3 text-xs sm:text-sm font-bold transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'wishlist'
                ? 'text-[#141414]'
                : 'text-[#6E6D68] hover:text-[#141414]'
            }`}
          >
            <Heart
              className={`w-4 h-4 ${
                activeTab === 'wishlist'
                  ? 'fill-[#5C4D3C] text-[#5C4D3C]'
                  : 'text-[#6E6D68]'
              }`}
            />
            <span>찜한 상품 ({wishlistedProducts.length})</span>
            {activeTab === 'wishlist' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#141414]" />
            )}
          </button>
        </div>

        {activeTab === 'wishlist' ? (
          /* Wishlist / Liked Items Section */
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-[#141414] flex items-center gap-2">
                  <span>찜한 상품</span>
                  <span className="text-xs font-mono font-bold text-[#5C4D3C] bg-[#F3EFE8] border border-[#DED6C6] px-2 py-0.5 rounded-md tabular-nums">
                    {wishlistedProducts.length}
                  </span>
                </h2>
                <p className="text-xs text-[#6E6D68] mt-0.5">
                  카드를 클릭하면 상세 사이즈 스펙을 확인하고 바로 장바구니에 담거나 결제할 수 있습니다.
                </p>
              </div>
            </div>

            {wishlistedProducts.length === 0 ? (
              <div className="rounded-2xl border border-[#E5E3DD] bg-[#FAF9F6] py-20 px-6 text-center space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-[#F1F0EC] text-[#5C4D3C] flex items-center justify-center mx-auto">
                  <Heart className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-[#141414]">아직 찜한 상품이 없습니다</h3>
                  <p className="text-xs sm:text-sm text-[#6E6D68]">
                    마음에 드는 아이템의 하트(♡) 버튼을 눌러 위시리스트에 저장해 보세요.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEffects.playClick();
                    onBackToShop();
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#141414] hover:bg-[#2A2926] text-[#FAF9F6] text-xs sm:text-sm font-bold transition-colors"
                >
                  <span>상품 둘러보기</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {wishlistedProducts.map((product) => {
                  const activeColor =
                    cardSelectedColors[product.id] ||
                    product.colors[0] || { name: product.color, hex: product.colorHex };
                  const activeImageUrl = product.colorImages?.[activeColor.name] || product.image;
                  const discountPct = Math.round(
                    ((product.originalPrice - product.price) / product.originalPrice) * 100
                  );
                  const likeCount = getProductLikeCount(product, true);

                  return (
                    <article
                      key={product.id}
                      onClick={() => {
                        soundEffects.playClick();
                        onOpenProductDetail(product);
                      }}
                      className="group bg-[#FAF9F6] rounded-2xl border border-[#E5E3DD] hover:border-[#8C7A5B]/60 hover:shadow-[0_14px_32px_-20px_rgba(20,20,20,0.22)] transition-all duration-300 overflow-hidden flex flex-col cursor-pointer"
                    >
                      {/* Clean Studio Cutout on #F1F0EC */}
                      <div className="aspect-[4/5] bg-[#F1F0EC] relative overflow-hidden p-5 flex items-center justify-center">
                        <img
                          src={activeImageUrl}
                          alt={`${product.name} - ${activeColor.name}`}
                          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                          referrerPolicy="no-referrer"
                        />

                        {/* Top-left rank / badge */}
                        <div className="absolute top-3 left-3 flex items-center gap-1.5">
                          <span className="bg-[#141414] text-[#FAF9F6] text-[10px] font-display font-bold px-2 py-0.5 rounded-md tabular-nums">
                            #{product.rank}
                          </span>
                          {product.badge && (
                            <span className="bg-[#FAF9F6]/90 text-[#5C4D3C] border border-[#DED6C6] text-[10px] font-bold px-2 py-0.5 rounded-md">
                              {product.badge}
                            </span>
                          )}
                        </div>

                        {/* Top-right Unlike Toggle Button */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleWishlist(product.id);
                          }}
                          className="absolute top-3 right-3 p-2 rounded-full border bg-[#141414] border-[#141414] text-[#C4B395] hover:bg-[#2A2926] transition-all duration-200 active:scale-90"
                          aria-label={`${product.name} 찜 해제`}
                          title="찜 해제"
                        >
                          <Heart className="w-4 h-4 fill-[#C4B395]" />
                        </button>
                      </div>

                      {/* Card Content */}
                      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                        <div>
                          <div className="flex items-center gap-1.5 text-[11px] text-[#6E6D68]">
                            <span className="font-bold uppercase tracking-wider text-[#141414] truncate">
                              {product.brand}
                            </span>
                            <span className="text-[#D5D2CA]">·</span>
                            <span className="truncate">{product.subCategory}</span>
                          </div>

                          <h3 className="text-sm font-semibold text-[#141414] mt-1 line-clamp-1 group-hover:text-[#5C4D3C] transition-colors">
                            {product.name}
                          </h3>

                          <div className="flex items-center gap-1.5 mt-1.5 text-xs">
                            <div className="flex items-center gap-0.5">
                              {[1, 2, 3, 4, 5].map((starIdx) => (
                                <Star
                                  key={starIdx}
                                  className={`w-3 h-3 ${
                                    starIdx <= Math.round(product.rating)
                                      ? 'fill-[#8C7A5B] text-[#8C7A5B]'
                                      : 'fill-[#E5E3DD] text-[#E5E3DD]'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="font-bold text-[#141414] tabular-nums">
                              {product.rating.toFixed(1)}
                            </span>
                            <span className="text-[#6E6D68] tabular-nums">
                              ({product.reviewCount.toLocaleString()})
                            </span>
                          </div>

                          {/* Color Swatches */}
                          <div
                            className="mt-3 pt-2.5 border-t border-[#E5E3DD] flex items-center justify-between gap-2"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {product.colors.map((c) => {
                                const isSelected = activeColor.name === c.name;
                                return (
                                  <button
                                    key={c.name}
                                    type="button"
                                    onClick={() => onSelectCardColor(product.id, c)}
                                    title={c.name}
                                    aria-label={`${product.name} ${c.name} 컬러 선택`}
                                    className={`w-4 h-4 rounded-full border transition-all ${
                                      isSelected
                                        ? 'ring-2 ring-[#5C4D3C] ring-offset-1 ring-offset-[#FAF9F6] border-[#8C7A5B] scale-105'
                                        : 'border-[#D5D2CA] hover:scale-110'
                                    }`}
                                    style={{ backgroundColor: c.hex }}
                                  />
                                );
                              })}
                            </div>
                            <span className="text-[11px] text-[#6E6D68] font-medium truncate">
                              {activeColor.name}
                            </span>
                          </div>
                        </div>

                        <div className="space-y-2.5 pt-1">
                          <div className="flex items-baseline gap-2 tabular-nums">
                            {discountPct > 0 && (
                              <span className="text-sm font-extrabold text-[#8C7A5B]">
                                {discountPct}%
                              </span>
                            )}
                            <span className="text-base font-extrabold text-[#141414]">
                              ₩{product.price.toLocaleString()}
                            </span>
                            <span className="text-xs text-[#9A9891] line-through">
                              ₩{product.originalPrice.toLocaleString()}
                            </span>
                          </div>

                          <div className="pt-2.5 border-t border-[#E5E3DD]/80 flex items-center justify-between text-[11px] text-[#6E6D68] tabular-nums">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleWishlist(product.id);
                              }}
                              className="inline-flex items-center gap-1 text-[#141414] font-semibold hover:text-[#5C4D3C] transition-colors"
                              aria-label={`${product.name} 좋아요 취소`}
                            >
                              <Heart className="w-3.5 h-3.5 fill-[#5C4D3C] text-[#5C4D3C]" />
                              <span>{likeCount.toLocaleString()}</span>
                            </button>

                            <span className="inline-flex items-center gap-0.5 text-[#5C4D3C] font-semibold group-hover:text-[#141414] transition-colors">
                              <span>상세 · 옵션 선택</span>
                              <ChevronRight className="w-3 h-3" />
                            </span>
                          </div>

                          <p className="pt-2 border-t border-[#E5E3DD]/60 text-[10px] text-[#9A9891] leading-snug">
                            AI 생성 이미지 (Created with Google AI Studio &amp; Gemini)
                          </p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Post-Payment Confirmation Banner */}
            {latestPaidOrder && (
              <div
                role="status"
                className="rounded-2xl border border-[#DED6C6] bg-[#FAF9F6] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#5C4D3C] text-[#FAF9F6] flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#8C7A5B] font-bold">
                      <span>Payment Successful</span>
                      <span aria-hidden="true">·</span>
                      <span>주문번호 {latestPaidOrder.orderNumber}</span>
                    </div>
                    <h2 className="text-base sm:text-lg font-bold text-[#141414]">
                      결제가 성공적으로 완료되었습니다
                    </h2>
                    <p className="text-xs text-[#6E6D68] leading-relaxed tabular-nums">
                      {latestPaidOrder.recipientName}님 주문(₩
                      {latestPaidOrder.finalAmount.toLocaleString()})이 정상 접수되어{' '}
                      <strong className="text-[#141414]">
                        {DELIVERY_STEPS[latestPaidOrder.currentStep].label}
                      </strong>{' '}
                      단계가 시작되었습니다.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onDismissJustPaid}
                  className="self-end sm:self-center p-1.5 text-[#6E6D68] hover:text-[#141414] rounded-lg hover:bg-[#F1F0EC] transition-colors"
                  aria-label="결제 완료 알림 닫기"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Order History & Delivery Tracking List */}
            {orders.length === 0 ? (
              <div className="rounded-2xl border border-[#E5E3DD] bg-[#FAF9F6] py-20 px-6 text-center space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-[#F1F0EC] text-[#6E6D68] flex items-center justify-center mx-auto">
                  <ShoppingBag className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-[#141414]">아직 완료된 주문 내역이 없습니다</h2>
                  <p className="text-xs sm:text-sm text-[#6E6D68]">
                    마음에 드는 아이템을 결제하시면 이곳에서 구매 내역과 4단계 실시간 배송 추적을 확인하실 수 있습니다.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEffects.playClick();
                    onBackToShop();
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#141414] hover:bg-[#2A2926] text-[#FAF9F6] text-xs sm:text-sm font-bold transition-colors"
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
                  className="rounded-2xl border border-[#E5E3DD] bg-[#FAF9F6] overflow-hidden"
                >
                  {/* Order Top Metadata Strip */}
                  <div className="px-5 sm:px-6 py-4 bg-[#F1F0EC]/70 border-b border-[#E5E3DD] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6E6D68] tabular-nums">
                      <span className="font-mono font-bold text-[#141414] text-sm">
                        {order.orderNumber}
                      </span>
                      <span aria-hidden="true" className="text-[#D5D2CA]">
                        ·
                      </span>
                      <span>결제일시 {order.orderedAt}</span>
                      <span aria-hidden="true" className="text-[#D5D2CA]">
                        ·
                      </span>
                      <span>
                        {order.paymentDetail || PAYMENT_METHOD_LABEL[order.paymentMethod]}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 tabular-nums">
                      {order.totalDiscount > 0 && (
                        <span className="text-xs text-[#8C7A5B] font-semibold">
                          할인 적용 -₩{order.totalDiscount.toLocaleString()}
                        </span>
                      )}
                      <span className="text-base font-extrabold text-[#141414]">
                        ₩{order.finalAmount.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Delivery Progress Tracker (4 Standard Steps) */}
                  <div className="px-5 sm:px-6 py-6 border-b border-[#E5E3DD] space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <Truck
                          className={`w-4 h-4 shrink-0 ${
                            isDelivered ? 'text-[#141414]' : 'text-[#8C7A5B]'
                          }`}
                        />
                        <div className="text-xs sm:text-sm">
                          <span className="font-bold text-[#141414]">{currentMeta.label}</span>
                          <span className="text-[#D5D2CA] mx-1.5">/</span>
                          <span className="text-[#6E6D68] text-xs">{currentMeta.englishLabel}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-[#6E6D68] tabular-nums">
                        <span>
                          {order.courierName} · 송장{' '}
                          <strong className="font-mono text-[#141414]">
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
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5E3DD] bg-[#FFFFFF] hover:border-[#141414] text-[#141414] text-[11px] font-semibold transition-colors whitespace-nowrap"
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
                                    ? 'bg-[#5C4D3C] text-[#FAF9F6] ring-4 ring-[#F3EFE8]'
                                    : isCompleted
                                      ? 'bg-[#141414] text-[#FAF9F6]'
                                      : 'bg-[#F1F0EC] text-[#9A9891] border border-[#E5E3DD]'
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
                                  isReached ? 'bg-[#141414]' : 'bg-[#E5E3DD]'
                                }`}
                              />
                            </div>

                            {/* Step Labels & Timestamp */}
                            <div className="pr-2">
                              <p
                                className={`text-xs font-bold ${
                                  isCurrent
                                    ? 'text-[#5C4D3C]'
                                    : isReached
                                      ? 'text-[#141414]'
                                      : 'text-[#9A9891]'
                                }`}
                              >
                                {step.label}
                              </p>
                              <p className="text-[11px] text-[#9A9891] mt-0.5">
                                {step.englishLabel}
                              </p>
                              <p className="text-[11px] font-mono text-[#6E6D68] mt-1 tabular-nums">
                                {timestamp || '대기 중'}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Latest Courier Detail & Shipping Address Row */}
                    <div className="pt-4 border-t border-[#E5E3DD] grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="space-y-1">
                        <span className="text-[#6E6D68] font-semibold flex items-center gap-1.5">
                          <Package className="w-3.5 h-3.5 text-[#8C7A5B]" />
                          <span>최근 배송 상세 내역</span>
                        </span>
                        <p className="text-[#141414] font-medium">
                          [{currentMeta.location}] {currentMeta.detail}
                        </p>
                        <p className="text-[11px] text-[#6E6D68] tabular-nums">
                          업데이트 시각: {order.stepTimestamps[order.currentStep as DeliveryStepIndex]} · 택배사 고객센터 {order.courierPhone}
                        </p>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[#6E6D68] font-semibold flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#8C7A5B]" />
                          <span>배송지 및 수령 정보</span>
                        </span>
                        <p className="text-[#141414] font-medium tabular-nums">
                          {order.recipientName} ({order.recipientPhone}) · [{order.zipCode}] {order.baseAddress}{' '}
                          {order.detailAddress}
                        </p>
                        <p className="text-[11px] text-[#6E6D68]">
                          요청사항: {order.deliveryNote}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Purchased Items List */}
                  <div className="px-5 sm:px-6 py-4 divide-y divide-[#E5E3DD]">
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
                            className="w-16 h-20 rounded-xl border border-[#E5E3DD] bg-[#F1F0EC] p-1.5 shrink-0 hover:border-[#8C7A5B] transition-colors overflow-hidden"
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
                            <div className="flex items-center gap-1.5 text-[11px] text-[#6E6D68]">
                              <span className="font-semibold text-[#141414] uppercase">
                                {item.product.brand}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{item.product.category}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => onOpenProductDetail(item.product)}
                              className="text-xs sm:text-sm font-bold text-[#141414] hover:text-[#5C4D3C] transition-colors text-left truncate block max-w-full"
                            >
                              {item.product.name}
                            </button>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-[#6E6D68] tabular-nums">
                              <span className="inline-flex items-center gap-1">
                                <span
                                  className="w-2.5 h-2.5 rounded-full border border-[#D5D2CA] inline-block"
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
                            <span className="text-xs sm:text-sm font-bold text-[#141414]">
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
          </>
        )}
      </div>
    </section>
  );
};
