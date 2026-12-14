import React, { useState, useEffect, useRef } from 'react';
import { Ticket, RotateCw, CheckCircle2, AlertCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { ROULETTE_SLICES, RouletteOption } from '../data/clothesData';
import { soundEffects } from '../utils/soundEffects';

export interface LuxuryRouletteWheelProps {
  compact?: boolean;
  initialResult?: RouletteOption | null;
  disabled?: boolean;
  spinButtonLabel?: string;
  onSpinStart?: () => void;
  onSpinComplete: (result: RouletteOption) => void;
}

export const LuxuryRouletteWheel: React.FC<LuxuryRouletteWheelProps> = ({
  compact = false,
  initialResult = null,
  disabled = false,
  spinButtonLabel = '시크릿 혜택 추첨하기',
  onSpinStart,
  onSpinComplete,
}) => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotationAngle, setRotationAngle] = useState(0);
  const [result, setResult] = useState<RouletteOption | null>(initialResult);
  const [hasSpun, setHasSpun] = useState(Boolean(initialResult));
  const [usedRetry, setUsedRetry] = useState(false);
  const [pointerTick, setPointerTick] = useState(false);
  const [fontsReady, setFontsReady] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const spinAnimationRef = useRef<number | null>(null);
  const lastSectorPassedRef = useRef<number>(-1);

  const sectorCount = ROULETTE_SLICES.length;
  const sectorAngle = 360 / sectorCount;

  useEffect(() => {
    setResult(initialResult);
    setHasSpun(Boolean(initialResult));
  }, [initialResult]);

  useEffect(() => {
    if (typeof document !== 'undefined' && 'fonts' in document) {
      document.fonts.ready.then(() => setFontsReady(true)).catch(() => {});
    }
    return () => {
      if (spinAnimationRef.current) {
        cancelAnimationFrame(spinAnimationRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const logicalSize = compact ? 248 : 352;
    const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 2, 3) : 2;
    if (canvas.width !== logicalSize * dpr || canvas.height !== logicalSize * dpr) {
      canvas.width = logicalSize * dpr;
      canvas.height = logicalSize * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const centerX = logicalSize / 2;
    const centerY = logicalSize / 2;
    const radius = logicalSize / 2 - (compact ? 12 : 16);

    ctx.clearRect(0, 0, logicalSize, logicalSize);

    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate((rotationAngle * Math.PI) / 180);

    // Outer Architectural Metallic Champagne & Matte Charcoal Bezel
    const outerGrad = ctx.createLinearGradient(-radius - 10, -radius - 10, radius + 10, radius + 10);
    outerGrad.addColorStop(0, '#38342F');
    outerGrad.addColorStop(0.5, '#181818');
    outerGrad.addColorStop(1, '#5C4D3C');
    ctx.beginPath();
    ctx.arc(0, 0, radius + (compact ? 7 : 10), 0, Math.PI * 2);
    ctx.fillStyle = outerGrad;
    ctx.fill();

    // Inner Brushed Alabaster Hairline Track (1px architectural border)
    ctx.beginPath();
    ctx.arc(0, 0, radius + (compact ? 3.5 : 4.5), 0, Math.PI * 2);
    ctx.fillStyle = '#FAF9F6';
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#C4B395';
    ctx.stroke();

    // Refined Segment Palette (Matte Charcoal, Champagne Bronze, Warm Alabaster, Espresso)
    const refinedPalette: Record<string, { bg: string; fg: string; sub: string }> = {
      'jackpot-10000': { bg: '#181818', fg: '#FAF9F6', sub: '#C4B395' },
      'coupon-5000': { bg: '#8C7A5B', fg: '#FAF9F6', sub: '#F3EFE8' },
      'coupon-1000': { bg: '#F4F2EC', fg: '#141414', sub: '#6E6D68' },
      'coupon-500': { bg: '#4A3F32', fg: '#FAF9F6', sub: '#D5C7AE' },
      'coupon-100': { bg: '#E7E4DC', fg: '#141414', sub: '#6E6D68' },
      'miss-boom': { bg: '#FAF9F6', fg: '#6E6D68', sub: '#9A9891' },
    };

    // Draw Precision Slices with 1px delicate hairline dividers
    ROULETTE_SLICES.forEach((slice, index) => {
      const startAngle = (index * sectorAngle * Math.PI) / 180;
      const endAngle = ((index + 1) * sectorAngle * Math.PI) / 180;
      const tone = refinedPalette[slice.id] || {
        bg: slice.color,
        fg: slice.textColor,
        sub: '#8C7A5B',
      };

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius, startAngle, endAngle);
      ctx.closePath();

      ctx.fillStyle = tone.bg;
      ctx.fill();

      // Delicate 1px Champagne-Stone Hairline Divider
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(196, 179, 149, 0.55)';
      ctx.stroke();

      // Subtle inner satin arc accent line
      ctx.beginPath();
      ctx.arc(0, 0, radius - (compact ? 4 : 6), startAngle + 0.03, endAngle - 0.03);
      ctx.lineWidth = 0.75;
      ctx.strokeStyle =
        tone.bg === '#181818' || tone.bg === '#8C7A5B' || tone.bg === '#4A3F32'
          ? 'rgba(250, 249, 246, 0.18)'
          : 'rgba(140, 122, 91, 0.22)';
      ctx.stroke();

      ctx.save();
      const textAngle = startAngle + (sectorAngle * Math.PI) / 360;
      ctx.rotate(textAngle);
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';

      const mainFontSize = compact ? 12 : 16.5;
      const subFontSize = compact ? 8 : 10;
      const mainOffset = compact ? radius - 14 : radius - 21;
      const subOffset = compact ? radius - 15 : radius - 22;

      ctx.fillStyle = tone.fg;
      ctx.font = `600 ${mainFontSize}px "Montserrat", "Pretendard Variable", sans-serif`;
      ctx.fillText(slice.name, mainOffset, compact ? -4 : -5.5);

      ctx.fillStyle = tone.sub;
      ctx.font = `italic 600 ${subFontSize}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText(slice.discount > 0 ? slice.badge : 'NEXT TIME', subOffset, compact ? 9 : 12.5);

      ctx.restore();
    });

    // Precision Perimeter Hairline Index Ticks (24 Minimal Markers)
    const tickCount = 24;
    for (let i = 0; i < tickCount; i++) {
      const angle = (i * (360 / tickCount) * Math.PI) / 180;
      const rInner = radius + (compact ? 1 : 1.5);
      const rOuter = radius + (compact ? 3.2 : 4.2);
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * rInner, Math.sin(angle) * rInner);
      ctx.lineTo(Math.cos(angle) * rOuter, Math.sin(angle) * rOuter);
      ctx.lineWidth = i % 4 === 0 ? 1.25 : 0.75;
      ctx.strokeStyle = i % 4 === 0 ? '#8C7A5B' : '#C4B395';
      ctx.stroke();
    }

    // Metallic Watch-Dial Hub Collar
    const collarRadius = compact ? 27 : 39;
    ctx.beginPath();
    ctx.arc(0, 0, collarRadius, 0, Math.PI * 2);
    ctx.fillStyle = '#FAF9F6';
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#C4B395';
    ctx.stroke();

    ctx.restore();

    // Static Minimalist Center Medallion
    const hubRadius = compact ? 21 : 31;
    ctx.beginPath();
    ctx.arc(centerX, centerY, hubRadius, 0, Math.PI * 2);
    ctx.fillStyle = '#141414';
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#8C7A5B';
    ctx.stroke();

    // Concentric inner 1px champagne ring inside medallion
    ctx.beginPath();
    ctx.arc(centerX, centerY, hubRadius - (compact ? 3 : 4), 0, Math.PI * 2);
    ctx.lineWidth = 0.75;
    ctx.strokeStyle = 'rgba(196, 179, 149, 0.45)';
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FAF9F6';
    ctx.font = `600 ${compact ? 7.5 : 10}px "Montserrat", sans-serif`;
    ctx.fillText('URBAN', centerX, centerY - (compact ? 3.5 : 5));
    ctx.fillStyle = '#C4B395';
    ctx.font = `italic 600 ${compact ? 7.5 : 10}px "Cormorant Garamond", Georgia, serif`;
    ctx.fillText('Draw', centerX, centerY + (compact ? 4.5 : 6));
  }, [rotationAngle, sectorAngle, fontsReady, compact]);

  const triggerSpin = () => {
    if (isSpinning || disabled) return;

    soundEffects.playClick();
    onSpinStart?.();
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
    const jitter = (Math.random() - 0.5) * (sectorAngle * 0.52);
    const extraSpins = 360 * (6 + Math.floor(Math.random() * 2));

    const currentModulo = rotationAngle % 360;
    const diff = (baseTargetAngle - currentModulo + 360) % 360;
    const finalAngle = rotationAngle + extraSpins + diff + jitter;

    const startAngle = rotationAngle;
    const duration = compact ? 3800 : 4400;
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
          soundEffects.playTick(450 + speed * 320);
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
        onSpinComplete(chosenSlice);

        if (chosenSlice.discount > 0) {
          soundEffects.playWinFanfare(chosenSlice.discount === 10000);
          confetti({
            particleCount: chosenSlice.discount === 10000 ? 85 : 42,
            spread: 60,
            origin: { y: 0.6 },
            colors: ['#8C7A5B', '#141414', '#C4B395', '#F1F0EC'],
          });
        } else {
          soundEffects.playMissSound();
        }
      }
    };

    spinAnimationRef.current = requestAnimationFrame(animateWheel);
  };

  const canRetry = hasSpun && result?.discount === 0 && !usedRetry && !isSpinning;

  return (
    <div className="flex flex-col items-center">
      {/* Wheel Stage + Minimalist Architectural Pointer Pin */}
      <div className="relative flex flex-col items-center justify-center pt-2">
        <div
          className={`absolute ${compact ? '-top-0.5' : '-top-1'} z-20 flex flex-col items-center transition-transform duration-75 ${
            pointerTick ? '-translate-y-0.5 scale-105' : 'translate-y-0'
          }`}
          aria-hidden="true"
        >
          {/* Jewel Cap */}
          <div
            className={`${
              compact ? 'w-2.5 h-2.5' : 'w-3 h-3'
            } rounded-full bg-[#141414] border border-[#C4B395] shadow-xs flex items-center justify-center`}
          >
            <span className="w-1 h-1 rounded-full bg-[#C4B395]" />
          </div>
          {/* Slender Minimalist Needle Pin */}
          <div
            className={`${
              compact ? 'w-2.5 h-3.5' : 'w-3 h-4.5'
            } -mt-0.5 bg-gradient-to-b from-[#8C7A5B] to-[#5C4D3C] [clip-path:polygon(50%_100%,10%_0%,90%_0%)]`}
          />
        </div>

        <canvas
          ref={canvasRef}
          width={compact ? 248 : 352}
          height={compact ? 248 : 352}
          className={
            compact
              ? 'w-[228px] h-[228px] sm:w-[248px] sm:h-[248px]'
              : 'w-[300px] h-[300px] sm:w-[352px] sm:h-[352px]'
          }
        />
      </div>

      {/* Action CTA or Editorial Coupon-Ticket Reveal */}
      {!hasSpun ? (
        <div className={compact ? 'mt-3.5 w-full' : 'mt-5 w-full flex flex-col items-center gap-2'}>
          <button
            type="button"
            onClick={triggerSpin}
            disabled={isSpinning || disabled}
            className={`${
              compact ? 'w-full py-2.5 px-4 text-xs' : 'w-full sm:w-80 py-3.5 px-6 text-sm'
            } rounded-xl font-semibold tracking-[0.04em] transition-all flex items-center justify-center gap-2 disabled:opacity-60 bg-[#141414] text-[#FAF9F6] hover:bg-[#2A2926] border border-[#302E2A] active:scale-[0.98]`}
          >
            {isSpinning ? (
              <>
                <RotateCw className="w-3.5 h-3.5 animate-spin text-[#C4B395]" />
                <span>시즌 혜택 추첨 진행 중...</span>
              </>
            ) : (
              <>
                <Ticket className="w-3.5 h-3.5 text-[#C4B395]" />
                <span>{spinButtonLabel}</span>
              </>
            )}
          </button>
          {!compact && (
            <p className="text-[11px] text-[#6E6D68] tracking-wide">
              10,000원 · 5,000원 · 1,000원 · 500원 · 100원 즉시 할인권 랜덤 발급
            </p>
          )}
        </div>
      ) : (
        result && (
          <div className="mt-3.5 w-full space-y-2.5 animate-in fade-in zoom-in-95 duration-300">
            {result.discount > 0 ? (
              /* Luxury Fashion Coupon Ticket Reveal */
              <div className="relative rounded-xl border border-[#C4B395] bg-[#FAF7F0] overflow-hidden shadow-[0_10px_24px_-16px_rgba(92,77,60,0.35)]">
                {/* Decorative Ticket Side Notches */}
                <span
                  aria-hidden="true"
                  className="absolute -left-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#FFFFFF] border border-[#C4B395]"
                />
                <span
                  aria-hidden="true"
                  className="absolute -right-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#FFFFFF] border border-[#C4B395]"
                />

                <div className="flex items-stretch">
                  {/* Ticket Left Editorial Label */}
                  <div className="px-4 py-3 flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 text-[10px] font-display font-semibold tracking-[0.12em] uppercase text-[#8C7A5B]">
                      <CheckCircle2 className="w-3 h-3 shrink-0" />
                      <span>{result.badge} BENEFIT TICKET</span>
                    </div>
                    <p className="text-xs font-bold text-[#141414] mt-1 truncate">
                      {result.name} 즉시 할인 쿠폰 발급
                    </p>
                    <p className="text-[11px] text-[#6E6D68] mt-0.5 line-clamp-1">
                      {result.message}
                    </p>
                  </div>

                  {/* Perforated Divider + Amount Stub */}
                  <div className="px-4 py-3 border-l border-dashed border-[#D2C5AD] bg-[#F3EFE6]/70 flex flex-col items-end justify-center shrink-0 tabular-nums">
                    <span className="font-serif-editorial italic text-[11px] text-[#8C7A5B] leading-none">
                      Instant Off
                    </span>
                    <span className="text-base font-extrabold font-display text-[#5C4D3C] mt-1">
                      -₩{result.discount.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              /* Quiet Editorial Consolation Card */
              <div className="p-3 rounded-xl border border-[#E5E3DD] bg-[#FAF9F6] flex items-center justify-between gap-2 text-[#6E6D68]">
                <div className="flex items-center gap-2 min-w-0">
                  <AlertCircle className="w-4 h-4 text-[#9A9891] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#141414] truncate">
                      이번 추첨에서는 미당첨되었습니다
                    </p>
                    <p className="text-[11px] text-[#6E6D68] truncate">{result.message}</p>
                  </div>
                </div>
                <span className="text-xs font-display font-bold text-[#9A9891] tabular-nums shrink-0">
                  0원
                </span>
              </div>
            )}

            {canRetry && (
              <button
                type="button"
                onClick={() => {
                  setUsedRetry(true);
                  triggerSpin();
                }}
                className="w-full py-2 px-3 rounded-lg border border-[#E5E3DD] hover:border-[#8C7A5B] bg-[#FAF9F6] text-[#141414] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <RotateCw className="w-3.5 h-3.5 text-[#8C7A5B]" />
                <span>시크릿 드로우 1회 무료 재도전</span>
              </button>
            )}
          </div>
        )
      )}
    </div>
  );
};
