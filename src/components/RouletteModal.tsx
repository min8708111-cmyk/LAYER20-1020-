import React, { useState, useEffect, useRef } from 'react';
import { X, Sparkles, AlertCircle, CheckCircle2, ArrowRight, RotateCw, ShieldCheck } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Product, ColorOption, ROULETTE_SLICES, RouletteOption } from '../data/clothesData';
import { soundEffects } from '../utils/soundEffects';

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
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotationAngle, setRotationAngle] = useState(0);
  const [result, setResult] = useState<RouletteOption | null>(null);
  const [hasSpun, setHasSpun] = useState(false);
  const [pointerTick, setPointerTick] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const spinAnimationRef = useRef<number | null>(null);
  const lastSectorPassedRef = useRef<number>(-1);

  const sectorCount = ROULETTE_SLICES.length;
  const sectorAngle = 360 / sectorCount;

  useEffect(() => {
    if (isOpen) {
      setResult(null);
      setHasSpun(false);
      setIsSpinning(false);
      lastSectorPassedRef.current = -1;
    }
    return () => {
      if (spinAnimationRef.current) {
        cancelAnimationFrame(spinAnimationRef.current);
      }
    };
  }, [isOpen]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = width / 2 - 14;

    ctx.clearRect(0, 0, width, height);

    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate((rotationAngle * Math.PI) / 180);

    // Outer Minimal White Rim
    ctx.beginPath();
    ctx.arc(0, 0, radius + 9, 0, Math.PI * 2);
    ctx.fillStyle = '#E5E5E5';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, radius + 4, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#D4D4D4';
    ctx.stroke();

    // Draw Slices
    ROULETTE_SLICES.forEach((slice, index) => {
      const startAngle = (index * sectorAngle * Math.PI) / 180;
      const endAngle = ((index + 1) * sectorAngle * Math.PI) / 180;

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius, startAngle, endAngle);
      ctx.closePath();

      ctx.fillStyle = slice.color;
      ctx.fill();

      ctx.lineWidth = 2;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();

      ctx.save();
      const textAngle = startAngle + (sectorAngle * Math.PI) / 360;
      ctx.rotate(textAngle);
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';

      ctx.fillStyle = slice.textColor;
      ctx.font = 'bold 21px Outfit, Pretendard, sans-serif';
      ctx.fillText(slice.name, radius - 26, -4);

      ctx.fillStyle = slice.textColor === '#FFFFFF' ? 'rgba(255,255,255,0.75)' : '#525252';
      ctx.font = '700 10px Pretendard, sans-serif';
      ctx.fillText(slice.discount > 0 ? 'DISCOUNT' : 'NEXT TIME', radius - 28, 16);

      ctx.restore();
    });

    // Rim studs
    const studCount = 24;
    for (let i = 0; i < studCount; i++) {
      const angle = (i * (360 / studCount) * Math.PI) / 180;
      const sx = Math.cos(angle) * (radius + 2);
      const sy = Math.sin(angle) * (radius + 2);
      ctx.beginPath();
      ctx.arc(sx, sy, 2, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 === 0 ? '#171717' : '#A3A3A3';
      ctx.fill();
    }

    // Hub Border
    ctx.beginPath();
    ctx.arc(0, 0, 42, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#E5E5E5';
    ctx.stroke();

    ctx.restore();

    // Center Static Hub
    ctx.beginPath();
    ctx.arc(centerX, centerY, 32, 0, Math.PI * 2);
    ctx.fillStyle = '#171717';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#2563EB';
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 11px Outfit, sans-serif';
    ctx.fillText('LUCKY', centerX, centerY - 6);
    ctx.fillStyle = '#60A5FA';
    ctx.font = '800 10px Outfit, sans-serif';
    ctx.fillText('DROP', centerX, centerY + 7);
  }, [rotationAngle, sectorAngle]);

  const handleSpin = () => {
    if (isSpinning || !product) return;

    soundEffects.playClick();
    setIsSpinning(true);
    setResult(null);

    const totalWeight = ROULETTE_SLICES.reduce((acc, curr) => acc + curr.probabilityWeight, 0);
    let rand = Math.random() * totalWeight;
    let chosenIndex = 0;

    for (let i = 0; i < ROULETTE_SLICES.length; i++) {
      if (rand < ROULETTE_SLICES[i].probabilityWeight) {
        chosenIndex = i;
        break;
      }
      rand -= ROULETTE_SLICES[i].probabilityWeight;
    }

    const chosenSlice = ROULETTE_SLICES[chosenIndex];
    const sliceCenterAngle = (chosenIndex + 0.5) * sectorAngle;
    const baseTargetAngle = 270 - sliceCenterAngle;
    const jitter = (Math.random() - 0.5) * (sectorAngle * 0.55);
    const extraSpins = 360 * (6 + Math.floor(Math.random() * 2));

    const currentModulo = rotationAngle % 360;
    const diff = (baseTargetAngle - currentModulo + 360) % 360;
    const finalAngle = rotationAngle + extraSpins + diff + jitter;

    const startAngle = rotationAngle;
    const duration = 4500;
    const startTime = performance.now();

    const animateWheel = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 4);
      const current = startAngle + (finalAngle - startAngle) * easeOut;

      setRotationAngle(current);

      const relativePointerAngle = (270 - (current % 360) + 360) % 360;
      const currentSector = Math.floor(relativePointerAngle / sectorAngle);

      if (currentSector !== lastSectorPassedRef.current) {
        lastSectorPassedRef.current = currentSector;
        const speed = 1 - progress;
        if (speed > 0.05) {
          soundEffects.playTick(450 + speed * 300);
          setPointerTick(true);
          setTimeout(() => setPointerTick(false), 60);
        }
      }

      if (progress < 1) {
        spinAnimationRef.current = requestAnimationFrame(animateWheel);
      } else {
        setIsSpinning(false);
        setHasSpun(true);
        setResult(chosenSlice);

        if (chosenSlice.discount > 0) {
          soundEffects.playWinFanfare(chosenSlice.discount === 10000);
          confetti({
            particleCount: chosenSlice.discount === 10000 ? 110 : 55,
            spread: 68,
            origin: { y: 0.6 },
            colors: ['#2563EB', '#171717', '#60A5FA', '#E5E5E5']
          });
        } else {
          soundEffects.playMissSound();
        }
      }
    };

    spinAnimationRef.current = requestAnimationFrame(animateWheel);
  };

  if (!isOpen || !product) return null;

  const finalPrice = Math.max(0, product.price - (result?.discount || 0));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/50 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={() => !isSpinning && onClose()}
    >
      <div
        className="relative w-full max-w-xl bg-white border border-neutral-200 rounded-2xl p-6 shadow-2xl overflow-hidden max-h-[92vh] overflow-y-auto text-neutral-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="flex items-start justify-between pb-4 border-b border-neutral-200">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-xs text-blue-600 tracking-wider uppercase">
                LUCKY ROULETTE EVENT
              </span>
              <span className="text-neutral-300">·</span>
              <span className="text-xs text-neutral-500">URBAN SILHOUETTE 즉시 할인</span>
            </div>
            <h3 className="text-xl font-bold text-neutral-900 mt-1">구매 전 랜덤 할인권 돌림판</h3>
          </div>
          <button
            onClick={onClose}
            disabled={isSpinning}
            className="p-1.5 text-neutral-400 hover:text-neutral-900 rounded-lg hover:bg-neutral-100 transition-colors disabled:opacity-50"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Selected Product Preview */}
        <div className="mt-4 p-3 bg-neutral-50 rounded-xl border border-neutral-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={(selectedColor && product.colorImages?.[selectedColor.name]) || product.image}
              alt={`${product.name} - ${selectedColor?.name || product.color}`}
              className="w-12 h-14 object-contain p-0.5 rounded-lg border border-neutral-200 shrink-0 bg-white"
              referrerPolicy="no-referrer"
            />
            <div className="min-w-0">
              <p className="text-[11px] text-neutral-500 font-semibold uppercase tracking-wide truncate">
                {product.brand}
              </p>
              <h4 className="text-sm font-semibold text-neutral-900 truncate">{product.name}</h4>
              {(selectedColor || selectedSize) && (
                <p className="text-[11px] text-neutral-500 mt-0.5">
                  {selectedColor?.name || product.color} · {selectedSize || product.sizes[0]}
                </p>
              )}
            </div>
          </div>
          <div className="text-right shrink-0 tabular-nums">
            <span className="text-xs text-neutral-400 line-through mr-1.5">
              ₩{product.originalPrice.toLocaleString()}
            </span>
            <span className="text-sm font-bold text-neutral-900">
              ₩{product.price.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Roulette Stage */}
        <div className="relative mt-6 flex flex-col items-center justify-center">
          {/* Mechanical Pointer */}
          <div
            className={`absolute -top-3 z-20 flex flex-col items-center transition-transform duration-75 ${
              pointerTick ? '-translate-y-1 scale-105' : 'translate-y-0'
            }`}
          >
            <div className="w-5 h-7 bg-blue-600 shadow-md [clip-path:polygon(50%_100%,0%_0%,100%_0%)]" />
            <div className="w-2.5 h-2.5 rounded-full bg-white -mt-5 border border-neutral-900" />
          </div>

          <div className="relative w-[320px] h-[320px] sm:w-[360px] sm:h-[360px] flex items-center justify-center">
            <canvas
              ref={canvasRef}
              width={360}
              height={360}
              className="w-[320px] h-[320px] sm:w-[360px] sm:h-[360px] drop-shadow-[0_12px_24px_rgba(0,0,0,0.08)]"
            />
          </div>

          {!hasSpun && (
            <div className="mt-5 w-full flex flex-col items-center gap-2">
              <button
                onClick={handleSpin}
                disabled={isSpinning}
                className="w-full sm:w-80 py-3.5 px-6 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-60 bg-neutral-900 text-white hover:bg-neutral-800 active:scale-[0.98]"
              >
                {isSpinning ? (
                  <>
                    <RotateCw className="w-4 h-4 animate-spin" />
                    <span>돌림판 회전 중...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-blue-400" />
                    <span>돌림판 돌리고 할인권 받기</span>
                  </>
                )}
              </button>
              <p className="text-xs text-neutral-500">
                10,000원 · 5,000원 · 1,000원 · 500원 · 100원 · 꽝 중 랜덤 당첨
              </p>
            </div>
          )}
        </div>

        {/* Result Breakdown */}
        {hasSpun && result && (
          <div className="mt-5 animate-in slide-in-from-bottom duration-300">
            <div
              className={`p-4 rounded-xl border ${
                result.discount > 0
                  ? 'bg-blue-50 border-blue-200 text-blue-950'
                  : 'bg-neutral-50 border-neutral-200 text-neutral-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {result.discount > 0 ? (
                    <CheckCircle2 className="w-5 h-5 text-blue-600" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-neutral-500" />
                  )}
                  <span className="font-bold text-sm text-neutral-900">{result.badge}</span>
                </div>
                <span className="text-lg font-extrabold font-display text-neutral-900 tabular-nums">
                  {result.name === '꽝' ? '다음 기회에' : `-${result.discount.toLocaleString()}원`}
                </span>
              </div>
              <p className="text-xs text-neutral-600 mt-1">{result.message}</p>
            </div>

            <div className="mt-3 p-3.5 bg-neutral-50 rounded-xl border border-neutral-200 text-xs space-y-1.5 tabular-nums">
              <div className="flex justify-between text-neutral-500">
                <span>상품 금액</span>
                <span className="text-neutral-900 font-medium">₩{product.price.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-blue-600 font-semibold">
                <span>룰렛 할인 혜택</span>
                <span>-{result.discount.toLocaleString()}원</span>
              </div>
              <div className="flex justify-between text-neutral-500">
                <span>배송비</span>
                <span className="text-neutral-900 font-medium">0원 (전상품 무료배송)</span>
              </div>
              <div className="pt-2 border-t border-neutral-200 flex justify-between text-sm font-bold text-neutral-900">
                <span>최종 결제 예정 금액</span>
                <span className="text-blue-600 text-base">₩{finalPrice.toLocaleString()}</span>
              </div>
            </div>

            <div className="mt-4 flex flex-col sm:flex-row gap-2">
              {result.discount === 0 && (
                <button
                  onClick={() => {
                    setHasSpun(false);
                    setResult(null);
                  }}
                  className="py-3 px-4 rounded-xl border border-neutral-300 hover:border-neutral-900 text-neutral-700 hover:text-neutral-900 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors bg-white"
                >
                  <RotateCw className="w-4 h-4" />
                  <span>1회 재도전 찬스</span>
                </button>
              )}
              <button
                onClick={() => onApplyDiscountAndBuy(product, result, selectedColor, selectedSize)}
                className="flex-1 py-3 px-5 rounded-xl font-bold text-sm bg-neutral-900 text-white hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                <span>할인 적용하고 바로 구매하기</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Trust Badges */}
        <div className="mt-5 pt-3 border-t border-neutral-200 flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-[11px] text-neutral-500">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-neutral-700" />
            100% 공식 정품 보증
          </span>
          <span className="text-neutral-300">·</span>
          <span>무료 사이즈 교환 1회</span>
          <span className="text-neutral-300">·</span>
          <span>오후 2시 이전 주문 당일 출고</span>
        </div>
      </div>
    </div>
  );
};
