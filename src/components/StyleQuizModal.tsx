import React, { useState } from 'react';
import { X, Check, ArrowRight, RotateCcw, Compass, HelpCircle, Sparkles } from 'lucide-react';
import { Product } from '../data/clothesData';
import { soundEffects } from '../utils/soundEffects';

interface StyleQuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyRecommendations: (filteredProducts: Product[], moodTitle: string) => void;
  allProducts: Product[];
}

const STYLE_OPTIONS = [
  {
    id: '미니멀',
    name: '미니멀 (Minimal)',
    badge: '입문 추천',
    shortDesc: '군더더기 없이 깔끔하고 단정한 기본기 코디',
    example: '예: 무지 티셔츠 + 와이드 슬랙스 + 로우탑 단화',
    tip: '화려한 로고나 패턴 없이 무채색(블랙·화이트·그레이) 위주로 깔끔한 인상을 줍니다.',
  },
  {
    id: '스트릿',
    name: '스트릿 (Street)',
    badge: '트렌디',
    shortDesc: '여유로운 품과 탄탄한 원단감의 힙한 데일리 룩',
    example: '예: 헤비 오버핏 후드티 + 커브드 데님 + 비니',
    tip: '상·하의를 넉넉하게 입어 쿨하고 자유분방한 실루엣을 강조하는 스타일입니다.',
  },
  {
    id: '고프코어',
    name: '고프코어 (Gorpcore)',
    badge: '기능성 믹스',
    shortDesc: '등산·아웃도어 옷을 세련된 일상복으로 입는 스타일',
    example: '예: 방수 바람막이 자켓 + 파라슈트 카고팬츠 + 메쉬 스니커즈',
    tip: '바람막이·나일론 팬츠처럼 가볍고 실용적인 기능성 아이템으로 개성을 살립니다.',
  },
  {
    id: '아메카지',
    name: '아메카지 (Amekaji)',
    badge: '빈티지 무드',
    shortDesc: '미국 워크웨어·캠퍼스 감성의 클래식한 코디',
    example: '예: 스웨이드 트러커 자켓 + 생지 데님 + 캔버스 토트백',
    tip: '데님·면바지·가죽 포인트 등 입을수록 멋스러운 탄탄한 소재를 주로 매치합니다.',
  },
  {
    id: '스마트 캐주얼',
    name: '스마트 캐주얼',
    badge: '소개팅/출근',
    shortDesc: '정장보다 편하고 티셔츠보다 격식 있는 깔끔한 룩',
    example: '예: 옥스포드 셔츠 + 울 블레이저 + 스웨이드 로퍼',
    tip: '데이트, 발표, 출근 등 어디서나 단정하고 신뢰감 있는 첫인상을 줄 때 좋습니다.',
  },
  {
    id: '애슬레저',
    name: '애슬레저 (Athleisure)',
    badge: '활동성 최고',
    shortDesc: '운동복처럼 편하면서 외출복으로도 멋스러운 코디',
    example: '예: 머슬핏 반팔티 + 와이드 스웻팬츠/조거팬츠',
    tip: '신축성 좋은 소재와 스포티한 핏으로 캠퍼스룩·헬스·산책까지 한 번에 해결합니다.',
  },
];

const FIT_OPTIONS = [
  {
    id: '오버핏',
    name: '오버핏 (여유 핏 / 드롭 숄더)',
    shortDesc: '어깨 봉제선이 팔 아래로 자연스럽게 떨어지는 여유로운 핏',
    tip: '체형을 자연스럽게 가려주고 가장 트렌디하며 코디 실패 확률이 낮습니다.',
  },
  {
    id: '와이드핏',
    name: '와이드 / 벌룬핏 (통 넓은 하의)',
    shortDesc: '허벅지부터 발목까지 넓게 떨어져 신발 위를 덮는 팬츠 핏',
    tip: '다리 라인이 드러나지 않아 하체 체형을 보완하고 다리가 길어 보이는 효과가 있습니다.',
  },
  {
    id: '머슬핏',
    name: '머슬 / 레귤러핏 (체형 보정·정핏)',
    shortDesc: '어깨와 가슴은 탄탄하게 살리고 허리는 깔끔하게 정리되는 핏',
    tip: '운동하시는 분이나 아우터 안에 받쳐 입을 깔끔한 정사이즈 이너를 원할 때 좋습니다.',
  },
  {
    id: '스트레이트핏',
    name: '스트레이트 / 스탠다드 (정석 일자핏)',
    shortDesc: '너무 달라붙지도, 지나치게 크지도 않은 반듯한 일자 라인',
    tip: '유행을 타지 않아 패션 입문자가 가장 오래 무난하게 활용하기 좋은 기본 핏입니다.',
  },
];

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
  const [showGlossary, setShowGlossary] = useState<boolean>(true);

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
        `${selectedStyle || '모던'} · ${selectedFit || '맞춤 실루엣'} 퍼스트 추천`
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

  const selectedStyleDetail = STYLE_OPTIONS.find((s) => s.id === selectedStyle);
  const selectedFitDetail = FIT_OPTIONS.find((f) => f.id === selectedFit);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141414]/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-[#FAF9F6] border border-[#E5E3DD] rounded-2xl p-6 sm:p-8 shadow-2xl overflow-hidden max-h-[92vh] overflow-y-auto text-[#141414]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#E5E3DD]">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-[#F3EFE8] text-[#5C4D3C] border border-[#DED6C6]">
              <Compass className="w-4 h-4" />
            </span>
            <div>
              <span className="text-[10px] font-display font-bold text-[#8C7A5B] tracking-[0.16em] uppercase">
                FIRST STYLE DIAGNOSIS
              </span>
              <h3 className="text-base sm:text-lg font-bold text-[#141414]">퍼스트 스타일 진단</h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {(step === 1 || step === 2) && (
              <button
                type="button"
                onClick={() => {
                  soundEffects.playClick();
                  setShowGlossary((prev) => !prev);
                }}
                className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold flex items-center gap-1 transition-colors ${
                  showGlossary
                    ? 'bg-[#F3EFE8] border-[#DED6C6] text-[#5C4D3C]'
                    : 'bg-[#FFFFFF] border-[#E5E3DD] text-[#6E6D68] hover:border-[#141414]'
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>초보자 용어 해설 {showGlossary ? 'ON' : 'OFF'}</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 text-[#6E6D68] hover:text-[#141414] rounded-lg hover:bg-[#F1F0EC] transition-colors"
              aria-label="닫기"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Step Indicator */}
        <div className="mt-4 flex items-center gap-1.5">
          {[1, 2, 3, 4].map((s) => (
            <div
              key={s}
              className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                s <= step ? 'bg-[#8C7A5B]' : 'bg-[#E5E3DD]'
              }`}
            />
          ))}
        </div>

        {/* Step 1: Style Mood (Beginner Friendly) */}
        {step === 1 && (
          <div className="mt-6 space-y-4">
            <div>
              <span className="text-xs text-[#8C7A5B] font-mono font-bold">STEP 01 / 04</span>
              <h4 className="text-base font-bold text-[#141414] mt-0.5">
                평소 입어보고 싶은 옷 분위기를 골라보세요
              </h4>
              <p className="text-xs text-[#6E6D68] mt-0.5">
                패션 용어가 낯설어도 괜찮아요. 각 카드 아래 코디 예시를 보고 편하게 선택하세요.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {STYLE_OPTIONS.map((style) => {
                const isSelected = selectedStyle === style.id;
                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => {
                      setSelectedStyle(style.id);
                      soundEffects.playClick();
                    }}
                    className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'border-[#141414] bg-[#141414] text-[#FAF9F6]'
                        : 'border-[#E5E3DD] bg-[#F7F6F2] text-[#141414] hover:border-[#8C7A5B]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="font-bold text-xs sm:text-sm truncate">{style.name}</span>
                          <span
                            className={`text-[10px] font-semibold px-1.5 py-0.5 rounded shrink-0 ${
                              isSelected
                                ? 'bg-[#8C7A5B]/30 text-[#D9C7A7]'
                                : 'bg-[#FFFFFF] text-[#5C4D3C] border border-[#DED6C6]'
                            }`}
                          >
                            {style.badge}
                          </span>
                        </div>
                        {isSelected && <Check className="w-4 h-4 text-[#C4B395] shrink-0" />}
                      </div>

                      <p
                        className={`text-[11px] font-medium mt-1.5 leading-snug ${
                          isSelected ? 'text-[#E5E3DD]' : 'text-[#141414]'
                        }`}
                      >
                        {style.shortDesc}
                      </p>
                    </div>

                    {showGlossary && (
                      <div
                        className={`mt-2 pt-2 border-t text-[10.5px] leading-relaxed ${
                          isSelected
                            ? 'border-[#302E2A] text-[#B5B1A8]'
                            : 'border-[#E5E3DD] text-[#6E6D68]'
                        }`}
                      >
                        <p className="font-semibold">{style.example}</p>
                        <p className="mt-0.5">{style.tip}</p>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {selectedStyleDetail && (
              <div className="p-3 rounded-xl bg-[#F3EFE8] border border-[#DED6C6] flex items-start gap-2 text-xs text-[#141414]">
                <Sparkles className="w-4 h-4 text-[#8C7A5B] shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-[#141414]">{selectedStyleDetail.name}</span> 선택 완료 ·{' '}
                  <span>{selectedStyleDetail.example}</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 2: Silhouette & Fit */}
        {step === 2 && (
          <div className="mt-6 space-y-4">
            <div>
              <span className="text-xs text-[#8C7A5B] font-mono font-bold">STEP 02 / 04</span>
              <h4 className="text-base font-bold text-[#141414] mt-0.5">
                어떤 옷 핏(Fit · 옷이 몸에 맞는 느낌)이 편하신가요?
              </h4>
              <p className="text-xs text-[#6E6D68] mt-0.5">
                핏을 잘 고르면 기본 티셔츠와 바지만으로도 훨씬 비율이 좋아 보입니다.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {FIT_OPTIONS.map((fit) => {
                const isSelected = selectedFit === fit.id;
                return (
                  <button
                    key={fit.id}
                    type="button"
                    onClick={() => {
                      setSelectedFit(fit.id);
                      soundEffects.playClick();
                    }}
                    className={`p-3.5 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'border-[#141414] bg-[#141414] text-[#FAF9F6]'
                        : 'border-[#E5E3DD] bg-[#F7F6F2] text-[#141414] hover:border-[#8C7A5B]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-xs sm:text-sm">{fit.name}</span>
                      {isSelected && <Check className="w-4 h-4 text-[#C4B395] shrink-0" />}
                    </div>
                    <p
                      className={`text-[11px] font-medium mt-1.5 leading-snug ${
                        isSelected ? 'text-[#E5E3DD]' : 'text-[#141414]'
                      }`}
                    >
                      {fit.shortDesc}
                    </p>
                    {showGlossary && (
                      <p
                        className={`text-[10.5px] mt-2 pt-2 border-t leading-relaxed ${
                          isSelected
                            ? 'border-[#302E2A] text-[#B5B1A8]'
                            : 'border-[#E5E3DD] text-[#6E6D68]'
                        }`}
                      >
                        {fit.tip}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>

            {selectedFitDetail && (
              <div className="p-3 rounded-xl bg-[#F3EFE8] border border-[#DED6C6] flex items-start gap-2 text-xs text-[#141414]">
                <Sparkles className="w-4 h-4 text-[#8C7A5B] shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-[#141414]">{selectedFitDetail.name}</span> ·{' '}
                  <span>{selectedFitDetail.tip}</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 3: Occasion & Budget */}
        {step === 3 && (
          <div className="mt-6 space-y-4">
            <div>
              <span className="text-xs text-[#8C7A5B] font-mono font-bold">STEP 03 / 04</span>
              <h4 className="text-base font-bold text-[#141414] mt-0.5">
                주로 입으실 상황과 1벌당 예산을 선택해 주세요
              </h4>
              <p className="text-xs text-[#6E6D68]">상황과 예산에 딱 맞는 실속 아이템을 선별해 드립니다</p>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#6E6D68] mb-1.5 uppercase font-mono">
                주로 입는 상황 (TARGET OCCASION)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'daily', name: '캠퍼스 / 출근' },
                  { id: 'date', name: '데이트 / 약속' },
                  { id: 'street', name: '주말 / 나들이' },
                  { id: 'active', name: '여행 / 야외활동' },
                ].map((occ) => (
                  <button
                    key={occ.id}
                    type="button"
                    onClick={() => {
                      setSelectedOccasion(occ.id);
                      soundEffects.playClick();
                    }}
                    className={`py-2.5 px-3 rounded-lg border text-center font-semibold text-xs transition-all ${
                      selectedOccasion === occ.id
                        ? 'border-[#141414] bg-[#141414] text-[#FAF9F6]'
                        : 'border-[#E5E3DD] bg-[#F7F6F2] text-[#141414] hover:border-[#8C7A5B]'
                    }`}
                  >
                    {occ.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2">
              <label className="block text-[11px] font-bold text-[#6E6D68] mb-1.5 uppercase font-mono">
                예산 범위 (BUDGET RANGE)
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { budget: 30000, label: '3만원 이하 (입문 반팔티·모자·액세서리)' },
                  { budget: 70000, label: '3만 ~ 7만원대 (후드·팬츠·가방)' },
                  { budget: 150000, label: '7만 ~ 15만원대 (코트·자켓·스니커즈)' },
                  { budget: 999999, label: '예산 무관 (스타일 맞춤 전체 보기)' },
                ].map((b) => (
                  <button
                    key={b.budget}
                    type="button"
                    onClick={() => {
                      setSelectedBudget(b.budget);
                      soundEffects.playClick();
                    }}
                    className={`p-3 rounded-lg border text-left text-xs font-semibold transition-all ${
                      selectedBudget === b.budget
                        ? 'border-[#141414] bg-[#141414] text-[#FAF9F6]'
                        : 'border-[#E5E3DD] bg-[#F7F6F2] text-[#141414] hover:border-[#8C7A5B]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span>{b.label}</span>
                      {selectedBudget === b.budget && <Check className="w-3.5 h-3.5 text-[#C4B395] shrink-0" />}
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
              <span className="text-xs text-[#8C7A5B] font-mono font-bold">STEP 04 / 04</span>
              <h4 className="text-base font-bold text-[#141414] mt-0.5">
                가장 자주 손이 갈 것 같은 색감은?
              </h4>
              <p className="text-xs text-[#6E6D68]">
                어려울 땐 모노톤(블랙·화이트·차콜)을 고르시면 어떤 하의와도 실패 없이 매치됩니다
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[
                {
                  id: 'deep-charcoal',
                  title: '블랙 & 딥 차콜 (어두운 무채색)',
                  swatch: ['#171717', '#404040', '#525252'],
                  desc: '날씬해 보이고 관리하기 쉬운 기본 모노톤',
                },
                {
                  id: 'bone-ecru',
                  title: '화이트 & 크림 베이지 (밝은 뉴트럴)',
                  swatch: ['#FFFFFF', '#E7E5E4', '#D6D3D1'],
                  desc: '얼굴이 화사해 보이고 깔끔한 인상',
                },
                {
                  id: 'melange-grey',
                  title: '그레이 & 멜란지 (차분한 회색)',
                  swatch: ['#737373', '#A3A3A3', '#E5E5E5'],
                  desc: '맨투맨·후드·니트에 가장 무난한 데일리 톤',
                },
                {
                  id: 'sage-khaki',
                  title: '올리브 & 카키 (차분한 밀리터리 톤)',
                  swatch: ['#4A5B49', '#57534E', '#2E382E'],
                  desc: '바람막이·카고 팬츠·백팩 포인트 컬러',
                },
                {
                  id: 'washed-indigo',
                  title: '데님 인디고 & 네이비 (청·남색 계열)',
                  swatch: ['#1E3A5F', '#1E293B', '#64748B'],
                  desc: '셔츠와 청바지에 잘 어울리는 클래식 컬러',
                },
                {
                  id: 'metallic-silver',
                  title: '실버 스틸 포인트 (주얼리·러너 포인트)',
                  swatch: ['#E5E7EB', '#9CA3AF', '#4B5563'],
                  desc: '목걸이·반지·안경·스니커즈 포인트 아이템',
                },
              ].map((pal) => (
                <button
                  key={pal.id}
                  type="button"
                  onClick={() => {
                    setSelectedPalette(pal.id);
                    soundEffects.playClick();
                  }}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    selectedPalette === pal.id
                      ? 'border-[#141414] bg-[#141414] text-[#FAF9F6]'
                      : 'border-[#E5E3DD] bg-[#F7F6F2] text-[#141414] hover:border-[#8C7A5B]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="flex items-center -space-x-1 shrink-0">
                        {pal.swatch.map((c, i) => (
                          <span
                            key={i}
                            className="w-3.5 h-3.5 rounded-full border border-[#D5D2CA] inline-block"
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                      <span className="font-bold text-xs truncate">{pal.title}</span>
                    </div>
                    {selectedPalette === pal.id && <Check className="w-3.5 h-3.5 text-[#C4B395] shrink-0 ml-1" />}
                  </div>
                  <p
                    className={`text-[11px] mt-1.5 pl-6 truncate ${
                      selectedPalette === pal.id ? 'text-[#B5B1A8]' : 'text-[#6E6D68]'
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
        <div className="mt-8 pt-4 border-t border-[#E5E3DD] flex items-center justify-between">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="px-4 py-2 text-xs font-semibold text-[#6E6D68] hover:text-[#141414] transition-colors"
            >
              이전 단계
            </button>
          ) : (
            <button
              type="button"
              onClick={resetQuiz}
              className="flex items-center gap-1 text-xs text-[#6E6D68] hover:text-[#141414] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>재설정</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleNext}
            disabled={
              (step === 1 && !selectedStyle) ||
              (step === 2 && !selectedFit) ||
              (step === 3 && (selectedBudget === null || !selectedOccasion)) ||
              (step === 4 && !selectedPalette)
            }
            className="py-2.5 px-6 rounded-xl font-bold text-xs bg-[#141414] text-[#FAF9F6] hover:bg-[#2A2926] disabled:opacity-35 transition-all flex items-center gap-1.5"
          >
            <span>{step === 4 ? '나에게 맞는 상품 보기' : '다음 단계'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
