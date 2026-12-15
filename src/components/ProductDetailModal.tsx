import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Heart,
  ShoppingBag,
  Sparkles,
  Star,
  Share2,
  ShieldCheck,
  Truck,
  Ruler,
  AlertCircle,
} from 'lucide-react';
import { Product, ColorOption } from '../data/clothesData';
import { soundEffects } from '../utils/soundEffects';
import { getProductLikeCount } from '../utils/productLikes';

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
  const [sizeError, setSizeError] = useState(false);
  const sizeSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && product) {
      const isFree = product.sizes.length === 1 && product.sizes[0] === 'F';
      setSelectedSize(isFree ? 'F' : '');
      setSelectedColor(initialColor || product.colors[0] || { name: product.color, hex: product.colorHex });
      setSizeError(false);
    }
  }, [isOpen, product, initialColor]);

  if (!isOpen || !product) return null;

  const isFreeSize = product.sizes.length === 1 && product.sizes[0] === 'F';
  const currentSize = isFreeSize ? 'F' : selectedSize;
  const currentColor: ColorOption =
    selectedColor || product.colors[0] || { name: product.color, hex: product.colorHex };

  const activeImageUrl = product.colorImages?.[currentColor.name] || product.image;
  const activeMeasurement = currentSize
    ? product.sizeChart.find((m) => m.size === currentSize)
    : undefined;
  const isShoe = product.category === '슈즈';
  const isBottom = product.category === '하의';

  const tableHeaders = isShoe
    ? ['사이즈(mm)', '발볼 너비', '발길이', '아웃솔 길이', '굽 높이']
    : isBottom
      ? ['사이즈', '허리 단면', '밑위 길이', '총장', '허벅지 단면']
      : ['사이즈', '어깨 너비', '소매 길이', '총장', '가슴 단면'];

  const discountRate = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
  const likeCount = getProductLikeCount(product, isWishlisted);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedMessage('링크 복사됨');
      setTimeout(() => setCopiedMessage(null), 2000);
    }
  };

  const runWithSelectedSize = (action: (p: Product, c: ColorOption, s: string) => void) => {
    if (!currentSize) {
      soundEffects.playClick();
      setSizeError(true);
      sizeSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    action(product, currentColor, currentSize);
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#141414]/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl bg-[#FAF9F6] border border-[#E5E3DD] rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col md:flex-row text-[#141414]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 text-[#6E6D68] hover:text-[#141414] bg-[#FAF9F6] hover:bg-[#F1F0EC] rounded-full border border-[#E5E3DD] transition-colors"
          aria-label="닫기"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left Column: Color-Linked Studio Photo on #F1F0EC */}
        <div className="md:w-[46%] relative bg-[#F1F0EC] border-b md:border-b-0 md:border-r border-[#E5E3DD] min-h-[320px] md:min-h-full flex flex-col justify-between p-5">
          <div className="flex items-center justify-between z-10">
            <div className="flex items-center gap-1.5">
              <span className="bg-[#141414] text-[#FAF9F6] font-display font-bold text-xs px-2.5 py-1 rounded-md">
                #{product.rank} BEST
              </span>
              {product.badge && (
                <span className="bg-[#F3EFE8] text-[#5C4D3C] border border-[#DED6C6] font-bold text-[11px] px-2.5 py-1 rounded-md">
                  {product.badge}
                </span>
              )}
            </div>
            <button
              onClick={() => onToggleWishlist(product.id)}
              className={`p-2 rounded-full border transition-transform active:scale-90 ${
                isWishlisted
                  ? 'bg-[#141414] border-[#141414] text-[#C4B395]'
                  : 'bg-[#FAF9F6] border-[#E5E3DD] text-[#6E6D68] hover:text-[#141414]'
              }`}
              aria-label="찜하기"
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#C4B395]' : ''}`} />
            </button>
          </div>

          <div className="flex-1 flex items-center justify-center my-4 p-4 overflow-hidden">
            <img
              key={activeImageUrl}
              src={activeImageUrl}
              alt={`${product.name} - ${currentColor.name}`}
              className="w-full h-full object-contain max-h-[360px] md:max-h-[460px] transition-opacity duration-200"
              referrerPolicy="no-referrer"
            />
          </div>

          {/* Active Color Indicator & Quick Color Strip */}
          <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#E5E3DD]">
            <div className="flex items-center gap-2 text-xs">
              <span
                className="w-3.5 h-3.5 rounded-full border border-[#D5D2CA] shrink-0"
                style={{ backgroundColor: currentColor.hex }}
              />
              <span className="font-semibold text-[#141414]">{currentColor.name}</span>
              <span className="text-[#6E6D68] text-[11px]">실시간 컬러 프리뷰</span>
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
                        ? 'ring-2 ring-[#5C4D3C] ring-offset-1 ring-offset-[#F1F0EC] border-[#8C7A5B] scale-110'
                        : 'border-[#D5D2CA] hover:scale-110'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Product Information & Selectors */}
        <div className="md:w-[54%] p-6 md:p-7 flex flex-col justify-between overflow-y-auto max-h-[60vh] md:max-h-[92vh] bg-[#FAF9F6]">
          <div>
            {/* Brand & Category Breadcrumb */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#6E6D68] font-medium pr-8">
              <span className="text-[#141414] font-bold tracking-wider uppercase">{product.brand}</span>
              <span>·</span>
              <span>{product.category}</span>
              <span>·</span>
              <span>{product.subCategory}</span>
              <span>·</span>
              <span className="text-[#5C4D3C] font-semibold">{product.style}</span>
            </div>

            {/* Product Title */}
            <h2 className="text-xl md:text-2xl font-bold text-[#141414] mt-1.5 leading-snug">
              {product.name}
            </h2>

            {/* 5-Star Visual Rating + Review & Sales Count */}
            <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-[#6E6D68]">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((starIdx) => (
                  <Star
                    key={starIdx}
                    className={`w-3.5 h-3.5 ${
                      starIdx <= Math.round(product.rating)
                        ? 'fill-[#8C7A5B] text-[#8C7A5B]'
                        : 'fill-[#E5E3DD] text-[#E5E3DD]'
                    }`}
                  />
                ))}
              </div>
              <span className="font-bold text-[#141414] tabular-nums">{product.rating.toFixed(1)}</span>
              <span className="text-[#D5D2CA]">|</span>
              <span className="tabular-nums">리뷰 {product.reviewCount.toLocaleString()}개</span>
              <span className="text-[#D5D2CA]">|</span>
              <span className="tabular-nums font-medium text-[#141414]">
                누적 판매 {product.salesVolume.toLocaleString()}개
              </span>
              <span className="text-[#D5D2CA]">|</span>
              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                className="inline-flex items-center gap-1 hover:text-[#141414] transition-colors active:scale-95 tabular-nums"
                aria-label={`${product.name} 좋아요 토글`}
              >
                <Heart
                  className={`w-3.5 h-3.5 transition-colors ${
                    isWishlisted ? 'fill-[#5C4D3C] text-[#5C4D3C]' : 'text-[#6E6D68]'
                  }`}
                />
                <span className={isWishlisted ? 'font-bold text-[#141414]' : 'font-medium'}>
                  찜 {likeCount.toLocaleString()}
                </span>
              </button>
            </div>

            {/* Price Box */}
            <div className="mt-4 pb-4 border-b border-[#E5E3DD] flex items-baseline gap-2.5 tabular-nums">
              <span className="text-2xl md:text-3xl font-extrabold font-display text-[#141414]">
                ₩{product.price.toLocaleString()}
              </span>
              <span className="text-sm text-[#9A9891] line-through">
                ₩{product.originalPrice.toLocaleString()}
              </span>
              {discountRate > 0 && (
                <span className="text-xs font-bold text-[#5C4D3C] bg-[#F3EFE8] px-2 py-0.5 rounded border border-[#DED6C6]">
                  {discountRate}% OFF
                </span>
              )}
            </div>

            {/* Color Selector (Linked to Image) */}
            <div className="mt-4">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-bold text-[#141414]">컬러 선택 (이미지 연동)</span>
                <span className="text-[#5C4D3C] font-semibold">{currentColor.name}</span>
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
                          ? 'border-[#141414] bg-[#141414] text-[#FAF9F6]'
                          : 'border-[#E5E3DD] bg-[#FFFFFF] text-[#141414] hover:border-[#8C7A5B]'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-[#D5D2CA] shrink-0"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span>{c.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Category-Specific Size Selector & Detailed Measurement Specification */}
            <div ref={sizeSectionRef} className="mt-5">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-bold text-[#141414] flex items-center gap-1.5">
                  <Ruler className="w-3.5 h-3.5 text-[#5C4D3C]" />
                  <span>
                    {isFreeSize
                      ? '사이즈 옵션 (SINGLE FREE)'
                      : isShoe
                        ? '사이즈 선택 (220 ~ 300mm)'
                        : '사이즈 선택 (XS ~ XXL)'}
                  </span>
                </span>
                {currentSize ? (
                  <span className="text-[#5C4D3C] font-semibold text-[11px]">
                    선택: {isFreeSize ? 'F (FREE)' : isShoe ? `${currentSize}mm` : currentSize}
                  </span>
                ) : (
                  <span
                    className={`text-[11px] font-semibold ${
                      sizeError ? 'text-rose-700' : 'text-[#8C7A5B]'
                    }`}
                  >
                    사이즈를 선택해 주세요
                  </span>
                )}
              </div>

              {isFreeSize ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundEffects.playClick();
                      setSelectedSize('F');
                      setSizeError(false);
                    }}
                    className="px-4 py-2 text-xs font-bold rounded-lg border border-[#141414] bg-[#141414] text-[#FAF9F6]"
                  >
                    F (FREE)
                  </button>
                  <span className="text-[11px] text-[#6E6D68]">
                    단일 프리 사이즈 · 실측 예상 규격(cm) 자동 제공
                  </span>
                </div>
              ) : (
                <div
                  className={`p-2 rounded-xl border transition-colors ${
                    sizeError && !currentSize
                      ? 'border-rose-400 bg-rose-50/50'
                      : 'border-transparent p-0'
                  }`}
                >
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
                          setSizeError(false);
                        }}
                        className={`py-2 px-2 text-xs font-bold rounded-lg border transition-all text-center tabular-nums ${
                          currentSize === size
                            ? 'border-[#141414] bg-[#141414] text-[#FAF9F6]'
                            : 'border-[#E5E3DD] bg-[#FFFFFF] text-[#141414] hover:border-[#8C7A5B]'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                  {sizeError && !currentSize && (
                    <p className="mt-2 text-xs font-semibold text-rose-700 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>사이즈를 선택하신 후 장바구니 담기 및 구매를 진행해 주세요.</span>
                    </p>
                  )}
                </div>
              )}

              {/* Detailed Size Measurement Chart / Free Estimated cm Dimensions */}
              {isFreeSize && product.freeDimensions && product.freeDimensions.length > 0 ? (
                <div className="mt-3 rounded-xl border border-[#E5E3DD] overflow-hidden bg-[#FFFFFF]">
                  <div className="px-3 py-2 bg-[#F7F6F2] border-b border-[#E5E3DD] flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#141414]">
                      F (FREE) 예상 실측 규격 (cm)
                    </span>
                    <span className="text-[10px] text-[#6E6D68]">카테고리 기준 자동 산출</span>
                  </div>
                  <div className="grid grid-cols-2 divide-x divide-y divide-[#E5E3DD] text-xs">
                    {product.freeDimensions.map((dim) => (
                      <div key={dim.label} className="p-2.5 flex flex-col gap-0.5 bg-[#FFFFFF]">
                        <span className="text-[10px] text-[#6E6D68] font-medium">{dim.label}</span>
                        <span className="font-bold text-[#141414] tabular-nums">{dim.value}</span>
                      </div>
                    ))}
                  </div>
                  {activeMeasurement?.guideNote && (
                    <div className="px-3 py-2 bg-[#F3EFE8] border-t border-[#DED6C6] text-[11px] text-[#141414] flex items-center justify-between gap-2">
                      <span className="font-bold shrink-0">F 규격 가이드</span>
                      <span className="text-right text-[#5C4D3C]">{activeMeasurement.guideNote}</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-3 rounded-xl border border-[#E5E3DD] overflow-hidden bg-[#FFFFFF]">
                  <div className="px-3 py-2 bg-[#F7F6F2] border-b border-[#E5E3DD] flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#141414]">
                      상세 실측 사이즈 스펙표 ({isShoe ? 'mm / cm' : 'cm'})
                    </span>
                    <span className="text-[10px] text-[#6E6D68]">행을 클릭해 사이즈 변경 가능</span>
                  </div>
                  <div className={`overflow-x-auto ${isShoe ? 'max-h-56 overflow-y-auto' : ''}`}>
                    <table className="w-full text-[11px] text-center tabular-nums">
                      <thead className="sticky top-0 z-10 bg-[#F7F6F2]">
                        <tr className="bg-[#F7F6F2] text-[#6E6D68] border-b border-[#E5E3DD]">
                          {tableHeaders.map((hdr) => (
                            <th key={hdr} className="py-2 px-2 font-semibold whitespace-nowrap">
                              {hdr}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5E3DD]">
                        {product.sizeChart.map((row) => {
                          const isRowActive = row.size === currentSize;
                          return (
                            <tr
                              key={row.size}
                              onClick={() => {
                                soundEffects.playClick();
                                setSelectedSize(row.size);
                                setSizeError(false);
                              }}
                              className={`cursor-pointer transition-colors ${
                                isRowActive
                                  ? 'bg-[#F3EFE8] text-[#141414] font-bold'
                                  : 'text-[#6E6D68] hover:bg-[#F7F6F2]'
                              }`}
                            >
                              <td className="py-2 px-2">
                                <span
                                  className={`inline-flex items-center justify-center px-1.5 py-0.5 rounded ${
                                    isRowActive
                                      ? 'bg-[#5C4D3C] text-[#FAF9F6] font-bold'
                                      : 'text-[#141414] font-semibold'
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
                  {activeMeasurement ? (
                    <div className="px-3 py-2 bg-[#F3EFE8] border-t border-[#DED6C6] text-[11px] text-[#141414] flex items-center justify-between gap-2">
                      <span className="font-bold shrink-0">
                        {isShoe ? `${currentSize}mm 사이즈 가이드` : `${currentSize} 핏 가이드`}
                      </span>
                      <span className="text-right text-[#5C4D3C]">{activeMeasurement.guideNote}</span>
                    </div>
                  ) : (
                    <div className="px-3 py-2 bg-[#F7F6F2] border-t border-[#E5E3DD] text-[11px] text-[#6E6D68] flex items-center justify-between gap-2">
                      <span className="font-semibold shrink-0">사이즈 가이드</span>
                      <span className="text-right">
                        위 사이즈 버튼 또는 표의 행을 클릭해 원하시는 사이즈를 선택해 주세요.
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Fabric & Material Spec Sheet */}
            <div className="mt-5 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#6E6D68]">
                원단 및 실루엣 스펙
              </h4>
              <div className="p-3.5 bg-[#F7F6F2] rounded-xl border border-[#E5E3DD] space-y-2 text-xs">
                <div className="flex items-start justify-between gap-4">
                  <span className="text-[#6E6D68] shrink-0">원단 / 소재</span>
                  <span className="text-right text-[#141414] font-medium">{product.fabric}</span>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <span className="text-[#6E6D68] shrink-0">세부 사양</span>
                  <span className="text-right text-[#6E6D68] text-[11px]">{product.fabricDetail}</span>
                </div>
                <div className="pt-2 border-t border-[#E5E3DD] grid grid-cols-2 gap-2 text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-[#6E6D68]">두께감</span>
                    <span className="text-[#141414] font-medium">{product.specs.thickness}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6E6D68]">신축성</span>
                    <span className="text-[#141414] font-medium">{product.specs.stretch}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6E6D68]">비침</span>
                    <span className="text-[#141414] font-medium">{product.specs.transparency}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6E6D68]">핏/터치</span>
                    <span className="text-[#141414] font-medium">{product.specs.fit}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Description & Tags */}
            <div className="mt-4">
              <p className="text-xs text-[#6E6D68] leading-relaxed">{product.description}</p>
              <div className="flex flex-wrap gap-1.5 mt-2.5">
                {product.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[11px] text-[#6E6D68] bg-[#F1F0EC] px-2 py-0.5 rounded border border-[#E5E3DD]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Verified Customer Reviews */}
            <div className="mt-5">
              <h4 className="text-xs font-bold text-[#141414] mb-2">구매 고객 리뷰</h4>
              <div className="space-y-2">
                {product.reviews.map((rev, idx) => (
                  <div key={idx} className="p-3 bg-[#F7F6F2] rounded-xl border border-[#E5E3DD] text-xs">
                    <div className="flex items-center justify-between text-[11px] text-[#6E6D68] mb-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#141414]">{rev.user}</span>
                        <span>({rev.specs})</span>
                      </div>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3 h-3 ${
                              s <= rev.stars ? 'fill-[#8C7A5B] text-[#8C7A5B]' : 'fill-[#E5E3DD] text-[#E5E3DD]'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-[#141414] text-xs leading-relaxed">"{rev.comment}"</p>
                    <p className="text-[11px] text-[#9A9891] mt-1">구매 옵션: {rev.sizeBought}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="mt-6 pt-4 border-t border-[#E5E3DD] space-y-2.5">
            {sizeError && !currentSize && (
              <p className="text-xs font-semibold text-rose-700 flex items-center gap-1.5 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>컬러와 사이즈를 먼저 선택해 주세요.</span>
              </p>
            )}
            <div className="flex gap-2">
              <button
                onClick={() => runWithSelectedSize(onBuyNow)}
                className="flex-1 py-3.5 px-5 rounded-xl font-bold text-sm bg-[#141414] text-[#FAF9F6] hover:bg-[#2A2926] transition-all flex items-center justify-center gap-2 active:scale-[0.99]"
              >
                <span>구매하기</span>
              </button>
              <button
                onClick={() => runWithSelectedSize(onAddToCart)}
                className="flex-1 py-3.5 px-4 rounded-xl border border-[#E5E3DD] bg-[#FFFFFF] hover:border-[#141414] text-[#141414] text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>장바구니 담기</span>
              </button>
              <button
                onClick={handleShare}
                className="py-3.5 px-3.5 rounded-xl border border-[#E5E3DD] bg-[#F7F6F2] hover:bg-[#F1F0EC] text-[#141414] text-xs font-medium flex items-center gap-1.5 transition-colors shrink-0"
                title="상품 링크 복사"
              >
                <Share2 className="w-4 h-4" />
                <span className="hidden sm:inline">{copiedMessage || '공유'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => runWithSelectedSize(onOpenRoulette)}
              className="w-full py-2 px-3 rounded-lg bg-[#F3EFE8] hover:bg-[#EAE3D5] border border-[#DED6C6] text-[#5C4D3C] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#8C7A5B]" />
              <span>결제 시 최대 10,000원 럭키 룰렛 할인 적용 가능 · 룰렛 미리 돌리기</span>
            </button>

            <div className="flex items-center justify-center gap-4 pt-1 text-[11px] text-[#6E6D68]">
              <span className="flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-[#8C7A5B]" /> 전상품 무료배송
              </span>
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#8C7A5B]" /> 100% 정품 보증
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
