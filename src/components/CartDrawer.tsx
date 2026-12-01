import React from 'react';
import { X, Trash2, ArrowRight, ShieldCheck, Ticket, ShoppingBag, Sparkles } from 'lucide-react';
import { Product, ColorOption, RouletteOption } from '../data/clothesData';

export interface CartItem {
  id: string;
  product: Product;
  color: ColorOption;
  size: string;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  activeCoupon: RouletteOption | null;
  onProceedToCheckout: () => void;
  onOpenRouletteFromCart: (product: Product, color: ColorOption, size: string) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  activeCoupon,
  onProceedToCheckout,
  onOpenRouletteFromCart,
}) => {
  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const discountAmount = activeCoupon?.discount || 0;
  const finalTotal = Math.max(0, subtotal - discountAmount);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-neutral-900/50 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md bg-white border-l border-neutral-200 h-full flex flex-col justify-between shadow-2xl p-6 overflow-y-auto text-neutral-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          {/* Top Header */}
          <div className="flex items-center justify-between pb-4 border-b border-neutral-200">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-neutral-900" />
              <h3 className="text-lg font-bold text-neutral-900">장바구니 ({items.length})</h3>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-neutral-400 hover:text-neutral-900 rounded-lg hover:bg-neutral-100 transition-colors"
              aria-label="닫기"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Active Coupon Banner */}
          {activeCoupon && activeCoupon.discount > 0 && (
            <div className="mt-4 p-3 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Ticket className="w-4 h-4 text-blue-600 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-neutral-900">룰렛 할인권 적용 중</p>
                  <p className="text-[11px] text-neutral-600">{activeCoupon.message}</p>
                </div>
              </div>
              <span className="text-sm font-extrabold text-blue-600 tabular-nums shrink-0">
                -{activeCoupon.discount.toLocaleString()}원
              </span>
            </div>
          )}

          {/* Items List */}
          <div className="mt-4 space-y-3">
            {items.length === 0 ? (
              <div className="py-16 text-center space-y-2">
                <ShoppingBag className="w-10 h-10 text-neutral-300 mx-auto" />
                <p className="text-sm font-semibold text-neutral-700">장바구니가 비어 있습니다.</p>
                <p className="text-xs text-neutral-500">마음에 드는 아이템과 컬러를 담아보세요.</p>
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className="p-3 bg-neutral-50 rounded-xl border border-neutral-200 flex gap-3"
                >
                  <img
                    src={item.product.colorImages?.[item.color.name] || item.product.image}
                    alt={`${item.product.name} - ${item.color.name}`}
                    className="w-16 h-20 object-contain p-1 rounded-lg border border-neutral-200 bg-white shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-neutral-500 uppercase truncate">
                          {item.product.brand}
                        </span>
                        <button
                          onClick={() => onRemoveItem(item.id)}
                          className="text-neutral-400 hover:text-rose-600 p-0.5 transition-colors"
                          aria-label="삭제"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <h4 className="text-xs font-semibold text-neutral-900 truncate mt-0.5">
                        {item.product.name}
                      </h4>
                      <div className="flex items-center gap-1.5 text-[11px] text-neutral-500 mt-1">
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-neutral-300 inline-block"
                          style={{ backgroundColor: item.color.hex }}
                        />
                        <span>{item.color.name}</span>
                        <span>·</span>
                        <span>사이즈 {item.size}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-2 border border-neutral-200 rounded-md px-1.5 py-0.5 bg-white">
                        <button
                          onClick={() => onUpdateQuantity(item.id, -1)}
                          className="text-neutral-500 hover:text-neutral-900 px-1 font-bold text-xs"
                        >
                          -
                        </button>
                        <span className="text-xs font-semibold text-neutral-900 px-1 tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => onUpdateQuantity(item.id, 1)}
                          className="text-neutral-500 hover:text-neutral-900 px-1 font-bold text-xs"
                        >
                          +
                        </button>
                      </div>

                      <span className="text-xs font-bold text-neutral-900 tabular-nums">
                        ₩{(item.product.price * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer Actions */}
        {items.length > 0 && (
          <div className="pt-4 border-t border-neutral-200 space-y-3 mt-4">
            {(!activeCoupon || activeCoupon.discount === 0) && (
              <button
                onClick={() => {
                  const first = items[0];
                  onOpenRouletteFromCart(first.product, first.color, first.size);
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>결제 전 럭키 룰렛 돌리고 최대 1만원 할인받기</span>
              </button>
            )}

            <div className="space-y-1.5 text-xs tabular-nums">
              <div className="flex justify-between text-neutral-500">
                <span>주문 상품 합계</span>
                <span className="text-neutral-900">₩{subtotal.toLocaleString()}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-blue-600 font-semibold">
                  <span>룰렛 할인 적용</span>
                  <span>-{discountAmount.toLocaleString()}원</span>
                </div>
              )}
              <div className="flex justify-between text-neutral-500">
                <span>배송비</span>
                <span className="text-neutral-900">0원 (전상품 무료배송)</span>
              </div>
              <div className="pt-2 border-t border-neutral-200 flex justify-between text-base font-bold text-neutral-900">
                <span>총 결제 예정 금액</span>
                <span className="text-blue-600">₩{finalTotal.toLocaleString()}</span>
              </div>
            </div>

            <button
              onClick={onProceedToCheckout}
              className="w-full py-3.5 px-4 rounded-xl font-bold text-sm bg-neutral-900 text-white hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2 shadow-sm"
            >
              <span>주문/결제하기</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex items-center justify-center gap-1 text-[11px] text-neutral-500">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>배송지 입력 · 쿠폰 코드 적용 · 안전 결제 지원</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
