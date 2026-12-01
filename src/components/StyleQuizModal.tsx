import React, { useState } from 'react';
import { X, Check, ArrowRight, RotateCcw, Compass } from 'lucide-react';
import { Product } from '../data/clothesData';
import { soundEffects } from '../utils/soundEffects';

interface StyleQuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyRecommendations: (filteredProducts: Product[], moodTitle: string) => void;
  allProducts: Product[];
}

export const StyleQuizModal: React.FC<StyleQuizModalProps> = ({
  isOpen,
  onClose,
  onApplyRecommendations,
  allProducts,
}) => {
  const [step, setStep] = useState<number>(1);
  const [selectedStyle, setSelectedStyle] = useState<string>('');
  const [selectedFit, setSelectedFit] = useState<string>('');
  const [selectedOccasion, setSelectedOccasion] = useState<string>('');
  const [selectedBudget, setSelectedBudget] = useState<number | null>(null);
  const [selectedPalette, setSelectedPalette] = useState<string>('');

  if (!isOpen) return null;

  const handleNext = () => {
    soundEffects.playClick();
    if (step < 4) {
      setStep(step + 1);
    } else {
      let matches = allProducts.filter((p) => {
        const matchesStyle = !selectedStyle || p.style === selectedStyle;
        const matchesFit = !selectedFit || p.specs.fit === selectedFit;
        const matchesBudget = selectedBudget === null || p.price <= selectedBudget;
        return matchesStyle && (matchesFit || matchesBudget);
      });

      if (matches.length === 0) {
        matches = allProducts.filter((p) => !selectedStyle || p.style === selectedStyle);
      }
      if (matches.length === 0) {
        matches = allProducts.slice(0, 8);
      }

      soundEffects.playWinFanfare(false);
      onApplyRecommendations(
        matches,
        `${selectedStyle || '모던'} · ${selectedFit || '맞춤 실루엣'} 큐레이션`
      );
      onClose();
    }
  };

  const resetQuiz = () => {
    soundEffects.playClick();
    setStep(1);
    setSelectedStyle('');
    setSelectedFit('');
    setSelectedOccasion('');
    setSelectedBudget(null);
    setSelectedPalette('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/50 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl bg-white border border-neutral-200 rounded-2xl p-6 sm:p-8 shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto text-neutral-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-neutral-200">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-200">
              <Compass className="w-4 h-4" />
            </span>
            <div>
              <span className="text-[10px] font-mono font-bold text-blue-600 tracking-widest uppercase">
                PERSONAL STYLE DIAGNOSIS
              </span>
              <h3 className="text-base sm:text-lg font-bold text-neutral-900">퍼스널 스타일 진단</h3>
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

        {/* Step Indicator */}
        <div className="mt-4 flex items-center gap-1.5">
          {[1, 2, 3, 4].map((s) => (
            <div
              key={s}
              className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                s <= step ? 'bg-blue-600' : 'bg-neutral-200'
              }`}
            />
          ))}
        </div>

        {/* Step 1: Style Mood */}
        {step === 1 && (
          <div className="mt-6 space-y-4">
            <div>
              <span className="text-xs text-blue-600 font-mono font-bold">STEP 01 / 04</span>
              <h4 className="text-base font-bold text-neutral-900 mt-0.5">
                선호하는 스타일 무드를 선택해 주세요
              </h4>
              <p className="text-xs text-neutral-500">URBAN SILHOUETTE 6대 핵심 맨즈웨어 라인업</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {[
                { id: '미니멀', name: '미니멀', desc: '정제된 실루엣 & 모노톤' },
                { id: '스트릿', name: '스트릿', desc: '헤비 코튼 & 루즈 실루엣' },
                { id: '고프코어', name: '고프코어', desc: '테크 쉘 & 유틸리티' },
                { id: '아메카지', name: '아메카지', desc: '워크웨어 & 빈티지 무드' },
                { id: '스마트 캐주얼', name: '스마트 캐주얼', desc: '옥스포드 셔츠 & 더비 슈즈' },
                { id: '애슬레저', name: '애슬레저', desc: '스웻셋업 & 테크 러너' },
              ].map((style) => (
                <button
                  key={style.id}
                  onClick={() => {
                    setSelectedStyle(style.id);
                    soundEffects.playClick();
                  }}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    selectedStyle === style.id
                      ? 'border-neutral-900 bg-neutral-900 text-white shadow-sm'
                      : 'border-neutral-200 bg-neutral-50 text-neutral-800 hover:border-neutral-400'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs sm:text-sm">{style.name}</span>
                    {selectedStyle === style.id && <Check className="w-3.5 h-3.5 text-blue-400" />}
                  </div>
                  <p
                    className={`text-[10px] mt-1 ${
                      selectedStyle === style.id ? 'text-neutral-300' : 'text-neutral-500'
                    }`}
                  >
                    {style.desc}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Silhouette & Fit */}
        {step === 2 && (
          <div className="mt-6 space-y-4">
            <div>
              <span className="text-xs text-blue-600 font-mono font-bold">STEP 02 / 04</span>
              <h4 className="text-base font-bold text-neutral-900 mt-0.5">
                가장 선호하는 실루엣(Fit)은 무엇인가요?
              </h4>
              <p className="text-xs text-neutral-500">체형과 분위기에 맞는 최적의 핏을 추천합니다</p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {[
                { id: '오버핏', name: '오버핏 (Oversized)', desc: '자연스러운 드롭 숄더와 여유로운 품' },
                { id: '와이드핏', name: '와이드 / 벌룬핏', desc: '슈즈를 자연스럽게 덮는 볼륨감 있는 라인' },
                { id: '머슬핏', name: '머슬 / 레귤러핏', desc: '어깨와 상체 라인이 깔끔하게 떨어지는 핏' },
                { id: '스트레이트핏', name: '스트레이트 / 스탠다드', desc: '유행 타지 않고 단정한 일자 실루엣' },
              ].map((fit) => (
                <button
                  key={fit.id}
                  onClick={() => {
                    setSelectedFit(fit.id);
                    soundEffects.playClick();
                  }}
                  className={`p-3.5 rounded-xl border text-left transition-all ${
                    selectedFit === fit.id
                      ? 'border-neutral-900 bg-neutral-900 text-white shadow-sm'
                      : 'border-neutral-200 bg-neutral-50 text-neutral-800 hover:border-neutral-400'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs sm:text-sm">{fit.name}</span>
                    {selectedFit === fit.id && <Check className="w-3.5 h-3.5 text-blue-400" />}
                  </div>
                  <p
                    className={`text-[11px] mt-1 leading-snug ${
                      selectedFit === fit.id ? 'text-neutral-300' : 'text-neutral-500'
                    }`}
                  >
                    {fit.desc}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Occasion & Budget */}
        {step === 3 && (
          <div className="mt-6 space-y-4">
            <div>
              <span className="text-xs text-blue-600 font-mono font-bold">STEP 03 / 04</span>
              <h4 className="text-base font-bold text-neutral-900 mt-0.5">
                주요 착용 상황과 예산 범위를 설정해 주세요
              </h4>
              <p className="text-xs text-neutral-500">상황에 맞는 가성비 및 프리미엄 아이템 선별</p>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-neutral-500 mb-1.5 uppercase font-mono">
                TARGET OCCASION
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'daily', name: '데일리 / 출근' },
                  { id: 'date', name: '데이트 / 모임' },
                  { id: 'street', name: '주말 / 스트릿' },
                  { id: 'active', name: '아웃도어 / 액티브' },
                ].map((occ) => (
                  <button
                    key={occ.id}
                    onClick={() => {
                      setSelectedOccasion(occ.id);
                      soundEffects.playClick();
                    }}
                    className={`py-2.5 px-3 rounded-lg border text-center font-semibold text-xs transition-all ${
                      selectedOccasion === occ.id
                        ? 'border-neutral-900 bg-neutral-900 text-white'
                        : 'border-neutral-200 bg-neutral-50 text-neutral-600 hover:border-neutral-400'
                    }`}
                  >
                    {occ.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2">
              <label className="block text-[11px] font-bold text-neutral-500 mb-1.5 uppercase font-mono">
                BUDGET RANGE
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { budget: 30000, label: '3만원 이하 (베이직 티/모자/잡화)' },
                  { budget: 70000, label: '3만 ~ 7만원대 (인기 상하의/백)' },
                  { budget: 150000, label: '7만 ~ 15만원대 (아우터/슈즈)' },
                  { budget: 999999, label: '예산 무관 (전체 베스트)' },
                ].map((b) => (
                  <button
                    key={b.budget}
                    onClick={() => {
                      setSelectedBudget(b.budget);
                      soundEffects.playClick();
                    }}
                    className={`p-2.5 rounded-lg border text-left text-xs font-semibold transition-all ${
                      selectedBudget === b.budget
                        ? 'border-neutral-900 bg-neutral-900 text-white'
                        : 'border-neutral-200 bg-neutral-50 text-neutral-600 hover:border-neutral-400'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>{b.label}</span>
                      {selectedBudget === b.budget && <Check className="w-3.5 h-3.5 text-blue-400" />}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Color Palette */}
        {step === 4 && (
          <div className="mt-6 space-y-4">
            <div>
              <span className="text-xs text-blue-600 font-mono font-bold">STEP 04 / 04</span>
              <h4 className="text-base font-bold text-neutral-900 mt-0.5">
                선호하는 컬러 팔레트 & 텍스처는?
              </h4>
              <p className="text-xs text-neutral-500">옷장과 가장 자연스럽게 어우러지는 컬러를 선택하세요</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[
                {
                  id: 'deep-charcoal',
                  title: '딥 차콜 & 매트 블랙',
                  swatch: ['#171717', '#404040', '#525252'],
                  desc: '모던하고 시크한 모노크롬 레이어링',
                },
                {
                  id: 'bone-ecru',
                  title: '오프화이트 & 본 베이지',
                  swatch: ['#FFFFFF', '#E7E5E4', '#D6D3D1'],
                  desc: '깨끗하고 정돈된 미니멀 화이트 무드',
                },
                {
                  id: 'melange-grey',
                  title: '헤더 멜란지 그레이',
                  swatch: ['#737373', '#A3A3A3', '#E5E5E5'],
                  desc: '스웻 셋업과 니트에 어울리는 클래식 톤',
                },
                {
                  id: 'sage-khaki',
                  title: '세이지 올리브 & 카키',
                  swatch: ['#4A5B49', '#57534E', '#2E382E'],
                  desc: '고프코어 쉘 자켓 & 카고 팬츠 얼씨 톤',
                },
                {
                  id: 'washed-indigo',
                  title: '빈티지 인디고 & 네이비',
                  swatch: ['#1E3A5F', '#1E293B', '#64748B'],
                  desc: '생지 데님과 옥스포드 셔츠의 정석',
                },
                {
                  id: 'metallic-silver',
                  title: '실버 크롬 & 티타늄',
                  swatch: ['#E5E7EB', '#9CA3AF', '#4B5563'],
                  desc: '주얼리·아이웨어·테크 러닝 슈즈 포인트',
                },
              ].map((pal) => (
                <button
                  key={pal.id}
                  onClick={() => {
                    setSelectedPalette(pal.id);
                    soundEffects.playClick();
                  }}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    selectedPalette === pal.id
                      ? 'border-neutral-900 bg-neutral-900 text-white shadow-sm'
                      : 'border-neutral-200 bg-neutral-50 text-neutral-800 hover:border-neutral-400'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="flex items-center -space-x-1 shrink-0">
                        {pal.swatch.map((c, i) => (
                          <span
                            key={i}
                            className="w-3.5 h-3.5 rounded-full border border-neutral-300 inline-block"
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                      <span className="font-bold text-xs truncate">{pal.title}</span>
                    </div>
                    {selectedPalette === pal.id && <Check className="w-3.5 h-3.5 text-blue-400 shrink-0 ml-1" />}
                  </div>
                  <p
                    className={`text-[11px] mt-1.5 pl-6 truncate ${
                      selectedPalette === pal.id ? 'text-neutral-300' : 'text-neutral-500'
                    }`}
                  >
                    {pal.desc}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 pt-4 border-t border-neutral-200 flex items-center justify-between">
          {step > 1 ? (
            <button
              onClick={() => setStep(step - 1)}
              className="px-4 py-2 text-xs font-semibold text-neutral-500 hover:text-neutral-900 transition-colors"
            >
              이전 단계
            </button>
          ) : (
            <button
              onClick={resetQuiz}
              className="flex items-center gap-1 text-xs text-neutral-500 hover:text-neutral-900 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>재설정</span>
            </button>
          )}

          <button
            onClick={handleNext}
            disabled={
              (step === 1 && !selectedStyle) ||
              (step === 2 && !selectedFit) ||
              (step === 3 && (selectedBudget === null || !selectedOccasion)) ||
              (step === 4 && !selectedPalette)
            }
            className="py-2.5 px-6 rounded-xl font-bold text-xs bg-neutral-900 text-white hover:bg-neutral-800 disabled:opacity-35 transition-all flex items-center gap-1.5 shadow-sm"
          >
            <span>{step === 4 ? '맞춤 컬렉션 확인' : '다음 단계'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
