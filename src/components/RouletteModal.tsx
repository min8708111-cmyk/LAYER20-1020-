import React, { useState, useEffect } from 'react';
import { X, ArrowRight, ShieldCheck } from 'lucide-react';
import { Product, ColorOption, RouletteOption } from '../data/clothesData';
import { LuxuryRouletteWheel } from './LuxuryRouletteWheel';

interface RouletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
  selectedColor?: ColorOption;
  selectedSize?: string;
  onApplyDiscountAndBuy: (
    product: Product,
    discountOption: RouletteOption,
    color?: ColorOption,
    size?: string
  ) => void;
}

export const RouletteModal: React.FC<RouletteModalProps> = ({
  isOpen,
  onClose,
  product,
  selectedColor,
  selectedSize,
  onApplyDiscountAndBuy,
}) => {
  const [result, setResult] = useState<RouletteOption | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setResult(null);
      setIsSpinning(false);
    }
  }, [isOpen]);

  if (!isOpen || !product) return null;

  const finalPrice = Math.max(0, product.price - (result?.discount || 0));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141414]/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={() => !isSpinning && onClose()}
    >
      <div
        className="relative w-full max-w-xl bg-[#FAF9F6] border border-[#E5E3DD] rounded-2xl p-6 shadow-2xl overflow-hidden max-h-[92vh] overflow-y-auto text-[#141414]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="flex items-start justify-between pb-4 border-b border-[#E5E3DD]">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-semibold text-[11px] text-[#8C7A5B] tracking-[0.14em] uppercase">
                26SS SEASON BENEFIT DRAW
              </span>
              <span className="text-[#D5D2CA]">·</span>
              <span className="font-serif-editorial italic text-sm text-[#5C4D3C]">
                Atelier Raffle
              </span>
            </div>
            <h3 className="text-xl font-bold text-[#141414] mt-1">
              어반 실루엣 시크릿 할인 티켓 추첨
            </h3>
          </div>
          <button
            onClick={onClose}
            disabled={isSpinning}
            className="p-1.5 text-[#6E6D68] hover:text-[#141414] rounded-lg hover:bg-[#F1F0EC] transition-colors disabled:opacity-50"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Selected Product Preview */}
        <div className="mt-4 p-3 bg-[#F7F6F2] rounded-xl border border-[#E5E3DD] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={(selectedColor && product.colorImages?.[selectedColor.name]) || product.image}
              alt={`${product.name} - ${selectedColor?.name || product.color}`}
              className="w-12 h-14 object-contain p-1 rounded-lg border border-[#E5E3DD] shrink-0 bg-[#F1F0EC]"
              referrerPolicy="no-referrer"
            />
            <div className="min-w-0">
              <p className="text-[11px] text-[#6E6D68] font-semibold uppercase tracking-wide truncate">
                {product.brand}
              </p>
              <h4 className="text-sm font-semibold text-[#141414] truncate">{product.name}</h4>
              {(selectedColor || selectedSize) && (
                <p className="text-[11px] text-[#6E6D68] mt-0.5">
                  Color: {selectedColor?.name || product.color}
                  {selectedSize ? ` / Size: ${selectedSize}` : ' · 구매 시 사이즈 선택'}
                </p>
              )}
            </div>
          </div>
          <div className="text-right shrink-0 tabular-nums">
            <span className="text-xs text-[#9A9891] line-through mr-1.5">
              ₩{product.originalPrice.toLocaleString()}
            </span>
            <span className="text-sm font-bold text-[#141414]">
              ₩{product.price.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Luxury Roulette Wheel */}
        <div className="mt-6">
          <LuxuryRouletteWheel
            spinButtonLabel="돌림판 돌리고 할인권 받기"
            onSpinStart={() => setIsSpinning(true)}
            onSpinComplete={(chosen) => {
              setIsSpinning(false);
              setResult(chosen);
            }}
          />
        </div>

        {/* Price Summary & CTA */}
        {result && (
          <div className="mt-4 animate-in slide-in-from-bottom duration-300 space-y-3">
            <div className="p-3.5 bg-[#F7F6F2] rounded-xl border border-[#E5E3DD] text-xs space-y-1.5 tabular-nums">
              <div className="flex justify-between text-[#6E6D68]">
                <span>상품 금액</span>
                <span className="text-[#141414] font-medium">₩{product.price.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-[#8C7A5B] font-semibold">
                <span>룰렛 할인 혜택</span>
                <span>-{result.discount.toLocaleString()}원</span>
              </div>
              <div className="pt-2 border-t border-[#E5E3DD] flex justify-between text-sm font-bold text-[#141414]">
                <span>최종 결제 예정 금액</span>
                <span className="text-[#5C4D3C] text-base">₩{finalPrice.toLocaleString()}</span>
              </div>
            </div>

            <button
              onClick={() => onApplyDiscountAndBuy(product, result, selectedColor, selectedSize)}
              className="w-full py-3.5 px-5 rounded-xl font-bold text-sm bg-[#141414] text-[#FAF9F6] hover:bg-[#2A2926] transition-all flex items-center justify-center gap-2 active:scale-[0.99]"
            >
              <span>
                {result.discount > 0
                  ? `할인가 ${finalPrice.toLocaleString()}원 구매하기`
                  : `${finalPrice.toLocaleString()}원 구매하기`}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Trust Badges */}
        <div className="mt-5 pt-3 border-t border-[#E5E3DD] flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-[11px] text-[#6E6D68]">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-[#8C7A5B]" />
            100% 공식 정품 보증
          </span>
          <span className="text-[#D5D2CA]">·</span>
          <span>무료 사이즈 교환 1회</span>
          <span className="text-[#D5D2CA]">·</span>
          <span>오후 2시 이전 주문 당일 출고</span>
        </div>
      </div>
    </div>
  );
};
