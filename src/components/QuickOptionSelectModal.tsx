import React, { useState, useEffect } from 'react';
import { X, ShoppingBag, CreditCard, Ruler, AlertCircle, Check } from 'lucide-react';
import { Product, ColorOption } from '../data/clothesData';
import { soundEffects } from '../utils/soundEffects';

interface QuickOptionSelectModalProps {
  isOpen: boolean;
  mode: 'cart' | 'buy';
  product: Product | null;
  initialColor?: ColorOption;
  onClose: () => void;
  onConfirm: (product: Product, color: ColorOption, size: string, mode: 'cart' | 'buy') => void;
  onOpenDetail: (product: Product, color: ColorOption) => void;
}

export const QuickOptionSelectModal: React.FC<QuickOptionSelectModalProps> = ({
  isOpen,
  mode,
  product,
  initialColor,
  onClose,
  onConfirm,
  onOpenDetail,
}) => {
  const [selectedColor, setSelectedColor] = useState<ColorOption | null>(null);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [sizeError, setSizeError] = useState(false);

  const isFreeSize = Boolean(product && product.sizes.length === 1 && product.sizes[0] === 'F');

  useEffect(() => {
    if (isOpen && product) {
      setSelectedColor(
        initialColor || product.colors[0] || { name: product.color, hex: product.colorHex }
      );
      setSelectedSize(product.sizes.length === 1 && product.sizes[0] === 'F' ? 'F' : '');
      setSizeError(false);
    }
  }, [isOpen, product, initialColor]);

  if (!isOpen || !product) return null;

  const activeColor: ColorOption =
    selectedColor || product.colors[0] || { name: product.color, hex: product.colorHex };
  const activeImageUrl = product.colorImages?.[activeColor.name] || product.image;
  const isShoe = product.category === '슈즈';
  const activeMeasurement = selectedSize
    ? product.sizeChart.find((m) => m.size === selectedSize)
    : undefined;

  const handleConfirm = () => {
    if (!selectedSize) {
      soundEffects.playClick();
      setSizeError(true);
      return;
    }
    soundEffects.playClick();
    onConfirm(product, activeColor, selectedSize, mode);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141414]/60 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md bg-[#FAF9F6] border border-[#E5E3DD] rounded-2xl p-5 sm:p-6 shadow-2xl text-[#141414] max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between pb-3.5 border-b border-[#E5E3DD]">
          <div>
            <span className="text-[10px] font-display font-bold text-[#8C7A5B] tracking-[0.18em] uppercase">
              OPTION SELECTION
            </span>
            <h3 className="text-base font-bold text-[#141414] mt-0.5">
              {mode === 'cart' ? '장바구니 옵션 선택' : '구매 옵션 선택'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#6E6D68] hover:text-[#141414] rounded-lg hover:bg-[#F1F0EC] transition-colors"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Product Summary with Live Color Image */}
        <div className="mt-4 p-3 rounded-xl bg-[#F7F6F2] border border-[#E5E3DD] flex items-center gap-3">
          <img
            src={activeImageUrl}
            alt={`${product.name} - ${activeColor.name}`}
            className="w-16 h-20 object-contain p-1.5 rounded-lg border border-[#E5E3DD] bg-[#F1F0EC] shrink-0"
            referrerPolicy="no-referrer"
          />
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold text-[#6E6D68] uppercase tracking-wider truncate">
              {product.brand} · {product.subCategory}
            </p>
            <h4 className="text-xs sm:text-sm font-bold text-[#141414] line-clamp-2 mt-0.5">
              {product.name}
            </h4>
            <p className="text-sm font-extrabold text-[#141414] mt-1 tabular-nums">
              ₩{product.price.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Color Selector */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-bold text-[#141414]">1. 컬러 선택</span>
            <span className="text-[#5C4D3C] font-semibold">{activeColor.name}</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {product.colors.map((c) => {
              const isSel = activeColor.name === c.name;
              return (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => {
                    soundEffects.playClick();
                    setSelectedColor(c);
                  }}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                    isSel
                      ? 'border-[#141414] bg-[#141414] text-[#FAF9F6]'
                      : 'border-[#E5E3DD] bg-[#FFFFFF] text-[#141414] hover:border-[#8C7A5B]'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full border border-[#D5D2CA] shrink-0"
                    style={{ backgroundColor: c.hex }}
                  />
                  <span>{c.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Size Selector (Never auto-defaults for multi-size items) */}
        <div className="mt-5">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-bold text-[#141414] flex items-center gap-1.5">
              <Ruler className="w-3.5 h-3.5 text-[#5C4D3C]" />
              <span>
                2. 사이즈 선택{' '}
                {isFreeSize ? (
                  <span className="text-[#6E6D68] font-medium">(FREE 고정)</span>
                ) : (
                  <span className="text-[#5C4D3C] font-bold">(필수)</span>
                )}
              </span>
            </span>
            {selectedSize ? (
              <span className="text-[#5C4D3C] font-bold inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5 text-[#8C7A5B]" />
                {isFreeSize ? 'F (FREE)' : isShoe ? `${selectedSize}mm` : selectedSize}
              </span>
            ) : (
              <span className="text-[#9A9891] font-medium">미선택</span>
            )}
          </div>

          <div
            className={`p-2.5 rounded-xl border transition-colors ${
              sizeError && !selectedSize
                ? 'border-rose-400 bg-rose-50/60'
                : 'border-[#E5E3DD] bg-[#F7F6F2]'
            }`}
          >
            {isFreeSize ? (
              <div className="flex items-center justify-between gap-2">
                <span className="px-3.5 py-1.5 rounded-lg bg-[#141414] text-[#FAF9F6] text-xs font-bold">
                  F (FREE)
                </span>
                <span className="text-[11px] text-[#6E6D68]">
                  단일 프리 사이즈 · 위에서 컬러를 선택해 주세요
                </span>
              </div>
            ) : (
              <div
                className={
                  isShoe
                    ? 'grid grid-cols-4 sm:grid-cols-6 gap-1.5'
                    : 'grid grid-cols-3 sm:grid-cols-6 gap-1.5'
                }
              >
                {product.sizes.map((size) => {
                  const isSel = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => {
                        soundEffects.playClick();
                        setSelectedSize(size);
                        setSizeError(false);
                      }}
                      className={`py-2 px-1.5 rounded-lg border text-xs font-bold tabular-nums transition-all ${
                        isSel
                          ? 'border-[#141414] bg-[#141414] text-[#FAF9F6]'
                          : 'border-[#E5E3DD] bg-[#FFFFFF] text-[#141414] hover:border-[#8C7A5B]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {sizeError && !selectedSize && (
            <p className="mt-2 text-xs font-semibold text-rose-700 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>
                {mode === 'cart'
                  ? '사이즈를 선택하신 후 장바구니에 담을 수 있습니다.'
                  : '사이즈를 선택하신 후 구매를 진행할 수 있습니다.'}
              </span>
            </p>
          )}

          {activeMeasurement && (
            <div className="mt-2.5 px-3 py-2 rounded-lg bg-[#F3EFE8] border border-[#DED6C6] text-[11px] text-[#141414] flex items-center justify-between gap-2">
              <span className="font-semibold truncate">{activeMeasurement.guideNote}</span>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenDetail(product, activeColor);
                }}
                className="text-[#5C4D3C] font-bold underline underline-offset-2 shrink-0"
              >
                실측표 보기
              </button>
            </div>
          )}
        </div>

        {/* Confirm Bar */}
        <div className="mt-5 pt-4 border-t border-[#E5E3DD] flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenDetail(product, activeColor);
            }}
            className="py-3 px-4 rounded-xl border border-[#E5E3DD] bg-[#FAF9F6] hover:border-[#141414] hover:bg-[#FFFFFF] text-[#141414] text-xs font-semibold transition-colors shrink-0"
          >
            상세 보기
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="flex-1 py-3 px-5 rounded-xl bg-[#141414] hover:bg-[#2A2926] text-[#FAF9F6] text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all active:scale-[0.99]"
          >
            {mode === 'cart' ? (
              <>
                <ShoppingBag className="w-4 h-4" />
                <span>
                  {selectedSize
                    ? `${activeColor.name} · ${selectedSize} 장바구니 담기`
                    : '장바구니 담기'}
                </span>
              </>
            ) : (
              <>
                <CreditCard className="w-4 h-4" />
                <span>
                  {selectedSize
                    ? `${activeColor.name} · ${selectedSize} 구매하기`
                    : '구매하기'}
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
