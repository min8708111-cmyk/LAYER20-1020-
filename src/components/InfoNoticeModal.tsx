import React, { useState, useEffect } from 'react';
import { X, Bell, Sparkles, Clock, Truck, ShieldCheck, Gift, Flame } from 'lucide-react';
import { soundEffects } from '../utils/soundEffects';

interface InfoNoticeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenRoulette: () => void;
}

export const InfoNoticeModal: React.FC<InfoNoticeModalProps> = ({
  isOpen,
  onClose,
  onOpenRoulette,
}) => {
  const [activeTab, setActiveTab] = useState<'ads' | 'sale' | 'delivery'>('sale');

  const [timeLeft, setTimeLeft] = useState({
    days: 3,
    hours: 14,
    minutes: 28,
    seconds: 40,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        if (prev.days > 0) return { ...prev, days: prev.days - 1, hours: 23, minutes: 59, seconds: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/50 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl bg-white border border-neutral-200 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col text-neutral-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="flex items-center justify-between p-5 border-b border-neutral-200 bg-white">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 border border-blue-200 flex items-center justify-center">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-mono font-bold text-blue-600 uppercase tracking-wider">
                URBAN SILHOUETTE NOTICE
              </span>
              <h3 className="text-base font-bold text-neutral-900">혜택 및 이벤트 알림 센터</h3>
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

        {/* Tab Controls */}
        <div className="grid grid-cols-3 p-2 bg-neutral-50 border-b border-neutral-200 gap-1.5 text-xs font-semibold">
          <button
            onClick={() => {
              soundEffects.playClick();
              setActiveTab('sale');
            }}
            className={`py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'sale'
                ? 'bg-white text-neutral-900 shadow-sm border border-neutral-200'
                : 'text-neutral-500 hover:text-neutral-900'
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-blue-600" />
            <span>할인 기간 알림</span>
          </button>

          <button
            onClick={() => {
              soundEffects.playClick();
              setActiveTab('ads');
            }}
            className={`py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'ads'
                ? 'bg-white text-neutral-900 shadow-sm border border-neutral-200'
                : 'text-neutral-500 hover:text-neutral-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span>캠페인 & 쿠폰</span>
          </button>

          <button
            onClick={() => {
              soundEffects.playClick();
              setActiveTab('delivery');
            }}
            className={`py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'delivery'
                ? 'bg-white text-neutral-900 shadow-sm border border-neutral-200'
                : 'text-neutral-500 hover:text-neutral-900'
            }`}
          >
            <Truck className="w-3.5 h-3.5 text-blue-600" />
            <span>배송 & 교환 안내</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1 bg-white">
          {activeTab === 'sale' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200">
                <div className="flex items-center justify-between text-xs font-bold mb-2">
                  <span className="flex items-center gap-1 text-blue-600">
                    <Flame className="w-3.5 h-3.5" />
                    26SS 시즌오프 아카이브 세일 마감 임박
                  </span>
                  <span className="font-mono text-neutral-400">TIME REMAINING</span>
                </div>

                <div className="grid grid-cols-4 gap-2 text-center my-3 font-mono tabular-nums">
                  <div className="p-2.5 bg-white rounded-lg border border-neutral-200">
                    <span className="block text-2xl font-black text-neutral-900">{timeLeft.days}</span>
                    <span className="text-[10px] text-neutral-400">DAYS</span>
                  </div>
                  <div className="p-2.5 bg-white rounded-lg border border-neutral-200">
                    <span className="block text-2xl font-black text-neutral-900">
                      {String(timeLeft.hours).padStart(2, '0')}
                    </span>
                    <span className="text-[10px] text-neutral-400">HOURS</span>
                  </div>
                  <div className="p-2.5 bg-white rounded-lg border border-neutral-200">
                    <span className="block text-2xl font-black text-neutral-900">
                      {String(timeLeft.minutes).padStart(2, '0')}
                    </span>
                    <span className="text-[10px] text-neutral-400">MINS</span>
                  </div>
                  <div className="p-2.5 bg-white rounded-lg border border-neutral-200">
                    <span className="block text-2xl font-black text-blue-600">
                      {String(timeLeft.seconds).padStart(2, '0')}
                    </span>
                    <span className="text-[10px] text-neutral-400">SECS</span>
                  </div>
                </div>

                <p className="text-xs text-neutral-600 leading-relaxed">
                  URBAN SILHOUETTE 전 카테고리 베스트 품목 <strong>최대 35% 기본 할인</strong>과 결제 시 럭키 룰렛 즉시 할인권이 중복 적용됩니다.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-neutral-900 flex items-center gap-1.5">
                    <Gift className="w-4 h-4 text-blue-600" />
                    럭키 돌림판 즉시 할인 이벤트 안내
                  </span>
                  <span className="text-blue-600 font-bold text-[11px]">진행 중</span>
                </div>
                <div className="space-y-1 text-neutral-600 text-[11px]">
                  <p>· 대상 품목: 상의, 하의, 아우터, 슈즈, 모자/액세서리, 가방 전 품목</p>
                  <p>· 당첨 혜택: 10,000원 / 5,000원 / 1,000원 / 500원 / 100원 / 꽝</p>
                  <p>· 추가 코드: 결제창에서 프로모션 코드 <strong className="font-mono text-neutral-900">URBAN10</strong> 입력 시 10% 추가 할인</p>
                </div>

                <button
                  onClick={() => {
                    onClose();
                    onOpenRoulette();
                  }}
                  className="w-full mt-2 py-2.5 px-4 rounded-lg bg-neutral-900 text-white font-bold text-xs hover:bg-neutral-800 transition-colors flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                  <span>돌림판 이벤트 바로 참여하기</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'ads' && (
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-bold border border-blue-200">
                    COUPON CODE
                  </span>
                  <span className="text-neutral-400 text-[11px]">즉시 적용 가능</span>
                </div>
                <h4 className="text-sm font-bold text-neutral-900">
                  첫 구매 웰컴 프로모션 코드 공개 (URBAN10 / WELCOME5000)
                </h4>
                <p className="text-xs text-neutral-600 leading-relaxed">
                  주문서 작성 단계의 쿠폰 코드 입력란에 <strong className="font-mono text-neutral-900">URBAN10</strong>(10% 할인) 또는 <strong className="font-mono text-neutral-900">WELCOME5000</strong>(5,000원 할인)을 입력해 보세요.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="bg-neutral-900 text-white px-2 py-0.5 rounded font-bold">
                    26SS EDITORIAL
                  </span>
                  <span className="text-neutral-400 text-[11px]">시즌 신상 입고</span>
                </div>
                <h4 className="text-sm font-bold text-neutral-900">
                  머슬핏 티셔츠부터 벌룬·플레어 데님까지 90종 큐레이션 확장
                </h4>
                <p className="text-xs text-neutral-600 leading-relaxed">
                  6개 핵심 카테고리별 15종씩 엄선된 실루엣과 원단으로 나만의 모던 남성 데일리 룩을 완성하세요.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'delivery' && (
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 space-y-3">
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-blue-600" />
                  <h4 className="text-sm font-bold text-neutral-900">오늘 출발 무료배송 안내</h4>
                </div>
                <p className="text-xs text-neutral-600 leading-relaxed">
                  평일 <strong className="text-neutral-900">오후 2시 이전 결제 완료 건</strong>은 당일 발송되어 다음 날 수령 가능합니다.
                </p>
                <div className="p-3 bg-white rounded-lg border border-neutral-200 text-[11px] text-neutral-600 space-y-1.5">
                  <div className="flex justify-between">
                    <span>기본 배송비</span>
                    <span className="text-neutral-900 font-bold">0원 (전 상품 무료배송)</span>
                  </div>
                  <div className="flex justify-between">
                    <span>도서산간 추가 배송비</span>
                    <span className="text-neutral-900 font-bold">본사 전액 지원</span>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 space-y-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-blue-600" />
                  <h4 className="text-sm font-bold text-neutral-900">100% 정품 보증 & 무료 사이즈 교환 1회</h4>
                </div>
                <p className="text-xs text-neutral-600 leading-relaxed">
                  온라인 구매 시 핏이나 사이즈 고민을 덜어드리기 위해 첫 주문 상품에 한해 무료 사이즈 교환 1회를 지원합니다.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-neutral-200 bg-neutral-50 flex items-center justify-between text-xs">
          <button
            onClick={() => {
              sessionStorage.setItem('urban_notice_closed', 'true');
              onClose();
            }}
            className="text-neutral-500 hover:text-neutral-900 transition-colors"
          >
            오늘 하루 보지 않기
          </button>

          <button
            onClick={onClose}
            className="py-2 px-5 rounded-lg font-bold text-xs bg-neutral-900 hover:bg-neutral-800 text-white transition-colors"
          >
            확인
          </button>
        </div>
      </div>
    </div>
  );
};
