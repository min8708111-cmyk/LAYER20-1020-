export interface ColorOption {
  name: string;
  hex: string;
}

export interface SizeMeasurement {
  size: string;
  shoulder: string;
  sleeve: string;
  totalLength: string;
  chest: string;
  guideNote: string;
}

export interface FreeDimensionSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: '상의' | '하의' | '아우터' | '슈즈' | '모자/액세서리' | '가방';
  subCategory: string;
  style: '미니멀' | '스트릿' | '고프코어' | '아메카지' | '스마트 캐주얼' | '애슬레저';
  fabric: string;
  fabricDetail: string;
  color: string;
  colorHex: string;
  colors: ColorOption[];
  colorImages: Record<string, string>;
  price: number;
  originalPrice: number;
  rating: number;
  reviewCount: number;
  salesVolume: number;
  rank: number;
  badge?: string;
  image: string;
  tags: string[];
  description: string;
  specs: {
    thickness: '두꺼움' | '보통' | '얇음';
    stretch: '높음' | '약간' | '없음';
    transparency: '없음' | '약간' | '있음';
    touch: string;
    fit:
      | '머슬핏'
      | '레귤러핏'
      | '세미오버핏'
      | '오버핏'
      | '와이드핏'
      | '스트레이트핏'
      | '플레어핏'
      | '벌룬핏'
      | '커브드핏'
      | '박시핏'
      | '정사이즈';
  };
  sizes: string[];
  sizeChart: SizeMeasurement[];
  freeDimensions?: FreeDimensionSpec[];
  reviews: {
    user: string;
    specs: string;
    sizeBought: string;
    comment: string;
    stars: number;
  }[];
}

export interface PromoSlide {
  id: string;
  badge: string;
  title: string;
  highlight: string;
  subtitle: string;
  dDay: string;
  discountRate: string;
  seasonCaption: string;
  frameNote: string;
  image: string;
  primaryCta: string;
  secondaryCta: string;
  targetCategory?: string;
}

import heroMinimalImg from '../assets/images/hero_minimal_white_menswear_1794890072903.jpg';
import woolOvercoatImg from '../assets/images/product_wool_overcoat_white_1794890070103.jpg';
import promoEditorialImg from '../assets/images/promo_banner_minimal_editorial_1794286250331.jpg';
import heroLookbookGroupImg from '../assets/images/hero_streetwear_lookbook_1793681114459.jpg';
import lookbookKnitImg from '../assets/images/lookbook_monochrome_knit_1797244764614.jpg';
import lookbookStreetImg from '../assets/images/lookbook_street_layering_1797244764454.jpg';
import lookbookTailoredImg from '../assets/images/lookbook_tailored_studio_1797244765219.jpg';
import lookbookAccessoriesImg from '../assets/images/lookbook_accessories_detail_1797244765745.jpg';

export interface EditorialShowcaseItem {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  filterStyle: Product['style'] | '전체';
  filterCategory: Product['category'] | '전체';
  ctaLabel: string;
}

export const PROMO_SLIDES: PromoSlide[] = [
  {
    id: 'promo-01',
    badge: '26SS EDITORIAL COLLECTION',
    title: 'MODERN TAILORING &',
    highlight: 'CLEAN SILHOUETTE',
    subtitle: '정제된 미니멀 화이트 무드와 입체적인 핏으로 완성하는 데일리 맨즈웨어 아카이브',
    dDay: 'NEW COLLECTION',
    discountRate: 'UP TO 35% OFF',
    seasonCaption: '26 S/S MONOLITH WHITE ARCHIVE',
    frameNote: 'FULL-BODY EDITORIAL',
    image: heroMinimalImg,
    primaryCta: '전체 컬렉션 보기',
    secondaryCta: '퍼스트 스타일 진단',
  },
  {
    id: 'promo-02',
    badge: '26 F/W ARCHITECTURAL FIT',
    title: 'STRUCTURED WOOL &',
    highlight: 'MODERN PROPORTION',
    subtitle: '더블 브레스티드 울 블레이저와 와이드 플리츠 트라우저로 완성한 절제된 테일러링',
    dDay: 'TAILORING DROP',
    discountRate: 'NEW ARCHIVE',
    seasonCaption: 'ARCHITECTURAL STUDIO TAILORING',
    frameNote: 'FULL-BODY STUDIO PORTRAIT',
    image: lookbookTailoredImg,
    primaryCta: '아우터 컬렉션 보기',
    secondaryCta: '퍼스트 스타일 진단',
    targetCategory: '아우터',
  },
  {
    id: 'promo-03',
    badge: 'URBAN SILHOUETTE BENEFIT',
    title: 'CHECKOUT ROULETTE',
    highlight: 'MAX 10,000 KRW OFF',
    subtitle: '원하는 상품의 상세에서 구매하기를 누르면 결제 화면에서 최대 10,000원 시크릿 혜택이 열립니다',
    dDay: 'INSTANT BENEFIT',
    discountRate: '100% 참여 혜택',
    seasonCaption: 'SEASON RAFFLE & INSTANT COUPON',
    frameNote: 'EDITORIAL CAMPAIGN',
    image: promoEditorialImg,
    primaryCta: '인기 베스트 보기',
    secondaryCta: '퍼스트 스타일 진단',
  },
  {
    id: 'promo-04',
    badge: 'MONOCHROME KNITWEAR',
    title: 'HEAVYWEIGHT RIBBED',
    highlight: 'STONE & IVORY KNIT',
    subtitle: '탄탄한 5게이지 코튼·울 혼방 리브 조직과 내추럴 톤온톤 레이어링의 정석',
    dDay: 'KNIT EDIT',
    discountRate: 'ESSENTIAL LAYERING',
    seasonCaption: 'TRAVERTINE STUDIO KNITWEAR',
    frameNote: 'HALF-BODY PORTRAIT',
    image: lookbookKnitImg,
    primaryCta: '상의 셀렉션 보기',
    secondaryCta: '퍼스트 스타일 진단',
    targetCategory: '상의',
  },
  {
    id: 'promo-05',
    badge: 'ESSENTIAL LAYERING',
    title: 'TECHNICAL SHELL &',
    highlight: 'URBAN UTILITY FIT',
    subtitle: '나일론 립스탑 카고 팬츠와 매트 쉘 파카를 조합한 동시대적 고프코어 스트릿 무드',
    dDay: 'STREET EDIT',
    discountRate: 'GORPCORE & CARGO',
    seasonCaption: 'BRUTALIST GALLERY STREET LOOK',
    frameNote: 'FULL-BODY STREET SHOT',
    image: lookbookStreetImg,
    primaryCta: '하의 컬렉션 보기',
    secondaryCta: '퍼스트 스타일 진단',
    targetCategory: '하의',
  },
  {
    id: 'promo-06',
    badge: 'ATELIER OBJECTS & JEWELRY',
    title: 'REFINED HARDWARE &',
    highlight: 'SADDLE TOTE CRAFT',
    subtitle: '925 실버 체인·플레인 밴드 링과 헤비 캔버스 새들 레더 토트백이 만드는 디테일의 완성',
    dDay: 'OBJECTS EDIT',
    discountRate: '925 SILVER & CANVAS',
    seasonCaption: 'TACTILE TEXTURE & HARDWARE',
    frameNote: 'CLOSE-UP DETAIL CUT',
    image: lookbookAccessoriesImg,
    primaryCta: '가방 · 주얼리 보기',
    secondaryCta: '퍼스트 스타일 진단',
    targetCategory: '모자/액세서리',
  },
  {
    id: 'promo-07',
    badge: 'SEASONAL OUTERWEAR',
    title: 'AUTUMN / WINTER',
    highlight: 'COAT & SHEARLING DROP',
    subtitle: '980g 멜톤 울 발마칸 코트부터 B-3 시어링 무스탕까지 프리미엄 아우터 라인업 공개',
    dDay: 'SEASON SPECIAL',
    discountRate: 'FREE SHIPPING',
    seasonCaption: 'HEAVY MELTON & SHEARLING LINEUP',
    frameNote: 'OUTERWEAR CAMPAIGN',
    image: woolOvercoatImg,
    primaryCta: 'BEST 랭킹 보기',
    secondaryCta: '퍼스트 스타일 진단',
    targetCategory: '아우터',
  },
  {
    id: 'promo-08',
    badge: 'SEOUL CONCRETE LOOKBOOK',
    title: 'CONTEMPORARY STREET',
    highlight: 'MULTI-LAYERED MOOD',
    subtitle: '오버사이즈 후디, 트러커 자켓, 와이드 슬랙스가 어우러진 모던 시티 룩북 아카이브',
    dDay: '26SS LOOKBOOK',
    discountRate: 'MULTI STYLING',
    seasonCaption: 'CONCRETE ATELIER ENSEMBLE',
    frameNote: 'GROUP EDITORIAL SHOT',
    image: heroLookbookGroupImg,
    primaryCta: '전체 룩북 탐색하기',
    secondaryCta: '퍼스트 스타일 진단',
  },
];

export const EDITORIAL_SHOWCASE: EditorialShowcaseItem[] = [
  {
    id: 'ed-minimal',
    eyebrow: 'CURATION 01 · MONOLITH WHITE',
    title: '정제된 여백의 미니멀 실루엣',
    description: '코튼 셔츠와 와이드 슬랙스, 로우탑 스니커즈로 완성하는 군더더기 없는 데일리 아카이브',
    image: heroMinimalImg,
    filterStyle: '미니멀',
    filterCategory: '전체',
    ctaLabel: '미니멀 컬렉션 보기',
  },
  {
    id: 'ed-outer',
    eyebrow: 'CURATION 02 · ARCHITECTURAL COAT',
    title: '입체 패턴의 프리미엄 아우터',
    description: '980g 이중직 멜톤 울 발마칸 코트와 B-3 시어링 무스탕으로 잡는 계절감 있는 핏',
    image: woolOvercoatImg,
    filterStyle: '전체',
    filterCategory: '아우터',
    ctaLabel: '아우터 전체 보기',
  },
  {
    id: 'ed-smart',
    eyebrow: 'CURATION 03 · TAILORED DAILY',
    title: '격식을 덜어낸 스마트 캐주얼',
    description: '단품으로도, 레이어드로도 손색없는 옥스포드 셔츠·울 블레이저·스웨이드 로퍼 큐레이션',
    image: promoEditorialImg,
    filterStyle: '스마트 캐주얼',
    filterCategory: '전체',
    ctaLabel: '스마트 캐주얼 보기',
  },
];

const COLOR_HEX_MAP: Record<string, string> = {
  Black: '#171717',
  Charcoal: '#404040',
  Navy: '#1E293B',
  Beige: '#D6D3D1',
  White: '#F5F5F5',
  Olive: '#4A5D45',
  'Washed Black': '#27272A',
  'Raw Indigo': '#1E3A5F',
  'Vintage Blue': '#64748B',
  'Ecru White': '#F5F5F4',
  'Sterling Silver': '#E5E7EB',
  'Burnished Silver': '#9CA3AF',
  'Matte Black': '#262626',
  'Silver Grey': '#CBD5E1',
  Gold: '#D4AF37',
  Brown: '#6E442A',
};

function slugifyColor(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function buildColors(names: string[]): ColorOption[] {
  return names.map((name) => ({
    name,
    hex: COLOR_HEX_MAP[name] || '#171717',
  }));
}

function buildColorImages(id: string, colorNames: string[]): Record<string, string> {
  const map: Record<string, string> = {};
  colorNames.forEach((c) => {
    map[c] = `${import.meta.env.BASE_URL}products/${id}-${slugifyColor(c)}.jpg`;
  });
  return map;
}

const STANDARD_SIZES: string[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const SHOE_SIZES: string[] = [
  '220', '225', '230', '235', '240', '245', '250', '255',
  '260', '265', '270', '275', '280', '285', '290', '295', '300',
];
const FREE_SIZE: string[] = ['F'];

type ChartTemplateKey =
  | 'muscleTee'
  | 'regularTee'
  | 'oversizedTee'
  | 'hoodieSweat'
  | 'knit'
  | 'shirt'
  | 'outerShort'
  | 'outerCoat'
  | 'bottoms'
  | 'shorts'
  | 'footwear'
  | 'hatCap'
  | 'hatBeanie'
  | 'hatBucket'
  | 'accNecklace'
  | 'accCordNecklace'
  | 'accRing'
  | 'accBracelet'
  | 'accSlimLeatherBracelet'
  | 'accLeatherBracelet'
  | 'accGlasses'
  | 'accBelt'
  | 'bagBackpack'
  | 'bagSling'
  | 'bagTote'
  | 'bagMessenger'
  | 'bagShoulder'
  | 'bagDuffle'
  | 'bagSacoche';

const FREE_DIMENSION_MAP: Partial<Record<ChartTemplateKey, FreeDimensionSpec[]>> = {
  hatCap: [
    { label: '머리둘레 (조절)', value: '55.0 ~ 60.5 cm' },
    { label: '챙 길이', value: '7.5 cm' },
    { label: '모자 깊이', value: '16.5 cm' },
    { label: '권장 핏', value: 'F (남녀공용 Free)' },
  ],
  hatBeanie: [
    { label: '가로 단면 (신축)', value: '20.5 cm' },
    { label: '세로 전체 높이', value: '19.0 cm' },
    { label: '커프 접힘 높이', value: '6.5 cm' },
    { label: '권장 머리둘레', value: '54.0 ~ 61.0 cm' },
  ],
  hatBucket: [
    { label: '내부 머리둘레', value: '58.5 cm' },
    { label: '챙 너비', value: '6.2 cm' },
    { label: '크라운 높이', value: '8.5 cm' },
    { label: '전체 외경', value: '31.0 cm' },
  ],
  accNecklace: [
    { label: '총 체인 길이', value: '50.0 cm (+5.0 cm 연장)' },
    { label: '체인 폭', value: '0.5 cm (5 mm)' },
    { label: '잠금장치 길이', value: '1.2 cm' },
    { label: '중량', value: '약 28 g' },
  ],
  accCordNecklace: [
    { label: '총 스트랩 길이', value: '48.0 cm (+4.0 cm 연장)' },
    { label: '스트랩 굵기', value: '0.2 cm (2 mm)' },
    { label: '클라스프 규격', value: '0.9 cm 실린더 잠금' },
    { label: '중량', value: '약 12 g' },
  ],
  accRing: [
    { label: '내경 지름', value: '1.85 cm (17~20호)' },
    { label: '밴드 너비', value: '0.50 cm (5 mm)' },
    { label: '밴드 두께', value: '0.22 cm' },
    { label: '규격 안내', value: 'F (데일리 미니멀 핏)' },
  ],
  accBracelet: [
    { label: '총 체인 길이', value: '19.0 cm (+2.0 cm 연장)' },
    { label: '링크 폭', value: '0.4 cm (4 mm)' },
    { label: '권장 손목둘레', value: '15.5 ~ 18.5 cm' },
    { label: '중량', value: '약 18 g' },
  ],
  accSlimLeatherBracelet: [
    { label: '전체 둘레 길이', value: '19.5 cm' },
    { label: '스트랩 너비 (슬림)', value: '0.4 cm (4 mm)' },
    { label: '권장 손목둘레', value: '15.0 ~ 18.0 cm' },
    { label: '중량', value: '약 8 g' },
  ],
  accLeatherBracelet: [
    { label: '전체 둘레 길이', value: '20.5 cm' },
    { label: '레더 스트랩 폭', value: '0.8 cm (8 mm)' },
    { label: '권장 손목둘레', value: '15.5 ~ 18.5 cm' },
    { label: '중량', value: '약 15 g' },
  ],
  accGlasses: [
    { label: '프레임 전면 폭', value: '13.8 cm' },
    { label: '렌즈 가로 / 세로', value: '4.9 cm / 4.3 cm' },
    { label: '브릿지 (코간격)', value: '2.1 cm' },
    { label: '템플 (다리 길이)', value: '14.5 cm' },
  ],
  accBelt: [
    { label: '벨트 총 길이', value: '112.0 cm (28~36 inch)' },
    { label: '스트랩 폭', value: '3.0 cm' },
    { label: '버클 가로 × 세로', value: '4.2 cm × 3.8 cm' },
    { label: '펀칭 홀', value: '2.5 cm 간격 (7홀)' },
  ],
  bagBackpack: [
    { label: '가로 (너비)', value: '31.0 cm' },
    { label: '세로 (높이)', value: '45.0 cm' },
    { label: '폭 (깊이)', value: '15.0 cm' },
    { label: '스트랩 / 수납', value: '48.0 ~ 88.0 cm · 16" 노트북' },
  ],
  bagSling: [
    { label: '가로 (너비)', value: '28.0 cm' },
    { label: '세로 (높이)', value: '19.5 cm' },
    { label: '폭 (깊이)', value: '9.5 cm' },
    { label: '스트랩 조절 길이', value: '72.0 ~ 132.0 cm' },
  ],
  bagTote: [
    { label: '가로 (너비)', value: '41.0 cm' },
    { label: '세로 (높이)', value: '34.0 cm' },
    { label: '폭 (깊이)', value: '14.5 cm' },
    { label: '핸들 드롭 높이', value: '24.0 cm · 16" 노트북' },
  ],
  bagMessenger: [
    { label: '가로 (너비)', value: '37.0 cm' },
    { label: '세로 (높이)', value: '27.0 cm' },
    { label: '폭 (깊이)', value: '12.5 cm' },
    { label: '스트랩 조절 길이', value: '75.0 ~ 138.0 cm' },
  ],
  bagShoulder: [
    { label: '가로 (너비)', value: '34.0 cm' },
    { label: '세로 (높이)', value: '22.0 cm' },
    { label: '폭 (깊이)', value: '9.0 cm' },
    { label: '스트랩 드롭 길이', value: '52.0 ~ 92.0 cm' },
  ],
  bagDuffle: [
    { label: '가로 (너비)', value: '50.0 cm' },
    { label: '세로 (높이)', value: '28.0 cm' },
    { label: '폭 (깊이)', value: '24.0 cm' },
    { label: '스트랩 / 용량', value: '80.0 ~ 135.0 cm · 약 40L' },
  ],
  bagSacoche: [
    { label: '가로 (너비)', value: '22.5 cm' },
    { label: '세로 (높이)', value: '16.5 cm' },
    { label: '폭 (깊이)', value: '3.5 cm' },
    { label: '파라코드 스트랩', value: '75.0 ~ 140.0 cm' },
  ],
};

function buildShoeChart(): SizeMeasurement[] {
  const euMap: Record<number, string> = {
    220: 'EU 35', 225: 'EU 35.5', 230: 'EU 36', 235: 'EU 37',
    240: 'EU 38', 245: 'EU 39', 250: 'EU 40', 255: 'EU 40.5',
    260: 'EU 41', 265: 'EU 42', 270: 'EU 42.5', 275: 'EU 43',
    280: 'EU 44', 285: 'EU 44.5', 290: 'EU 45', 295: 'EU 46', 300: 'EU 47',
  };
  return SHOE_SIZES.map((sz) => {
    const mm = Number(sz);
    const stepIdx = (mm - 220) / 5;
    const widthCm = (8.9 + stepIdx * 0.14).toFixed(1);
    const outsoleCm = ((mm + 22) / 10).toFixed(1);
    const heelCm = (3.2 + Math.floor(stepIdx / 4) * 0.1).toFixed(1);
    return {
      size: sz,
      shoulder: `${widthCm} cm`,
      sleeve: `${(mm / 10).toFixed(1)} cm`,
      totalLength: `${outsoleCm} cm`,
      chest: `${heelCm} cm`,
      guideNote: `KR ${mm}mm (${euMap[mm]}) 정사이즈 권장 · 발볼 넓을 시 +5mm 추천`,
    };
  });
}

function buildSizeChart(template: ChartTemplateKey): SizeMeasurement[] {
  switch (template) {
    case 'muscleTee':
      return [
        { size: 'XS', shoulder: '43.5 cm', sleeve: '19.5 cm', totalLength: '65.0 cm', chest: '47.5 cm', guideNote: '권장 165~172cm / 55~62kg (슬림 머슬핏)' },
        { size: 'S', shoulder: '45.5 cm', sleeve: '20.5 cm', totalLength: '67.5 cm', chest: '50.0 cm', guideNote: '권장 170~175cm / 62~68kg (90~95)' },
        { size: 'M', shoulder: '47.5 cm', sleeve: '21.5 cm', totalLength: '70.0 cm', chest: '52.5 cm', guideNote: '권장 173~178cm / 68~75kg (95~100)' },
        { size: 'L', shoulder: '49.5 cm', sleeve: '22.5 cm', totalLength: '72.0 cm', chest: '55.0 cm', guideNote: '권장 176~182cm / 75~83kg (100~105)' },
        { size: 'XL', shoulder: '51.5 cm', sleeve: '23.5 cm', totalLength: '74.0 cm', chest: '58.0 cm', guideNote: '권장 180~187cm / 83~92kg (105~110)' },
        { size: 'XXL', shoulder: '53.5 cm', sleeve: '24.5 cm', totalLength: '76.0 cm', chest: '61.0 cm', guideNote: '권장 184~192cm / 92~102kg (110~115)' },
      ];
    case 'regularTee':
      return [
        { size: 'XS', shoulder: '44.0 cm', sleeve: '20.0 cm', totalLength: '66.0 cm', chest: '49.0 cm', guideNote: '권장 165~171cm / 53~60kg (85~90)' },
        { size: 'S', shoulder: '46.0 cm', sleeve: '21.0 cm', totalLength: '68.5 cm', chest: '51.5 cm', guideNote: '권장 169~175cm / 60~67kg (90~95)' },
        { size: 'M', shoulder: '48.0 cm', sleeve: '22.0 cm', totalLength: '71.0 cm', chest: '54.0 cm', guideNote: '권장 174~179cm / 67~74kg (95~100)' },
        { size: 'L', shoulder: '50.0 cm', sleeve: '23.0 cm', totalLength: '73.0 cm', chest: '56.5 cm', guideNote: '권장 177~183cm / 74~82kg (100~105)' },
        { size: 'XL', shoulder: '52.0 cm', sleeve: '24.0 cm', totalLength: '75.0 cm', chest: '59.5 cm', guideNote: '권장 181~188cm / 82~90kg (105~110)' },
        { size: 'XXL', shoulder: '54.0 cm', sleeve: '25.0 cm', totalLength: '77.0 cm', chest: '62.5 cm', guideNote: '권장 185~193cm / 90~100kg (110~115)' },
      ];
    case 'oversizedTee':
      return [
        { size: 'XS', shoulder: '50.0 cm', sleeve: '22.0 cm', totalLength: '68.0 cm', chest: '54.0 cm', guideNote: '세미 루즈 핏 / 165~172cm 추천' },
        { size: 'S', shoulder: '52.5 cm', sleeve: '23.5 cm', totalLength: '70.5 cm', chest: '57.0 cm', guideNote: '여유로운 드롭 숄더 / 170~176cm 추천' },
        { size: 'M', shoulder: '55.0 cm', sleeve: '24.5 cm', totalLength: '73.0 cm', chest: '60.0 cm', guideNote: '표준 오버핏 / 174~180cm 추천' },
        { size: 'L', shoulder: '57.5 cm', sleeve: '25.5 cm', totalLength: '75.5 cm', chest: '63.0 cm', guideNote: '와이드 실루엣 / 178~185cm 추천' },
        { size: 'XL', shoulder: '60.0 cm', sleeve: '26.5 cm', totalLength: '77.5 cm', chest: '66.0 cm', guideNote: '박시 풀오버 / 182~190cm 추천' },
        { size: 'XXL', shoulder: '62.5 cm', sleeve: '27.5 cm', totalLength: '79.5 cm', chest: '69.0 cm', guideNote: '맥시 루즈핏 / 186cm 이상 추천' },
      ];
    case 'hoodieSweat':
      return [
        { size: 'XS', shoulder: '52.0 cm', sleeve: '57.0 cm', totalLength: '64.0 cm', chest: '56.0 cm', guideNote: '크롭 레귤러 / 164~170cm 추천' },
        { size: 'S', shoulder: '54.5 cm', sleeve: '59.0 cm', totalLength: '66.5 cm', chest: '59.0 cm', guideNote: '세미 오버 / 169~175cm 추천' },
        { size: 'M', shoulder: '57.0 cm', sleeve: '61.0 cm', totalLength: '69.0 cm', chest: '62.0 cm', guideNote: '표준 오버핏 / 174~180cm 추천' },
        { size: 'L', shoulder: '59.5 cm', sleeve: '62.5 cm', totalLength: '71.5 cm', chest: '65.0 cm', guideNote: '여유로운 품 / 178~185cm 추천' },
        { size: 'XL', shoulder: '62.0 cm', sleeve: '64.0 cm', totalLength: '74.0 cm', chest: '68.0 cm', guideNote: '루즈 실루엣 / 182~190cm 추천' },
        { size: 'XXL', shoulder: '64.5 cm', sleeve: '65.5 cm', totalLength: '76.0 cm', chest: '71.0 cm', guideNote: '빅 오버핏 / 186cm 이상 추천' },
      ];
    case 'knit':
      return [
        { size: 'XS', shoulder: '45.0 cm', sleeve: '58.0 cm', totalLength: '63.0 cm', chest: '51.0 cm', guideNote: '단정한 세미 핏 / 165~171cm' },
        { size: 'S', shoulder: '47.0 cm', sleeve: '59.5 cm', totalLength: '65.5 cm', chest: '53.5 cm', guideNote: '자연스러운 여유 / 170~176cm' },
        { size: 'M', shoulder: '49.5 cm', sleeve: '61.0 cm', totalLength: '68.0 cm', chest: '56.5 cm', guideNote: '스탠다드 핏 / 174~180cm' },
        { size: 'L', shoulder: '52.0 cm', sleeve: '62.5 cm', totalLength: '70.5 cm', chest: '59.5 cm', guideNote: '릴렉스드 핏 / 178~185cm' },
        { size: 'XL', shoulder: '54.5 cm', sleeve: '64.0 cm', totalLength: '72.5 cm', chest: '62.5 cm', guideNote: '오버 니트 핏 / 182~189cm' },
        { size: 'XXL', shoulder: '57.0 cm', sleeve: '65.5 cm', totalLength: '74.5 cm', chest: '65.5 cm', guideNote: '여유로운 롱 핏 / 186cm 이상' },
      ];
    case 'shirt':
      return [
        { size: 'XS', shoulder: '46.0 cm', sleeve: '59.0 cm', totalLength: '72.0 cm', chest: '53.0 cm', guideNote: '정갈한 스탠다드 / 165~171cm' },
        { size: 'S', shoulder: '48.0 cm', sleeve: '60.5 cm', totalLength: '74.0 cm', chest: '56.0 cm', guideNote: '세미 루즈 핏 / 170~176cm' },
        { size: 'M', shoulder: '50.5 cm', sleeve: '62.0 cm', totalLength: '76.5 cm', chest: '59.0 cm', guideNote: '모던 오버핏 / 174~180cm' },
        { size: 'L', shoulder: '52.5 cm', sleeve: '63.5 cm', totalLength: '78.5 cm', chest: '62.0 cm', guideNote: '여유 릴렉스 핏 / 178~185cm' },
        { size: 'XL', shoulder: '54.5 cm', sleeve: '65.0 cm', totalLength: '80.5 cm', chest: '65.0 cm', guideNote: '박시 오버핏 / 182~189cm' },
        { size: 'XXL', shoulder: '56.5 cm', sleeve: '66.5 cm', totalLength: '82.0 cm', chest: '68.0 cm', guideNote: '빅 실루엣 / 186cm 이상' },
      ];
    case 'outerShort':
      return [
        { size: 'XS', shoulder: '50.0 cm', sleeve: '60.0 cm', totalLength: '62.5 cm', chest: '57.0 cm', guideNote: '이너 레이어링 85~90 대응' },
        { size: 'S', shoulder: '52.0 cm', sleeve: '61.5 cm', totalLength: '65.0 cm', chest: '60.0 cm', guideNote: '이너 레이어링 90~95 대응' },
        { size: 'M', shoulder: '54.5 cm', sleeve: '63.0 cm', totalLength: '67.5 cm', chest: '63.0 cm', guideNote: '이너 후디 착용 가능 (95~100)' },
        { size: 'L', shoulder: '57.0 cm', sleeve: '64.5 cm', totalLength: '70.0 cm', chest: '66.0 cm', guideNote: '여유로운 아우터 핏 (100~105)' },
        { size: 'XL', shoulder: '59.5 cm', sleeve: '66.0 cm', totalLength: '72.0 cm', chest: '69.0 cm', guideNote: '헤비 니트 레이어링 (105~110)' },
        { size: 'XXL', shoulder: '62.0 cm', sleeve: '67.5 cm', totalLength: '74.0 cm', chest: '72.0 cm', guideNote: '맥시 오버 핏 (110~115)' },
      ];
    case 'outerCoat':
      return [
        { size: 'XS', shoulder: '46.5 cm', sleeve: '60.0 cm', totalLength: '104.0 cm', chest: '55.0 cm', guideNote: '권장 165~172cm · 수트/니트 위 정핏' },
        { size: 'S', shoulder: '48.5 cm', sleeve: '61.5 cm', totalLength: '107.0 cm', chest: '58.0 cm', guideNote: '권장 170~176cm · 모던 세미오버' },
        { size: 'M', shoulder: '50.5 cm', sleeve: '63.0 cm', totalLength: '110.0 cm', chest: '61.0 cm', guideNote: '권장 174~180cm · 표준 코트 핏' },
        { size: 'L', shoulder: '52.5 cm', sleeve: '64.5 cm', totalLength: '113.0 cm', chest: '64.0 cm', guideNote: '권장 178~185cm · 여유 실루엣' },
        { size: 'XL', shoulder: '54.5 cm', sleeve: '66.0 cm', totalLength: '115.5 cm', chest: '67.0 cm', guideNote: '권장 182~189cm · 롱 실루엣' },
        { size: 'XXL', shoulder: '56.5 cm', sleeve: '67.5 cm', totalLength: '118.0 cm', chest: '70.0 cm', guideNote: '권장 186cm 이상 · 맥시 코트' },
      ];
    case 'bottoms':
      return [
        { size: 'XS', shoulder: '37.0 cm', sleeve: '31.5 cm', totalLength: '100.0 cm', chest: '32.0 cm', guideNote: '27~28 inch 대응 · 깔끔한 롱 기장' },
        { size: 'S', shoulder: '39.0 cm', sleeve: '32.5 cm', totalLength: '102.5 cm', chest: '33.5 cm', guideNote: '29~30 inch 대응 · 내추럴 와이드' },
        { size: 'M', shoulder: '41.5 cm', sleeve: '33.5 cm', totalLength: '105.0 cm', chest: '35.0 cm', guideNote: '31~32 inch 대응 · 표준 와이드 핏' },
        { size: 'L', shoulder: '44.0 cm', sleeve: '34.5 cm', totalLength: '107.5 cm', chest: '36.5 cm', guideNote: '33~34 inch 대응 · 여유 있는 통' },
        { size: 'XL', shoulder: '46.5 cm', sleeve: '35.5 cm', totalLength: '109.5 cm', chest: '38.0 cm', guideNote: '35~36 inch 대응 · 루즈 실루엣' },
        { size: 'XXL', shoulder: '49.0 cm', sleeve: '36.5 cm', totalLength: '111.5 cm', chest: '39.5 cm', guideNote: '37~38 inch 대응 · 빅 사이즈' },
      ];
    case 'shorts':
      return [
        { size: 'XS', shoulder: '37.0 cm', sleeve: '31.0 cm', totalLength: '51.0 cm', chest: '33.0 cm', guideNote: '27~28 inch 대응 · 무릎 위 기장' },
        { size: 'S', shoulder: '39.0 cm', sleeve: '32.0 cm', totalLength: '53.0 cm', chest: '34.5 cm', guideNote: '29~30 inch 대응 · 스탠다드 버뮤다' },
        { size: 'M', shoulder: '41.5 cm', sleeve: '33.0 cm', totalLength: '55.0 cm', chest: '36.0 cm', guideNote: '31~32 inch 대응 · 무릎 덮는 핏' },
        { size: 'L', shoulder: '44.0 cm', sleeve: '34.0 cm', totalLength: '57.0 cm', chest: '37.5 cm', guideNote: '33~34 inch 대응 · 와이드 버뮤다' },
        { size: 'XL', shoulder: '46.5 cm', sleeve: '35.0 cm', totalLength: '58.5 cm', chest: '39.0 cm', guideNote: '35~36 inch 대응 · 릴렉스 핏' },
        { size: 'XXL', shoulder: '49.0 cm', sleeve: '36.0 cm', totalLength: '60.0 cm', chest: '40.5 cm', guideNote: '37~38 inch 대응 · 넉넉한 통' },
      ];
    case 'footwear':
      return buildShoeChart();
    default: {
      const dims = FREE_DIMENSION_MAP[template] || [
        { label: '가로', value: '30.0 cm' },
        { label: '세로', value: '20.0 cm' },
        { label: '폭', value: '10.0 cm' },
        { label: '규격', value: 'F (Free)' },
      ];
      return [
        {
          size: 'F',
          shoulder: dims[0]?.value || '-',
          sleeve: dims[1]?.value || '-',
          totalLength: dims[2]?.value || '-',
          chest: dims[3]?.value || '-',
          guideNote: '단일 F(Free) 규격 · 실측 예상 수치(cm) 기준 자동 산출',
        },
      ];
    }
  }
}

interface RawProductSeed {
  id: string;
  name: string;
  brand: string;
  category: Product['category'];
  subCategory: string;
  style: Product['style'];
  fabric: string;
  fabricDetail: string;
  color: string;
  colorNames: string[];
  price: number;
  originalPrice: number;
  rating: number;
  reviewCount: number;
  salesVolume: number;
  badge?: string;
  tags: string[];
  description: string;
  fit: Product['specs']['fit'];
  thickness?: Product['specs']['thickness'];
  stretch?: Product['specs']['stretch'];
  touch?: string;
  chartType: ChartTemplateKey;
}

const RAW_SEEDS: RawProductSeed[] = [
  // ==========================================
  // 1. TOPS (7 Unique Items & 7 Unique Photos)
  // ==========================================
  {
    id: 'top-01',
    name: '헤비 코튼 스판 머슬핏 반팔 티셔츠',
    brand: 'MODERN FIT',
    category: '상의',
    subCategory: '반팔 티셔츠 (머슬핏)',
    style: '애슬레저',
    fabric: '수피마 코튼 95% 스판 5%',
    fabricDetail: '280g 고밀도 수피마 코튼 스판 저지 · 어깨 입체 패턴',
    color: 'Black',
    colorNames: ['Black', 'Charcoal', 'Navy', 'Beige', 'White'],
    price: 22000,
    originalPrice: 29000,
    rating: 4.9,
    reviewCount: 1640,
    salesVolume: 4820,
    badge: 'BEST',
    tags: ['#머슬핏', '#체형보정', '#수피마코튼'],
    description: '어깨와 가슴 라인은 탄탄하게 살려주고 허리 라인은 부담 없이 자연스럽게 떨어지는 3D 입체 머슬핏 반팔 티셔츠입니다.',
    fit: '머슬핏',
    stretch: '높음',
    touch: '매끄럽고 탄탄함',
    chartType: 'muscleTee',
  },
  {
    id: 'top-02',
    name: '20수 코마사 레귤러핏 포켓 반팔 티셔츠',
    brand: 'ATTIC STUDIO',
    category: '상의',
    subCategory: '반팔 티셔츠 (레귤러핏)',
    style: '미니멀',
    fabric: '코마사 20수 코튼 100%',
    fabricDetail: '230g 콤팩트 싱글 저지 · 체스트 포켓 & 갈라삼봉 넥라인',
    color: 'White',
    colorNames: ['White', 'Beige', 'Charcoal', 'Navy', 'Black'],
    price: 19000,
    originalPrice: 25000,
    rating: 4.8,
    reviewCount: 2150,
    salesVolume: 3910,
    badge: 'STEADY',
    tags: ['#레귤러핏', '#목늘어남방지', '#포켓티'],
    description: '단독 착용과 자켓 이너웨어 모두 깔끔하게 소화하는 정사이즈 레귤러핏 포켓 티셔츠입니다.',
    fit: '레귤러핏',
    touch: '부드럽고 쾌적함',
    chartType: 'regularTee',
  },
  {
    id: 'top-03',
    name: '피그먼트 워싱 박시 오버핏 반팔 티셔츠',
    brand: 'URBAN SILHOUETTE',
    category: '상의',
    subCategory: '반팔 티셔츠 (오버핏)',
    style: '스트릿',
    fabric: 'USA 헤비 코튼 100%',
    fabricDetail: '270g 16수 헤비 싱글 · 두꺼운 립 넥라인 & 드롭 숄더',
    color: 'Charcoal',
    colorNames: ['Charcoal', 'Black', 'Navy', 'Beige', 'White'],
    price: 24000,
    originalPrice: 32000,
    rating: 4.9,
    reviewCount: 1290,
    salesVolume: 3440,
    badge: 'HOT',
    tags: ['#오버핏', '#박시실루엣', '#16수헤비'],
    description: '여유 있는 드롭 숄더와 묵직한 헤비 코튼 원단으로 구김 없이 깔끔한 박스 실루엣이 유지됩니다.',
    fit: '오버핏',
    thickness: '두꺼움',
    touch: '탄탄함/묵직함',
    chartType: 'oversizedTee',
  },
  {
    id: 'top-04',
    name: '850g 슈퍼헤비 프렌치테리 풀오버 후드티',
    brand: 'MONOLITH STD',
    category: '상의',
    subCategory: '후드티',
    style: '스트릿',
    fabric: '헤비 프렌치테리 100%',
    fabricDetail: '850g/y 2합 코마사 프렌치테리 · 덤블 텐타 수축 방지',
    color: 'Charcoal',
    colorNames: ['Charcoal', 'Black', 'Navy', 'Beige', 'White'],
    price: 46000,
    originalPrice: 59000,
    rating: 5.0,
    reviewCount: 2340,
    salesVolume: 4590,
    badge: 'BEST',
    tags: ['#각잡힌후드', '#850g초헤비', '#데일리후디'],
    description: '이중 후드 원단으로 후드 볼륨이 무너지지 않고, 탄탄한 시보리와 묵직한 드레이프를 갖춘 시그니처 후드티입니다.',
    fit: '오버핏',
    thickness: '두꺼움',
    touch: '묵직하고 탄탄함',
    chartType: 'hoodieSweat',
  },
  {
    id: 'top-05',
    name: '헤리티지 덤블워싱 크루넥 맨투맨 스웻셔츠',
    brand: 'ATTIC STUDIO',
    category: '상의',
    subCategory: '맨투맨/스웻셔츠',
    style: '미니멀',
    fabric: '코마사 쭈리 100%',
    fabricDetail: '620g 고밀도 트라이엄프 테리 · V-가제트 & 사이드 리브',
    color: 'Beige',
    colorNames: ['Beige', 'White', 'Charcoal', 'Navy', 'Black'],
    price: 38000,
    originalPrice: 48000,
    rating: 4.8,
    reviewCount: 1120,
    salesVolume: 2870,
    tags: ['#맨투맨', '#사이드리브', '#미니멀스웻'],
    description: '클래식한 V-가제트 디테일과 탄탄한 립 시보리로 세탁 후에도 변형이 적은 데일리 스웻셔츠입니다.',
    fit: '오버핏',
    thickness: '보통',
    touch: '부드럽고 톡톡함',
    chartType: 'hoodieSweat',
  },
  {
    id: 'top-06',
    name: '엑스트라 파인 메리노 울 크루넥 니트 스웨터',
    brand: 'NORDIC KNIT',
    category: '상의',
    subCategory: '니트/스웨터',
    style: '미니멀',
    fabric: '메리노 울 70% 캐시미어 나일론 30%',
    fabricDetail: '7게이지 홀가먼트 무봉제 편직 · 퓨어 울 터치',
    color: 'Charcoal',
    colorNames: ['Charcoal', 'Black', 'Navy', 'Beige', 'White'],
    price: 49000,
    originalPrice: 64000,
    rating: 4.9,
    reviewCount: 930,
    salesVolume: 2610,
    badge: 'NEW',
    tags: ['#메리노울', '#크루넥니트', '#미니멀니트'],
    description: '까슬거림 없는 엑스트라 파인 메리노 울 원사로 부드러운 촉감과 적당한 두께감을 모두 갖춘 니트입니다.',
    fit: '세미오버핏',
    thickness: '보통',
    touch: '포근하고 매끄러움',
    chartType: 'knit',
  },
  {
    id: 'top-07',
    name: '오버핏 워시드 옥스포드 버튼다운 셔츠',
    brand: 'MODERN FIT',
    category: '상의',
    subCategory: '셔츠',
    style: '스마트 캐주얼',
    fabric: '40수 2합 고밀도 옥스포드 코튼 100%',
    fabricDetail: '바이오 워싱 가공 · 리얼 자개 단추 & 백 요크 박스 플리츠',
    color: 'White',
    colorNames: ['White', 'Beige', 'Navy', 'Charcoal', 'Black'],
    price: 39000,
    originalPrice: 49000,
    rating: 4.8,
    reviewCount: 1580,
    salesVolume: 3120,
    tags: ['#옥스포드셔츠', '#스마트캐주얼', '#사계절셔츠'],
    description: '바이오 워싱으로 구김이 자연스럽고 단독 또는 아우터처럼 걸치기 좋은 루즈핏 옥스포드 셔츠입니다.',
    fit: '세미오버핏',
    touch: '탄탄하고 깔끔함',
    chartType: 'shirt',
  },

  // ==========================================
  // 2. BOTTOMS (7 Unique Items & 7 Unique Photos)
  // ==========================================
  {
    id: 'bot-01',
    name: '스톤워시드 와이드 핏 데님 팬츠',
    brand: 'RAW DENIM CO',
    category: '하의',
    subCategory: '와이드 핏 데님',
    style: '스트릿',
    fabric: '13.5oz 논스트레치 코튼 데님 100%',
    fabricDetail: '엔자임 스톤 워싱 · 5포켓 클래식 리벳',
    color: 'Vintage Blue',
    colorNames: ['Vintage Blue', 'Raw Indigo', 'Washed Black', 'Ecru White'],
    price: 46000,
    originalPrice: 59000,
    rating: 4.9,
    reviewCount: 2410,
    salesVolume: 4410,
    badge: 'BEST',
    tags: ['#와이드데님', '#13.5온스', '#데일리진'],
    description: '발등 위로 묵직하게 떨어지는 이상적인 통 넓이의 와이드 데님 팬츠입니다.',
    fit: '와이드핏',
    thickness: '두꺼움',
    touch: '탄탄한 데님',
    chartType: 'bottoms',
  },
  {
    id: 'bot-02',
    name: '커브드 벌룬 핏 배럴 레그 데님 팬츠',
    brand: 'URBAN SILHOUETTE',
    category: '하의',
    subCategory: '벌룬 / 커브드 데님',
    style: '스트릿',
    fabric: '14oz 헤비 트윌 데님 100%',
    fabricDetail: '입체 아치형 커브드 패턴 · 피그먼트 다잉 워싱',
    color: 'Washed Black',
    colorNames: ['Washed Black', 'Raw Indigo', 'Vintage Blue', 'Ecru White'],
    price: 52000,
    originalPrice: 66000,
    rating: 4.9,
    reviewCount: 1180,
    salesVolume: 3320,
    badge: 'HOT',
    tags: ['#벌룬데님', '#커브드핏', '#입체실루엣'],
    description: '무릎 옆라인으로 입체적인 아치를 그리며 밑단으로 살짝 모아지는 트렌디한 벌룬 커브드 데님입니다.',
    fit: '벌룬핏',
    thickness: '두꺼움',
    touch: '묵직하고 탄탄함',
    chartType: 'bottoms',
  },
  {
    id: 'bot-03',
    name: '딥 턱 와이드 플리티드 버뮤다 치노 쇼츠',
    brand: 'MODERN FIT',
    category: '하의',
    subCategory: '반바지 (버뮤다 쇼츠)',
    style: '미니멀',
    fabric: '고밀도 코튼 트윌 100%',
    fabricDetail: '더블 투턱 플리츠 · 무릎선 5부 와이드 기장',
    color: 'Charcoal',
    colorNames: ['Charcoal', 'Beige', 'Black', 'Navy', 'White'],
    price: 32000,
    originalPrice: 42000,
    rating: 4.8,
    reviewCount: 940,
    salesVolume: 2740,
    badge: 'SEASON',
    tags: ['#버뮤다쇼츠', '#투턱반바지', '#와이드반바지'],
    description: '깊은 원턱과 와이드한 통으로 반바지에서도 슬랙스처럼 단정한 핏을 연출하는 버뮤다 쇼츠입니다.',
    fit: '와이드핏',
    touch: '매끄러운 트윌',
    chartType: 'shorts',
  },
  {
    id: 'bot-04',
    name: '헤비웨이트 3단 쭈리 와이드 스웻팬츠',
    brand: 'ATTIC STUDIO',
    category: '하의',
    subCategory: '트레이닝 (와이드 스웻팬츠)',
    style: '애슬레저',
    fabric: '헤비 코튼 쭈리 100%',
    fabricDetail: '580g 고중량 원단 · 무릎 나옴 방지 탄탄한 직조',
    color: 'Charcoal',
    colorNames: ['Charcoal', 'Black', 'Navy', 'Beige', 'White'],
    price: 36000,
    originalPrice: 46000,
    rating: 4.9,
    reviewCount: 2890,
    salesVolume: 4180,
    badge: 'BEST',
    tags: ['#와이드스웻팬츠', '#580g쭈리', '#원마일웨어'],
    description: '밑단이 깔끔하게 일자로 떨어지는 와이드 스트레이트 스웻팬츠로 장시간 착용에도 무릎 늘어남이 적습니다.',
    fit: '와이드핏',
    thickness: '두꺼움',
    stretch: '약간',
    touch: '부드럽고 탄탄함',
    chartType: 'bottoms',
  },
  {
    id: 'bot-05',
    name: '테크 플리스 테이퍼드 커프스 조거 팬츠',
    brand: 'URBAN TECH',
    category: '하의',
    subCategory: '조거 팬츠',
    style: '애슬레저',
    fabric: '코튼 78% 폴리 더블니트 22%',
    fabricDetail: '발목 립 시보리 커프스 · 히든 지퍼 사이드 포켓',
    color: 'Black',
    colorNames: ['Black', 'Charcoal', 'Navy', 'Beige', 'White'],
    price: 38000,
    originalPrice: 48000,
    rating: 4.8,
    reviewCount: 1120,
    salesVolume: 2390,
    tags: ['#조거팬츠', '#테이퍼드핏', '#스니커즈코디'],
    description: '발목을 탄탄하게 감싸 스니커즈 실루엣을 돋보이게 해주는 세미 테이퍼드 조거 팬츠입니다.',
    fit: '레귤러핏',
    stretch: '높음',
    touch: '탄력있고 쾌적함',
    chartType: 'bottoms',
  },
  {
    id: 'bot-06',
    name: '나일론 립스탑 스트링 카고 파라슈트 팬츠',
    brand: 'URBAN TECH',
    category: '하의',
    subCategory: '카고 트랙팬츠',
    style: '고프코어',
    fabric: '고밀도 나일론 립스탑 100%',
    fabricDetail: '생활 방수 발수 코팅 · 허리 벨트 및 밑단 스토퍼',
    color: 'Olive',
    colorNames: ['Olive', 'Black', 'Charcoal', 'Navy', 'Beige'],
    price: 48000,
    originalPrice: 62000,
    rating: 4.9,
    reviewCount: 1730,
    salesVolume: 3560,
    badge: 'HOT',
    tags: ['#고프코어팬츠', '#파라슈트팬츠', '#카고팬츠'],
    description: '입체 무릎 다트와 밑단 스트링 조절로 스트레이트핏과 조거핏 두 가지 연출이 모두 가능한 테크 카고 팬츠입니다.',
    fit: '와이드핏',
    thickness: '얇음',
    touch: '바스락거리는 나일론',
    chartType: 'bottoms',
  },
  {
    id: 'bot-07',
    name: '투턱 와이드 T/R 울 블렌드 드레스 슬랙스',
    brand: 'MODERN FIT',
    category: '하의',
    subCategory: '와이드 슬랙스',
    style: '스마트 캐주얼',
    fabric: '울 30% 레이온 20% 폴리 50%',
    fabricDetail: '구김 방지 찰랑이는 드레이프 · 히든 밴딩 웨이스트',
    color: 'Black',
    colorNames: ['Black', 'Charcoal', 'Navy', 'Beige', 'White'],
    price: 42000,
    originalPrice: 54000,
    rating: 4.9,
    reviewCount: 2210,
    salesVolume: 3890,
    badge: 'BEST',
    tags: ['#와이드슬랙스', '#투턱슬랙스', '#데일리슬랙스'],
    description: '깊은 투턱 플리츠가 힙과 허벅지를 커버하며 완벽한 일자 드레이프로 떨어지는 데일리 슬랙스입니다.',
    fit: '와이드핏',
    stretch: '약간',
    touch: '찰랑이고 매끄러움',
    chartType: 'bottoms',
  },

  // ==========================================
  // 3. OUTERWEAR (7 Unique Items · 70,000 ~ 150,000 KRW)
  // ==========================================
  {
    id: 'out-01',
    name: '800FP 덕다운 미니멀 숏 푸퍼 패딩',
    brand: 'MONOLITH STD',
    category: '아우터',
    subCategory: '패딩 (숏패딩)',
    style: '미니멀',
    fabric: '매트 타슬란 나일론 / 덕다운 80:20',
    fabricDetail: '필파워 800 고밀도 구스급 볼륨 · 투웨이 YKK 지퍼',
    color: 'Black',
    colorNames: ['Black', 'Charcoal', 'Navy', 'Beige', 'White'],
    price: 138000,
    originalPrice: 175000,
    rating: 5.0,
    reviewCount: 2140,
    salesVolume: 4650,
    badge: 'BEST',
    tags: ['#숏패딩', '#덕다운8020', '#윈터필수'],
    description: '과하지 않은 매트한 광택감과 입체적인 배플 볼륨으로 보온성과 세련된 핏을 동시에 잡은 숏 푸퍼입니다.',
    fit: '오버핏',
    thickness: '두꺼움',
    touch: '매트하고 포근함',
    chartType: 'outerShort',
  },
  {
    id: 'out-02',
    name: '720g 투웨이 헤비 프렌치테리 후드 집업',
    brand: 'ATTIC STUDIO',
    category: '아우터',
    subCategory: '후드 집업',
    style: '스트릿',
    fabric: '헤비 코튼 프렌치테리 100%',
    fabricDetail: '투웨이 메탈 지퍼 · 립 커프스 & 더블 레이어 후드',
    color: 'Charcoal',
    colorNames: ['Charcoal', 'Black', 'Navy', 'Beige', 'White'],
    price: 70000,
    originalPrice: 89000,
    rating: 4.9,
    reviewCount: 1680,
    salesVolume: 3740,
    badge: 'STEADY',
    tags: ['#투웨이후드집업', '#간절기아우터', '#헤비테리'],
    description: '하단 지퍼를 살짝 열어 레이어링하기 좋은 투웨이 지퍼 사양의 탄탄한 후드 집업 자켓입니다.',
    fit: '오버핏',
    thickness: '두꺼움',
    touch: '탄탄한 코튼',
    chartType: 'hoodieSweat',
  },
  {
    id: 'out-03',
    name: '호주산 메리노 울 발마칸 롱 오버코트',
    brand: 'MODERN FIT',
    category: '아우터',
    subCategory: '오버코트',
    style: '미니멀',
    fabric: '버진 울 85% 캐시미어/나일론 15%',
    fabricDetail: '980g 고중량 이중직 멜톤 울 · 레글런 숄더 패턴',
    color: 'Charcoal',
    colorNames: ['Charcoal', 'Black', 'Navy', 'Beige', 'White'],
    price: 149000,
    originalPrice: 189000,
    rating: 4.9,
    reviewCount: 1120,
    salesVolume: 2950,
    badge: 'PREMIUM',
    tags: ['#발마칸코트', '#롱오버코트', '#이중직울'],
    description: '부드러운 레글런 어깨선과 여유로운 A라인 실루엣이 체형을 완벽하게 보정해주는 프리미엄 발마칸 코트입니다.',
    fit: '오버핏',
    thickness: '두꺼움',
    touch: '고급스럽고 묵직함',
    chartType: 'outerCoat',
  },
  {
    id: 'out-04',
    name: 'B-3 시어링 칼라 비건 레더 무스탕 자켓',
    brand: 'CRAFT LEATHER',
    category: '아우터',
    subCategory: '무스탕/시어링',
    style: '스트릿',
    fabric: '크랙 비건 레더 / 에코 시어링 퍼',
    fabricDetail: '넥 더블 버클 스트랩 · 리얼 양털 질감 내부 보온 안감',
    color: 'Black',
    colorNames: ['Black', 'Charcoal', 'Beige', 'Navy', 'White'],
    price: 144000,
    originalPrice: 184000,
    rating: 4.9,
    reviewCount: 1350,
    salesVolume: 3180,
    badge: 'HOT',
    tags: ['#무스탕자켓', '#시어링자켓', '#겨울레더'],
    description: '자연스러운 가죽 크랙 텍스처와 포근한 에코 시어링 칼라의 대비가 매력적인 B-3 무스탕 자켓입니다.',
    fit: '박시핏',
    thickness: '두꺼움',
    touch: '부드러운 퍼/레더',
    chartType: 'outerShort',
  },
  {
    id: 'out-05',
    name: '3-레이어 방수 테크 쉘 마운틴 윈드브레이커',
    brand: 'URBAN TECH',
    category: '아우터',
    subCategory: '바람막이/쉘자켓',
    style: '고프코어',
    fabric: '3-레이어 고밀도 나일론 멤브레인',
    fabricDetail: '심실링 방수 테이핑 · 방수 지퍼 & 후드 스토퍼',
    color: 'Olive',
    colorNames: ['Olive', 'Black', 'Charcoal', 'Navy', 'Beige'],
    price: 98000,
    originalPrice: 126000,
    rating: 4.9,
    reviewCount: 1490,
    salesVolume: 3420,
    badge: 'TECH',
    tags: ['#고프코어자켓', '#방수바람막이', '#3레이어쉘'],
    description: '비와 바람을 완벽하게 차단하면서 투습성이 뛰어난 도심형 고프코어 3-레이어 쉘 자켓입니다.',
    fit: '오버핏',
    thickness: '보통',
    touch: '바스락거리는 쉘',
    chartType: 'outerShort',
  },
  {
    id: 'out-06',
    name: '스웨이드 워크 트러커 크롭 블루종 자켓',
    brand: 'RAW DENIM CO',
    category: '아우터',
    subCategory: '블루종/트러커',
    style: '아메카지',
    fabric: '고밀도 스웨이드 코튼 트윌',
    fabricDetail: '투포켓 플랩 디테일 · 크롭 기장 스탠다드 칼라',
    color: 'Beige',
    colorNames: ['Beige', 'Charcoal', 'Black', 'Navy', 'White'],
    price: 86000,
    originalPrice: 112000,
    rating: 4.8,
    reviewCount: 820,
    salesVolume: 2150,
    tags: ['#스웨이드자켓', '#트러커자켓', '#크롭블루종'],
    description: '부드러운 기모 터치감의 스웨이드 트윌 소재로 클래식한 아메카지 무드를 살린 워크 트러커 자켓입니다.',
    fit: '박시핏',
    thickness: '보통',
    touch: '보드라운 스웨이드',
    chartType: 'outerShort',
  },
  {
    id: 'out-07',
    name: '싱글 3-버튼 테일러드 울 블레이저 자켓',
    brand: 'MODERN FIT',
    category: '아우터',
    subCategory: '블레이저/자켓',
    style: '스마트 캐주얼',
    fabric: '호주산 파인 울 60% 폴리 40%',
    fabricDetail: '소뿔 단추 & 내추럴 패드 어깨 · 리얼 절개 포켓',
    color: 'Charcoal',
    colorNames: ['Charcoal', 'Black', 'Navy', 'Beige', 'White'],
    price: 112000,
    originalPrice: 145000,
    rating: 4.9,
    reviewCount: 910,
    salesVolume: 2480,
    tags: ['#울블레이저', '#미니멀자켓', '#스마트캐주얼'],
    description: '세미 드롭 숄더와 매끄러운 라펠 라인으로 셔츠부터 티셔츠까지 폭넓게 매치되는 울 블레이저입니다.',
    fit: '세미오버핏',
    thickness: '보통',
    touch: '매끄러운 울소모',
    chartType: 'outerShort',
  },

  // ==========================================
  // 4. FOOTWEAR (7 Unique Items · 220 ~ 300mm · No Navy/Blue)
  // ==========================================
  {
    id: 'shoe-01',
    name: '테크 메쉬 트레일 러닝 스니커즈',
    brand: 'URBAN TECH',
    category: '슈즈',
    subCategory: '러닝화 / 스니커즈',
    style: '고프코어',
    fabric: '통기성 엔지니어드 메쉬 + 스웨이드 오버레이',
    fabricDetail: '고탄성 EVA 미드솔 · 멀티 그립 러버 아웃솔 (4cm 굽)',
    color: 'Silver Grey',
    colorNames: ['Silver Grey', 'Black', 'White', 'Charcoal'],
    price: 79000,
    originalPrice: 99000,
    rating: 4.9,
    reviewCount: 2680,
    salesVolume: 4710,
    badge: 'BEST',
    tags: ['#러닝스니커즈', '#메쉬운동화', '#키높이4cm'],
    description: '가벼운 메쉬와 입체 스웨이드 패널의 조화로 와이드 팬츠와 환상적인 밸런스를 보여주는 테크 러닝 스니커즈입니다.',
    fit: '정사이즈',
    touch: '가볍고 쿠셔닝 우수',
    chartType: 'footwear',
  },
  {
    id: 'shoe-02',
    name: '미니멀 로우탑 코트 캔버스 스니커즈',
    brand: 'ATTIC STUDIO',
    category: '슈즈',
    subCategory: '코트 스니커즈',
    style: '미니멀',
    fabric: '헤비 코튼 캔버스 + 풀그레인 레더 트림',
    fabricDetail: '오솔라이트 쿠션 인솔 · 자연 고무 컵솔',
    color: 'White',
    colorNames: ['White', 'Beige', 'Charcoal', 'Black'],
    price: 54000,
    originalPrice: 69000,
    rating: 4.8,
    reviewCount: 1920,
    salesVolume: 3680,
    badge: 'STEADY',
    tags: ['#코트스니커즈', '#미니멀단화', '#데일리슈즈'],
    description: '불필요한 로고를 덜어내고 캔버스와 가죽의 깔끔한 대비만 남긴 미니멀 로우탑 스니커즈입니다.',
    fit: '정사이즈',
    touch: '산뜻하고 탄탄함',
    chartType: 'footwear',
  },
  {
    id: 'shoe-03',
    name: '비브람 청키 러그솔 카프스킨 더비 슈즈',
    brand: 'CRAFT LEATHER',
    category: '슈즈',
    subCategory: '더비 슈즈',
    style: '스마트 캐주얼',
    fabric: '이태리 풀그레인 카프스킨 100%',
    fabricDetail: '4.5cm 비브람 코만도 러그솔 · 굿이어 웰트 공법',
    color: 'Black',
    colorNames: ['Black', 'Charcoal', 'Beige', 'White'],
    price: 96000,
    originalPrice: 124000,
    rating: 4.9,
    reviewCount: 1470,
    salesVolume: 3290,
    badge: 'BEST',
    tags: ['#청키더비슈즈', '#소가죽구두', '#키높이4.5cm'],
    description: '포멀한 슬랙스부터 와이드 데님까지 모두 아우르는 둥근 라스트의 청키 더비 슈즈입니다.',
    fit: '정사이즈',
    touch: '부드러운 천연가죽',
    chartType: 'footwear',
  },
  {
    id: 'shoe-04',
    name: '스퀘어 토 실버 버클 레더 뮬 로퍼',
    brand: 'CRAFT LEATHER',
    category: '슈즈',
    subCategory: '뮬 / 로퍼',
    style: '미니멀',
    fabric: '천연 복스 소가죽 + 돈피 안감',
    fabricDetail: '스퀘어 라스트 · 아웃솔 논슬립 고무 인서트',
    color: 'Black',
    colorNames: ['Black', 'Charcoal', 'Beige', 'White'],
    price: 72000,
    originalPrice: 92000,
    rating: 4.8,
    reviewCount: 860,
    salesVolume: 2140,
    tags: ['#레더뮬', '#스퀘어토', '#미니멀로퍼'],
    description: '신고 벗기 편한 슬립온 구조에 정갈한 버클 디테일을 더해 와이드 팬츠 밑단과 매끈하게 어우러집니다.',
    fit: '정사이즈',
    touch: '매끄러운 가죽',
    chartType: 'footwear',
  },
  {
    id: 'shoe-05',
    name: '카프스킨 청키 러그솔 첼시 부츠',
    brand: 'CRAFT LEATHER',
    category: '슈즈',
    subCategory: '부츠',
    style: '미니멀',
    fabric: '천연 소가죽 + 고탄성 사이드 밴딩',
    fabricDetail: '5cm 워커 러그 아웃솔 · 발목 슬림 샤프트 라인',
    color: 'Black',
    colorNames: ['Black', 'Charcoal', 'Beige'],
    price: 108000,
    originalPrice: 138000,
    rating: 4.9,
    reviewCount: 1090,
    salesVolume: 2760,
    badge: 'SEASON',
    tags: ['#첼시부츠', '#러그솔부츠', '#5cm키높이'],
    description: '발목을 탄탄하게 감싸는 엘라스틱 밴드와 5cm 청키 러그솔이 돋보이는 모던 첼시 부츠입니다.',
    fit: '정사이즈',
    touch: '유연한 카프스킨',
    chartType: 'footwear',
  },
  {
    id: 'shoe-06',
    name: '하이탑 워시드 14oz 캔버스 스니커즈',
    brand: 'RAW DENIM CO',
    category: '슈즈',
    subCategory: '캔버스화',
    style: '아메카지',
    fabric: '14oz 헤비 워시드 코튼 캔버스',
    fabricDetail: '벌커나이즈드 에이징 러버 토캡 · 6mm 쿠션 인솔',
    color: 'Charcoal',
    colorNames: ['Charcoal', 'Black', 'White', 'Beige'],
    price: 44000,
    originalPrice: 58000,
    rating: 4.8,
    reviewCount: 1340,
    salesVolume: 2980,
    tags: ['#하이탑캔버스', '#아메카지슈즈', '#데일리단화'],
    description: '빈티지 워싱 캔버스와 크림 러버 토캡이 조화를 이루어 데님·치노 팬츠 어디에나 잘 어울리는 하이탑입니다.',
    fit: '정사이즈',
    touch: '견고한 캔버스',
    chartType: 'footwear',
  },
  {
    id: 'shoe-07',
    name: '이태리 스웨이드 클래식 페니 로퍼',
    brand: 'MODERN FIT',
    category: '슈즈',
    subCategory: '로퍼',
    style: '스마트 캐주얼',
    fabric: '이태리 천연 스플리트 스웨이드',
    fabricDetail: '스택트 레더 웰트 솔 · 손바느질 모카신 스티치',
    color: 'Beige',
    colorNames: ['Beige', 'Black', 'Charcoal'],
    price: 84000,
    originalPrice: 108000,
    rating: 4.9,
    reviewCount: 790,
    salesVolume: 2050,
    tags: ['#페니로퍼', '#스웨이드로퍼', '#모카신'],
    description: '부드러운 스웨이드 어퍼와 브라운 레더 웰트 솔이 어우러져 클래식한 무드를 완성하는 페니 로퍼입니다.',
    fit: '정사이즈',
    touch: '벨벳 같은 스웨이드',
    chartType: 'footwear',
  },

  // ==========================================
  // 5. HEADWEAR & ACCESSORIES (8 Unique Items · F Size + cm specs · No Navy/Blue)
  // ==========================================
  {
    id: 'acc-01',
    name: '피그먼트 워싱 딥크라운 코튼 볼캡',
    brand: 'ATTIC STUDIO',
    category: '모자/액세서리',
    subCategory: '볼캡',
    style: '미니멀',
    fabric: '바이오 워싱 코튼 트윌 100%',
    fabricDetail: '6패널 딥 크라운 · 앤틱 황동 메탈 버클',
    color: 'Beige',
    colorNames: ['Beige', 'Black', 'Charcoal', 'White'],
    price: 21000,
    originalPrice: 28000,
    rating: 4.9,
    reviewCount: 2540,
    salesVolume: 4320,
    badge: 'BEST',
    tags: ['#소두볼캡', '#피그먼트캡', '#딥크라운'],
    description: '깊은 크라운과 얼굴형을 갸름하게 잡아주는 와이드 커브드 챙이 특징인 데일리 워싱 볼캡입니다.',
    fit: '정사이즈',
    touch: '소프트 워싱 코튼',
    chartType: 'hatCap',
  },
  {
    id: 'acc-02',
    name: '엑스트라 파인 울 골지 숏 커프 비니',
    brand: 'NORDIC KNIT',
    category: '모자/액세서리',
    subCategory: '비니',
    style: '스트릿',
    fabric: '메리노 울 50% 아크릴 50%',
    fabricDetail: '2x2 리브 립 조직 · 보풀 방지 안티필링 가공',
    color: 'Charcoal',
    colorNames: ['Charcoal', 'Black', 'Beige', 'White'],
    price: 18000,
    originalPrice: 24000,
    rating: 4.8,
    reviewCount: 1180,
    salesVolume: 2670,
    tags: ['#숏비니', '#골지비니', '#윈터헤드웨어'],
    description: '압박감 없이 탄탄한 신축성으로 두상에 자연스럽게 밀착되는 숏 커프 비니입니다.',
    fit: '정사이즈',
    stretch: '높음',
    touch: '포근하고 쫀쫀함',
    chartType: 'hatBeanie',
  },
  {
    id: 'acc-03',
    name: '워시드 코튼 트윌 스티치 버킷햇',
    brand: 'RAW DENIM CO',
    category: '모자/액세서리',
    subCategory: '버킷햇',
    style: '고프코어',
    fabric: '워시드 코튼 캔버스 100%',
    fabricDetail: '7줄 챙 강화 스티치 · 아일렛 통풍구',
    color: 'Charcoal',
    colorNames: ['Charcoal', 'Black', 'Beige', 'White'],
    price: 24000,
    originalPrice: 32000,
    rating: 4.8,
    reviewCount: 740,
    salesVolume: 1890,
    tags: ['#버킷햇', '#스티치모자', '#스트릿햇'],
    description: '적당한 길이의 브림과 탄탄한 7줄 스티치가 형태를 오래 유지해주는 워시드 버킷햇입니다.',
    fit: '정사이즈',
    touch: '탄탄한 캔버스',
    chartType: 'hatBucket',
  },
  {
    id: 'acc-04',
    name: '925 스털링 실버 커브 링크 체인 목걸이',
    brand: 'SILVER STUDIO',
    category: '모자/액세서리',
    subCategory: '목걸이',
    style: '미니멀',
    fabric: '925 Sterling Silver (알러지 프리)',
    fabricDetail: '5mm 컷팅 커브 체인 · 자체 제작 랍스터 잠금장치',
    color: 'Sterling Silver',
    colorNames: ['Sterling Silver', 'Burnished Silver', 'Matte Black'],
    price: 39000,
    originalPrice: 52000,
    rating: 4.9,
    reviewCount: 1620,
    salesVolume: 3240,
    badge: 'HOT',
    tags: ['#실버목걸이', '#925실버', '#체인네크리스'],
    description: '과하지 않은 5mm 체인 굵기로 티셔츠나 니트 위에 포인트로 매치하기 가장 이상적인 실버 목걸이입니다.',
    fit: '정사이즈',
    touch: '매끄러운 스털링실버',
    chartType: 'accNecklace',
  },
  {
    id: 'acc-05',
    name: '925 실버 미니멀 플레인 밴드 반지',
    brand: 'SILVER STUDIO',
    category: '모자/액세서리',
    subCategory: '반지',
    style: '미니멀',
    fabric: '925 Sterling Silver 100%',
    fabricDetail: '심리스 360° 원형 라운드 밴드 · 핸드 폴리싱 유광 마감',
    color: 'Sterling Silver',
    colorNames: ['Sterling Silver', 'Burnished Silver', 'Matte Black'],
    price: 29000,
    originalPrice: 39000,
    rating: 4.9,
    reviewCount: 980,
    salesVolume: 2410,
    tags: ['#밴드링', '#플레인링', '#925실버반지'],
    description: '장식이나 각인 없이 매끈한 원형 곡선으로 완성해 데일리로 부담 없이 착용하기 좋은 미니멀 플레인 밴드 반지입니다.',
    fit: '정사이즈',
    touch: '실버 925',
    chartType: 'accRing',
  },
  {
    id: 'acc-06',
    name: '925 실버 스퀘어 박스 링크 체인 팔찌',
    brand: 'SILVER STUDIO',
    category: '모자/액세서리',
    subCategory: '팔찌',
    style: '미니멀',
    fabric: '925 Sterling Silver 100%',
    fabricDetail: '4mm 베네치안 박스 체인 · 견고한 카라비너 클라스프',
    color: 'Sterling Silver',
    colorNames: ['Sterling Silver', 'Burnished Silver', 'Matte Black'],
    price: 36000,
    originalPrice: 48000,
    rating: 4.8,
    reviewCount: 840,
    salesVolume: 2090,
    tags: ['#실버팔찌', '#박스체인', '#주얼리레이어링'],
    description: '단독 착용은 물론 시계와 함께 레이어드하기 좋은 입체 스퀘어 박스 링크 실버 팔찌입니다.',
    fit: '정사이즈',
    touch: '스털링 실버',
    chartType: 'accBracelet',
  },
  {
    id: 'acc-07',
    name: '초경량 베타 티타늄 오벌 아이웨어 안경',
    brand: 'OPTIC LAB',
    category: '모자/액세서리',
    subCategory: '아이웨어',
    style: '스마트 캐주얼',
    fabric: '일본산 베타 티타늄 100%',
    fabricDetail: '무게 11g 초경량 프레임 · 블루라이트 차단 클리어 렌즈',
    color: 'Sterling Silver',
    colorNames: ['Sterling Silver', 'Burnished Silver', 'Matte Black'],
    price: 54000,
    originalPrice: 72000,
    rating: 4.9,
    reviewCount: 1410,
    salesVolume: 3080,
    badge: 'BEST',
    tags: ['#티타늄안경', '#오벌안경', '#긱시크'],
    description: '장시간 착용해도 콧대 눌림이 없는 11g 초경량 베타 티타늄 소재의 슬림 오벌 안경테입니다.',
    fit: '정사이즈',
    touch: '초경량 티타늄',
    chartType: 'accGlasses',
  },
  {
    id: 'acc-08',
    name: '이태리 풀그레인 카프스킨 스퀘어 버클 벨트',
    brand: 'CRAFT LEATHER',
    category: '모자/액세서리',
    subCategory: '벨트',
    style: '미니멀',
    fabric: '이태리 풀그레인 천연 소가죽',
    fabricDetail: '브러시드 무광 메탈 버클 · 폭 30mm 스탠다드',
    color: 'Black',
    colorNames: ['Black', 'Charcoal', 'Beige'],
    price: 29000,
    originalPrice: 38000,
    rating: 4.9,
    reviewCount: 1120,
    salesVolume: 2560,
    tags: ['#가죽벨트', '#슬랙스벨트', '#미니멀버클'],
    description: '유연하고 갈라짐 없는 통가죽에 매트 실버 사각 버클을 매치해 슬랙스와 데님 모두 잘 어울립니다.',
    fit: '정사이즈',
    touch: '부드러운 카프스킨',
    chartType: 'accBelt',
  },
  {
    id: 'acc-09',
    name: '미니멀 메탈 체인 목걸이',
    brand: 'SILVER STUDIO',
    category: '모자/액세서리',
    subCategory: '목걸이',
    style: '미니멀',
    fabric: '316L 써지컬 스틸 100% (알러지 프리)',
    fabricDetail: '슬림 피가로 메탈 링크 · 변색 방지 브러시드 마감',
    color: 'Sterling Silver',
    colorNames: ['Sterling Silver', 'Gold', 'Burnished Silver', 'Matte Black'],
    price: 32000,
    originalPrice: 44000,
    rating: 4.9,
    reviewCount: 720,
    salesVolume: 1850,
    badge: 'NEW',
    tags: ['#메탈목걸이', '#체인네크리스', '#써지컬스틸'],
    description: '담백한 메탈 링크 비율과 세련된 스틸 광택이 어우러져 어떤 룩에도 자연스럽게 녹아드는 미니멀 체인 목걸이입니다.',
    fit: '정사이즈',
    touch: '매끄러운 써지컬 스틸',
    chartType: 'accNecklace',
  },
  {
    id: 'acc-10',
    name: '심플 줄 목걸이',
    brand: 'SILVER STUDIO',
    category: '모자/액세서리',
    subCategory: '목걸이',
    style: '미니멀',
    fabric: '왁스 코팅 코튼 코드 & 925 실버 클라스프',
    fabricDetail: '2mm 슬림 라운드 코드 · 미니멀 실린더 메탈 잠금',
    color: 'Black',
    colorNames: ['Black', 'Brown', 'Charcoal', 'Beige'],
    price: 21000,
    originalPrice: 29000,
    rating: 4.8,
    reviewCount: 640,
    salesVolume: 1620,
    tags: ['#줄목걸이', '#코드네크리스', '#데일리목걸이'],
    description: '군더더기 없는 얇은 코드 라인과 컴팩트한 메탈 잠금으로 완성해 가볍게 데일리 포인트로 착용하기 좋은 줄 목걸이입니다.',
    fit: '정사이즈',
    touch: '유연한 왁스 코드',
    chartType: 'accCordNecklace',
  },
  {
    id: 'acc-11',
    name: '슬림 씬 레더 팔찌',
    brand: 'CRAFT LEATHER',
    category: '모자/액세서리',
    subCategory: '팔찌',
    style: '미니멀',
    fabric: '이태리 베지터블 카프스킨 100%',
    fabricDetail: '4mm 슬림 내로우 스트랩 · 무장식 에지 코팅 미니멀 마감',
    color: 'Black',
    colorNames: ['Black', 'Brown', 'Charcoal', 'Beige'],
    price: 24000,
    originalPrice: 32000,
    rating: 4.9,
    reviewCount: 630,
    salesVolume: 1680,
    badge: 'NEW',
    tags: ['#슬림레더팔찌', '#얇은가죽팔찌', '#레이어드팔찌'],
    description: '불필요한 장식이나 과한 두께감 없이 4mm의 슬림한 폭으로 손목 라인을 담백하게 감싸주는 미니멀 가죽 팔찌입니다.',
    fit: '정사이즈',
    touch: '부드러운 카프스킨',
    chartType: 'accSlimLeatherBracelet',
  },
  {
    id: 'acc-12',
    name: '포인트 디테일 레더 팔찌',
    brand: 'CRAFT LEATHER',
    category: '모자/액세서리',
    subCategory: '팔찌',
    style: '스마트 캐주얼',
    fabric: '이태리 풀그레인 레더 & 브러시드 스틸 클라스프',
    fabricDetail: '정교한 더블 스티치 라인 · 원터치 메탈 버클 잠금',
    color: 'Brown',
    colorNames: ['Black', 'Brown', 'Charcoal', 'Beige'],
    price: 34000,
    originalPrice: 46000,
    rating: 4.9,
    reviewCount: 780,
    salesVolume: 1940,
    badge: 'NEW',
    tags: ['#레더팔찌', '#버클팔찌', '#손목포인트'],
    description: '견고한 천연 가죽 스트랩에 은은한 브러시드 스틸 버클과 섬세한 스티치 포인트를 더한 데일리 레더 팔찌입니다.',
    fit: '정사이즈',
    touch: '탄탄한 풀그레인 레더',
    chartType: 'accLeatherBracelet',
  },

  // ==========================================
  // 6. BAGS (7 Unique Items · F Size + cm dimensions · No Navy/Blue)
  // ==========================================
  {
    id: 'bag-01',
    name: '미니멀 매트 나일론 16인치 커뮤터 백팩',
    brand: 'URBAN TECH',
    category: '가방',
    subCategory: '백팩',
    style: '미니멀',
    fabric: '코듀라 발리스틱 나일론 1680D',
    fabricDetail: '독립 패딩 노트북 수납공간 · 방수 YKK 지퍼 & 에어메쉬 등판',
    color: 'Charcoal',
    colorNames: ['Charcoal', 'Black', 'Beige', 'Olive'],
    price: 58000,
    originalPrice: 76000,
    rating: 4.9,
    reviewCount: 1840,
    salesVolume: 4050,
    badge: 'BEST',
    tags: ['#백팩', '#노트북가방', '#직장인백팩'],
    description: '각이 무너지지 않는 슬림한 스퀘어 쉐입에 16인치 노트북까지 넉넉히 수납 가능한 데일리 백팩입니다.',
    fit: '정사이즈',
    touch: '탄탄한 나일론',
    chartType: 'bagBackpack',
  },
  {
    id: 'bag-02',
    name: '코듀라 유틸리티 퀵버클 크로스 슬링백',
    brand: 'URBAN TECH',
    category: '가방',
    subCategory: '크로스백',
    style: '고프코어',
    fabric: 'CORDURA 1000D 고강도 나일론',
    fabricDetail: '마그네틱 퀵릴리즈 메탈 버클 · 몰리 웨빙 스트랩',
    color: 'Black',
    colorNames: ['Black', 'Charcoal', 'Olive', 'Beige'],
    price: 42000,
    originalPrice: 56000,
    rating: 4.9,
    reviewCount: 1520,
    salesVolume: 3390,
    badge: 'HOT',
    tags: ['#슬링백', '#크로스백', '#코듀라'],
    description: '원터치 마그네틱 버클과 다수의 지퍼 포켓으로 아웃도어와 도심 일상 모두 편한 크로스 슬링백입니다.',
    fit: '정사이즈',
    touch: '고강도 코듀라',
    chartType: 'bagSling',
  },
  {
    id: 'bag-03',
    name: '헤비 캔버스 & 새들 레더 핸들 토트백',
    brand: 'RAW DENIM CO',
    category: '가방',
    subCategory: '토트백',
    style: '아메카지',
    fabric: '18oz 헤비 코튼 캔버스 + 베지터블 가죽',
    fabricDetail: '황동 리벳 보강 · 내부 텀블러 및 노트북 분리 포켓',
    color: 'Charcoal',
    colorNames: ['Charcoal', 'Black', 'Beige', 'White'],
    price: 48000,
    originalPrice: 64000,
    rating: 4.8,
    reviewCount: 940,
    salesVolume: 2310,
    tags: ['#토트백', '#캔버스백', '#가죽핸들'],
    description: '18oz 초고밀도 캔버스 몸판과 시간이 지날수록 에이징되는 새들 브라운 천연 가죽 핸들이 어우러진 토트백입니다.',
    fit: '정사이즈',
    touch: '묵직한 캔버스',
    chartType: 'bagTote',
  },
  {
    id: 'bag-04',
    name: '워터프루프 나일론 플랩 메신저백',
    brand: 'MONOLITH STD',
    category: '가방',
    subCategory: '메신저백',
    style: '스트릿',
    fabric: '생활 방수 트윌 나일론 100%',
    fabricDetail: '와이드 50mm 웨빙 숄더 스트랩 · 이너 멀티 오거나이저',
    color: 'Charcoal',
    colorNames: ['Charcoal', 'Black', 'Olive', 'Beige'],
    price: 44000,
    originalPrice: 58000,
    rating: 4.8,
    reviewCount: 1180,
    salesVolume: 2840,
    tags: ['#메신저백', '#대학생가방', '#플랩백'],
    description: '넓은 어깨 끈으로 무거운 짐도 편하게 멜 수 있는 모던 스트릿 감성의 플랩 메신저백입니다.',
    fit: '정사이즈',
    touch: '매트한 방수 나일론',
    chartType: 'bagMessenger',
  },
  {
    id: 'bag-05',
    name: '매트 카프스킨 크레센트 숄더백',
    brand: 'ATTIC STUDIO',
    category: '가방',
    subCategory: '숄더백',
    style: '미니멀',
    fabric: '천연 세미 매트 소가죽 100%',
    fabricDetail: '길이 조절 핀 버클 스트랩 · 스웨이드 안감 마감',
    color: 'Black',
    colorNames: ['Black', 'Charcoal', 'Beige', 'White'],
    price: 74000,
    originalPrice: 96000,
    rating: 4.9,
    reviewCount: 870,
    salesVolume: 2490,
    badge: 'NEW',
    tags: ['#크레센트백', '#가죽숄더백', '#미니멀백'],
    description: '몸에 부드럽게 감기는 반달 곡선 쉐입의 천연 가죽 숄더백으로 미니멀 룩에 완벽한 포인트가 됩니다.',
    fit: '정사이즈',
    touch: '유연한 가죽',
    chartType: 'bagShoulder',
  },
  {
    id: 'bag-06',
    name: '위켄더 2박3일 캔버스 보스턴 더플백',
    brand: 'RAW DENIM CO',
    category: '가방',
    subCategory: '더플백/여행가방',
    style: '아메카지',
    fabric: '16oz 헤비 코튼 캔버스 100%',
    fabricDetail: '40L 대용량 기내 반입 규격 · 바닥 마모 방지 아일렛',
    color: 'Beige',
    colorNames: ['Beige', 'Charcoal', 'Black', 'Olive'],
    price: 54000,
    originalPrice: 72000,
    rating: 4.9,
    reviewCount: 640,
    salesVolume: 1920,
    tags: ['#더플백', '#보스턴백', '#2박3일여행'],
    description: '헬스장부터 주말 여행까지 넉넉하게 수납할 수 있는 견고한 원통형 캔버스 보스턴 더플백입니다.',
    fit: '정사이즈',
    touch: '탄탄한 캔버스',
    chartType: 'bagDuffle',
  },
  {
    id: 'bag-07',
    name: '립스탑 나일론 경량 사코슈 크로스 파우치',
    brand: 'URBAN TECH',
    category: '가방',
    subCategory: '사코슈/파우치',
    style: '고프코어',
    fabric: '초경량 립스탑 나일론 100%',
    fabricDetail: '파라코드 스토퍼 스트랩 · 무게 95g 발수 원단',
    color: 'Olive',
    colorNames: ['Olive', 'Black', 'Charcoal', 'Beige'],
    price: 22000,
    originalPrice: 29000,
    rating: 4.8,
    reviewCount: 910,
    salesVolume: 2260,
    tags: ['#사코슈백', '#미니크로스백', '#고프코어'],
    description: '스마트폰과 지갑, 이어폰 등 필수 소지품을 가볍게 휴대할 수 있는 립스탑 사코슈 파우치입니다.',
    fit: '정사이즈',
    touch: '초경량 립스탑',
    chartType: 'bagSacoche',
  },
];

export const CLOTHES_LIST: Product[] = RAW_SEEDS.map((s, idx) => {
  const colors = buildColors(s.colorNames);
  const colorImages = buildColorImages(s.id, s.colorNames);
  const primaryImage = colorImages[s.color] || Object.values(colorImages)[0];

  const categorySizes =
    s.category === '슈즈'
      ? SHOE_SIZES
      : s.category === '모자/액세서리' || s.category === '가방'
        ? FREE_SIZE
        : STANDARD_SIZES;

  const freeDimensions = FREE_DIMENSION_MAP[s.chartType];

  return {
    id: s.id,
    name: s.name,
    brand: s.brand,
    category: s.category,
    subCategory: s.subCategory,
    style: s.style,
    fabric: s.fabric,
    fabricDetail: s.fabricDetail,
    color: s.color,
    colorHex: COLOR_HEX_MAP[s.color] || '#171717',
    colors,
    colorImages,
    price: s.price,
    originalPrice: s.originalPrice,
    rating: s.rating,
    reviewCount: s.reviewCount,
    salesVolume: s.salesVolume,
    rank: idx + 1,
    badge: s.badge,
    image: primaryImage,
    tags: s.tags,
    description: s.description,
    specs: {
      thickness: s.thickness || '보통',
      stretch: s.stretch || '없음',
      transparency: '없음',
      touch: s.touch || '부드러움',
      fit: s.fit,
    },
    sizes: categorySizes,
    sizeChart: buildSizeChart(s.chartType),
    freeDimensions,
    reviews: [
      {
        user: '김*현 (24세)',
        specs: '177cm · 68kg',
        sizeBought: categorySizes.includes('265')
          ? '265'
          : categorySizes.includes('F')
            ? 'F'
            : 'L',
        comment: `${s.name} 실물 퀄리티가 정말 탄탄합니다. 핏이랑 원단감 모두 기대 이상이라 다른 컬러도 재구매 예정입니다.`,
        stars: 5,
      },
      {
        user: '박*준 (21세)',
        specs: '174cm · 63kg',
        sizeBought: categorySizes.includes('260')
          ? '260'
          : categorySizes.includes('F')
            ? 'F'
            : 'M',
        comment: '마감이 아주 깔끔하고 실측 표대로 정확하게 맞습니다. 데일리로 손이 가장 자주 가네요.',
        stars: 5,
      },
    ],
  };
});

export const CATEGORIES = ['전체', '상의', '하의', '아우터', '슈즈', '모자/액세서리', '가방'] as const;
export const STYLES = ['전체', '미니멀', '스트릿', '고프코어', '아메카지', '스마트 캐주얼', '애슬레저'] as const;
export const COLORS = ['전체', 'Black', 'White', 'Charcoal', 'Beige', 'Brown', 'Navy', 'Olive', 'Sterling Silver', 'Gold', 'Silver Grey'] as const;
export const PRICE_RANGES = [
  { label: '전체 가격', min: 0, max: 999999 },
  { label: '3만원 이하', min: 0, max: 30000 },
  { label: '3만 ~ 7만원', min: 30000, max: 70000 },
  { label: '7만 ~ 12만원', min: 70000, max: 120000 },
  { label: '12만 ~ 15만원', min: 120000, max: 150000 },
] as const;

export interface RouletteOption {
  id: string;
  name: string;
  discount: number;
  color: string;
  textColor: string;
  badge: string;
  probabilityWeight: number;
  message: string;
}

export const ROULETTE_SLICES: RouletteOption[] = [
  {
    id: 'jackpot-10000',
    name: '10,000원',
    discount: 10000,
    color: '#141414',
    textColor: '#FAF9F6',
    badge: 'JACKPOT',
    probabilityWeight: 8,
    message: '최상위 잭팟! 10,000원 즉시 할인권에 당첨되셨습니다.',
  },
  {
    id: 'coupon-5000',
    name: '5,000원',
    discount: 5000,
    color: '#8C7A5B',
    textColor: '#FAF9F6',
    badge: 'SPECIAL',
    probabilityWeight: 18,
    message: '축하합니다! 5,000원 특별 할인권이 즉시 적용됩니다.',
  },
  {
    id: 'coupon-1000',
    name: '1,000원',
    discount: 1000,
    color: '#F1F0EC',
    textColor: '#141414',
    badge: 'PLUS',
    probabilityWeight: 26,
    message: '1,000원 할인권이 발급되었습니다.',
  },
  {
    id: 'coupon-500',
    name: '500원',
    discount: 500,
    color: '#5C4D3C',
    textColor: '#FAF9F6',
    badge: 'BONUS',
    probabilityWeight: 22,
    message: '500원 할인 쿠폰이 적용되었습니다.',
  },
  {
    id: 'coupon-100',
    name: '100원',
    discount: 100,
    color: '#E5E3DD',
    textColor: '#141414',
    badge: 'LUCKY',
    probabilityWeight: 16,
    message: '100원 할인권 획득! 결제 금액에서 즉시 차감됩니다.',
  },
  {
    id: 'miss-boom',
    name: '꽝',
    discount: 0,
    color: '#FAF9F6',
    textColor: '#6E6D68',
    badge: 'NEXT TIME',
    probabilityWeight: 10,
    message: '아쉽지만 꽝! 무료 재도전 또는 바로 결제를 진행하실 수 있습니다.',
  },
];
