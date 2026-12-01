import React, { useState, useEffect } from 'react';
import {
  X,
  Heart,
  ShoppingBag,
  Sparkles,
  Star,
  Share2,
  CreditCard,
  ShieldCheck,
  Truck,
  Ruler,
} from 'lucide-react';
import { Product, ColorOption } from '../data/clothesData';
import { soundEffects } from '../utils/soundEffects';

interface ProductDetailModalProps {
  product: Product | null;
  isOpen: boolean;
  initialColor?: ColorOption;
  onClose: () => void;
  onBuyNow: (product: Product, color: ColorOption, size: string) => void;
  onOpenRoulette: (product: Product, color: ColorOption, size: string) => void;
  onAddToCart: (product: Product, color: ColorOption, size: string) => void;
  onToggleWishlist: (productId: string) => void;
  isWishlisted: boolean;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  isOpen,
  initialColor,
  onClose,
  onBuyNow,
  onOpenRoulette,
  onAddToCart,
  onToggleWishlist,
  isWishlisted,
}) => {
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<ColorOption | null>(null);
  const [copiedMessage, setCopiedMessage] = useState<string | null>(null);

  const getSmartDefaultSize = (p: Product): string => {
    if (p.sizes.includes('265')) return '265';
    if (p.sizes.includes('M')) return 'M';
    return p.sizes[0] || 'F';
  };

  useEffect(() => {
    if (product) {
      setSelectedSize(getSmartDefaultSize(product));
      setSelectedColor(initialColor || product.colors[0] || { name: product.color, hex: product.colorHex });
    }
  }, [product, initialColor]);

  if (!isOpen || !product) return null;

  const currentSize = selectedSize || getSmartDefaultSize(product);
  const currentColor: ColorOption =
    selectedColor || product.colors[0] || { name: product.color, hex: product.colorHex };

  const activeImageUrl = product.colorImages?.[currentColor.name] || product.image;
  const activeMeasurement =
    product.sizeChart.find((m) => m.size === currentSize) || product.sizeChart[0];

  const isFreeSize = product.sizes.length === 1 && product.sizes[0] === 'F';
  const isShoe = product.category === '슈즈';
  const isBottom = product.category === '하의';

  const tableHeaders = isShoe
    ? ['사이즈(mm)', '발볼 너비', '발길이', '아웃솔 길이', '굽 높이']
    : isBottom
      ? ['사이즈', '허리 단면', '밑위 길이', '총장', '허벅지 단면']
      : ['사이즈', '어깨 너비', '소매 길이', '총장', '가슴 단면'];

  const discountRate = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedMessage('링크 복사됨');
      setTimeout(() => setCopiedMessage(null), 2000);
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-neutral-900/50 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl bg-white border border-neutral-200 rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col md:flex-row text-neutral-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 text-neutral-500 hover:text-neutral-900 bg-white/90 hover:bg-neutral-100 rounded-full border border-neutral-200 shadow-sm transition-colors"
          aria-label="닫기"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left Column: Color-Linked Studio Photo */}
        <div className="md:w-[46%] relative bg-white border-b md:border-b-0 md:border-r border-neutral-200 min-h-[320px] md:min-h-full flex flex-col justify-between p-5">
          <div className="flex items-center justify-between z-10">
            <div className="flex items-center gap-1.5">
              <span className="bg-neutral-900 text-white font-display font-bold text-xs px-2.5 py-1 rounded-md shadow-sm">
                #{product.rank} BEST
              </span>
              {product.badge && (
                <span className="bg-blue-50 text-blue-700 border border-blue-200 font-bold text-[11px] px-2.5 py-1 rounded-md">
                  {product.badge}
                </span>
              )}
            </div>
            <button
              onClick={() => onToggleWishlist(product.id)}
              className={`p-2 rounded-full border shadow-sm transition-transform active:scale-90 ${
                isWishlisted
                  ? 'bg-rose-500 border-rose-500 text-white'
                  : 'bg-white border-neutral-200 text-neutral-700 hover:text-neutral-900'
              }`}
              aria-label="찜하기"
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-white' : ''}`} />
            </button>
          </div>

          <div className="flex-1 flex items-center justify-center my-3 overflow-hidden">
            <img
              key={activeImageUrl}
              src={activeImageUrl}
              alt={`${product.name} - ${currentColor.name}`}
              className="w-full h-full object-contain max-h-[360px] md:max-h-[480px] transition-opacity duration-200"
              referrerPolicy="no-referrer"
            />
          </div>

          {/* Active Color Indicator & Quick Color Strip */}
          <div className="flex items-center justify-between gap-2 pt-3 border-t border-neutral-100">
            <div className="flex items-center gap-2 text-xs">
              <span
                className="w-3.5 h-3.5 rounded-full border border-neutral-300 shrink-0"
                style={{ backgroundColor: currentColor.hex }}
              />
              <span className="font-semibold text-neutral-900">{currentColor.name}</span>
              <span className="text-neutral-400 text-[11px]">실시간 컬러 프리뷰</span>
            </div>
            <div className="flex items-center gap-1.5">
              {product.colors.map((c) => {
                const isActive = currentColor.name === c.name;
                return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => {
                      soundEffects.playClick();
                      setSelectedColor(c);
                    }}
                    title={c.name}
                    aria-label={`${c.name} 프리뷰`}
                    className={`w-4 h-4 rounded-full border transition-all ${
                      isActive
                        ? 'ring-2 ring-neutral-900 ring-offset-1 border-neutral-400 scale-110'
                        : 'border-neutral-300 hover:scale-110'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Product Information & Selectors */}
        <div className="md:w-[54%] p-6 md:p-7 flex flex-col justify-between overflow-y-auto max-h-[60vh] md:max-h-[92vh] bg-white">
          <div>
            {/* Brand & Category Breadcrumb */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-neutral-500 font-medium pr-8">
              <span className="text-neutral-900 font-bold tracking-wider uppercase">{product.brand}</span>
              <span>·</span>
              <span>{product.category}</span>
              <span>·</span>
              <span>{product.subCategory}</span>
              <span>·</span>
              <span className="text-blue-600 font-semibold">{product.style}</span>
            </div>

            {/* Product Title */}
            <h2 className="text-xl md:text-2xl font-bold text-neutral-900 mt-1.5 leading-snug">
              {product.name}
            </h2>

            {/* 5-Star Visual Rating + Review & Sales Count */}
            <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-neutral-500">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((starIdx) => (
                  <Star
                    key={starIdx}
                    className={`w-3.5 h-3.5 ${
                      starIdx <= Math.round(product.rating)
                        ? 'fill-amber-400 text-amber-400'
                        : 'fill-neutral-200 text-neutral-200'
                    }`}
                  />
                ))}
              </div>
              <span className="font-bold text-neutral-900 tabular-nums">{product.rating.toFixed(1)}</span>
              <span className="text-neutral-300">|</span>
              <span className="tabular-nums">리뷰 {product.reviewCount.toLocaleString()}개</span>
              <span className="text-neutral-300">|</span>
              <span className="tabular-nums font-medium text-neutral-700">
                누적 판매 {product.salesVolume.toLocaleString()}개
              </span>
            </div>

            {/* Price Box */}
            <div className="mt-4 pb-4 border-b border-neutral-200 flex items-baseline gap-2.5 tabular-nums">
              <span className="text-2xl md:text-3xl font-extrabold font-display text-neutral-900">
                ₩{product.price.toLocaleString()}
              </span>
              <span className="text-sm text-neutral-400 line-through">
                ₩{product.originalPrice.toLocaleString()}
              </span>
              {discountRate > 0 && (
                <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                  {discountRate}% OFF
                </span>
              )}
            </div>

            {/* Color Selector (Linked to Image) */}
            <div className="mt-4">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-bold text-neutral-900">컬러 선택 (이미지 연동)</span>
                <span className="text-blue-600 font-semibold">{currentColor.name}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {product.colors.map((c) => {
                  const isActive = currentColor.name === c.name;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => {
                        soundEffects.playClick();
                        setSelectedColor(c);
                      }}
                      title={c.name}
                      className={`group flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                        isActive
                          ? 'border-neutral-900 bg-neutral-900 text-white shadow-sm'
                          : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-neutral-300 shrink-0"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span>{c.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Category-Specific Size Selector & Detailed Measurement Specification */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-bold text-neutral-900 flex items-center gap-1.5">
                  <Ruler className="w-3.5 h-3.5 text-neutral-700" />
                  <span>
                    {isFreeSize
                      ? '사이즈 옵션 (SINGLE FREE)'
                      : isShoe
                        ? '사이즈 선택 (220 ~ 300mm)'
                        : '사이즈 선택 (XS ~ XXL)'}
                  </span>
                </span>
                <span className="text-blue-600 font-semibold text-[11px]">
                  선택: {isFreeSize ? 'F (FREE)' : isShoe ? `${currentSize}mm` : currentSize}
                </span>
              </div>

              {isFreeSize ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundEffects.playClick();
                      setSelectedSize('F');
                    }}
                    className="px-4 py-2 text-xs font-bold rounded-lg border border-neutral-900 bg-neutral-900 text-white shadow-sm"
                  >
                    F (FREE)
                  </button>
                  <span className="text-[11px] text-neutral-500">
                    단일 프리 사이즈 · 실측 예상 규격(cm) 자동 제공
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
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => {
                        soundEffects.playClick();
                        setSelectedSize(size);
                      }}
                      className={`py-2 px-2 text-xs font-bold rounded-lg border transition-all text-center tabular-nums ${
                        currentSize === size
                          ? 'border-neutral-900 bg-neutral-900 text-white shadow-sm'
                          : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              )}

              {/* Detailed Size Measurement Chart / Free Estimated cm Dimensions */}
              {isFreeSize && product.freeDimensions && product.freeDimensions.length > 0 ? (
                <div className="mt-3 rounded-xl border border-neutral-200 overflow-hidden bg-white">
                  <div className="px-3 py-2 bg-neutral-50 border-b border-neutral-200 flex items-center justify-between">
                    <span className="text-[11px] font-bold text-neutral-800">
                      F (FREE) 예상 실측 규격 (cm)
                    </span>
                    <span className="text-[10px] text-neutral-500">카테고리 기준 자동 산출</span>
                  </div>
                  <div className="grid grid-cols-2 divide-x divide-y divide-neutral-100 text-xs">
                    {product.freeDimensions.map((dim) => (
                      <div key={dim.label} className="p-2.5 flex flex-col gap-0.5 bg-white">
                        <span className="text-[10px] text-neutral-500 font-medium">{dim.label}</span>
                        <span className="font-bold text-neutral-900 tabular-nums">{dim.value}</span>
                      </div>
                    ))}
                  </div>
                  {activeMeasurement?.guideNote && (
                    <div className="px-3 py-2 bg-blue-50/60 border-t border-blue-100 text-[11px] text-blue-900 flex items-center justify-between gap-2">
                      <span className="font-bold shrink-0">F 규격 가이드</span>
                      <span className="text-right text-blue-800">{activeMeasurement.guideNote}</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-3 rounded-xl border border-neutral-200 overflow-hidden bg-white">
                  <div className="px-3 py-2 bg-neutral-50 border-b border-neutral-200 flex items-center justify-between">
                    <span className="text-[11px] font-bold text-neutral-800">
                      상세 실측 사이즈 스펙표 ({isShoe ? 'mm / cm' : 'cm'})
                    </span>
                    <span className="text-[10px] text-neutral-500">행을 클릭해 사이즈 변경 가능</span>
                  </div>
                  <div className={`overflow-x-auto ${isShoe ? 'max-h-56 overflow-y-auto' : ''}`}>
                    <table className="w-full text-[11px] text-center tabular-nums">
                      <thead className="sticky top-0 z-10 bg-neutral-50">
                        <tr className="bg-neutral-50 text-neutral-500 border-b border-neutral-200">
                          {tableHeaders.map((hdr) => (
                            <th key={hdr} className="py-2 px-2 font-semibold whitespace-nowrap">
                              {hdr}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100">
                        {product.sizeChart.map((row) => {
                          const isRowActive = row.size === currentSize;
                          return (
                            <tr
                              key={row.size}
                              onClick={() => {
                                soundEffects.playClick();
                                setSelectedSize(row.size);
                              }}
                              className={`cursor-pointer transition-colors ${
                                isRowActive
                                  ? 'bg-blue-50 text-blue-900 font-bold'
                                  : 'text-neutral-700 hover:bg-neutral-50'
                              }`}
                            >
                              <td className="py-2 px-2">
                                <span
                                  className={`inline-flex items-center justify-center px-1.5 py-0.5 rounded ${
                                    isRowActive
                                      ? 'bg-blue-600 text-white font-bold'
                                      : 'text-neutral-900 font-semibold'
                                  }`}
                                >
                                  {row.size}
                                </span>
                              </td>
                              <td className="py-2 px-2">{row.shoulder}</td>
                              <td className="py-2 px-2">{row.sleeve}</td>
                              <td className="py-2 px-2">{row.totalLength}</td>
                              <td className="py-2 px-2">{row.chest}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  {activeMeasurement && (
                    <div className="px-3 py-2 bg-blue-50/60 border-t border-blue-100 text-[11px] text-blue-900 flex items-center justify-between gap-2">
                      <span className="font-bold shrink-0">
                        {isShoe ? `${currentSize}mm 사이즈 가이드` : `${currentSize} 핏 가이드`}
                      </span>
                      <span className="text-right text-blue-800">{activeMeasurement.guideNote}</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Fabric & Material Spec Sheet */}
            <div className="mt-5 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                원단 및 실루엣 스펙
              </h4>
              <div className="p-3.5 bg-neutral-50 rounded-xl border border-neutral-200 space-y-2 text-xs">
                <div className="flex items-start justify-between gap-4">
                  <span className="text-neutral-500 shrink-0">원단 / 소재</span>
                  <span className="text-right text-neutral-900 font-medium">{product.fabric}</span>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <span className="text-neutral-500 shrink-0">세부 사양</span>
                  <span className="text-right text-neutral-600 text-[11px]">{product.fabricDetail}</span>
                </div>
                <div className="pt-2 border-t border-neutral-200 grid grid-cols-2 gap-2 text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-neutral-500">두께감</span>
                    <span className="text-neutral-900 font-medium">{product.specs.thickness}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">신축성</span>
                    <span className="text-neutral-900 font-medium">{product.specs.stretch}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">비침</span>
                    <span className="text-neutral-900 font-medium">{product.specs.transparency}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">핏/터치</span>
                    <span className="text-neutral-900 font-medium">{product.specs.fit}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Description & Tags */}
            <div className="mt-4">
              <p className="text-xs text-neutral-600 leading-relaxed">{product.description}</p>
              <div className="flex flex-wrap gap-1.5 mt-2.5">
                {product.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[11px] text-neutral-600 bg-neutral-100 px-2 py-0.5 rounded border border-neutral-200"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Verified Customer Reviews */}
            <div className="mt-5">
              <h4 className="text-xs font-bold text-neutral-700 mb-2">구매 고객 리뷰</h4>
              <div className="space-y-2">
                {product.reviews.map((rev, idx) => (
                  <div key={idx} className="p-3 bg-neutral-50 rounded-xl border border-neutral-200 text-xs">
                    <div className="flex items-center justify-between text-[11px] text-neutral-500 mb-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-neutral-900">{rev.user}</span>
                        <span>({rev.specs})</span>
                      </div>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3 h-3 ${
                              s <= rev.stars ? 'fill-amber-400 text-amber-400' : 'fill-neutral-200 text-neutral-200'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-neutral-700 text-xs leading-relaxed">"{rev.comment}"</p>
                    <p className="text-[11px] text-neutral-400 mt-1">구매 옵션: {rev.sizeBought}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="mt-6 pt-4 border-t border-neutral-200 space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                onClick={() => onBuyNow(product, currentColor, currentSize)}
                className="py-3.5 px-5 rounded-xl font-bold text-sm bg-neutral-900 text-white hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                <CreditCard className="w-4 h-4" />
                <span>바로 구매하기</span>
              </button>
              <button
                onClick={() => onOpenRoulette(product, currentColor, currentSize)}
                className="py-3.5 px-5 rounded-xl font-bold text-sm bg-blue-600 text-white hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                <Sparkles className="w-4 h-4" />
                <span>룰렛 최대 1만원 할인</span>
              </button>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => onAddToCart(product, currentColor, currentSize)}
                className="flex-1 py-2.5 px-4 rounded-xl border border-neutral-300 bg-white hover:bg-neutral-50 text-neutral-900 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>장바구니 담기</span>
              </button>
              <button
                onClick={handleShare}
                className="py-2.5 px-4 rounded-xl border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-neutral-700 text-xs font-medium flex items-center gap-1.5 transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>{copiedMessage || '공유'}</span>
              </button>
            </div>

            <div className="flex items-center justify-center gap-4 pt-1 text-[11px] text-neutral-500">
              <span className="flex items-center gap-1">
                <Truck className="w-3.5 h-3.5" /> 전상품 무료배송
              </span>
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> 100% 정품 보증
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
