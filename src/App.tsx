import React, { useState, useMemo, useEffect } from 'react';
import {
  Sparkles,
  ShoppingBag,
  Search,
  RotateCcw,
  Heart,
  Ticket,
  Star,
  Bell,
  Clock,
  ChevronRight,
  ChevronLeft,
  X,
  CreditCard,
  SlidersHorizontal,
  Trophy,
  TrendingUp,
  User,
} from 'lucide-react';
import {
  CLOTHES_LIST,
  Product,
  ColorOption,
  CATEGORIES,
  STYLES,
  COLORS,
  PRICE_RANGES,
  RouletteOption,
  PROMO_SLIDES,
} from './data/clothesData';
import { RouletteModal } from './components/RouletteModal';
import { ProductDetailModal } from './components/ProductDetailModal';
import { StyleQuizModal } from './components/StyleQuizModal';
import { CartDrawer, CartItem } from './components/CartDrawer';
import { InfoNoticeModal } from './components/InfoNoticeModal';
import { CheckoutModal, CheckoutItem } from './components/CheckoutModal';
import { MyPageView } from './components/MyPageView';
import { DeliveryStepIndex, OrderRecord } from './types/order';
import { soundEffects } from './utils/soundEffects';

const ORDERS_STORAGE_KEY = 'urban_silhouette_orders_v1';

export default function App() {
  // Hero Carousel State
  const [currentSlideIndex, setCurrentSlideIndex] = useState<number>(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlideIndex((prev) => (prev + 1) % PROMO_SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  // Filter States
  const [selectedCategory, setSelectedCategory] = useState<string>('전체');
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>('전체');
  const [selectedStyle, setSelectedStyle] = useState<string>('전체');
  const [selectedColorFilter, setSelectedColorFilter] = useState<string>('전체');
  const [selectedPriceIndex, setSelectedPriceIndex] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'rank' | 'sales' | 'popular' | 'rating' | 'priceLow' | 'discount'>('rank');
  const [visibleCount, setVisibleCount] = useState<number>(24);

  // Dedicated BEST Ranking Section State
  const [bestRankingSort, setBestRankingSort] = useState<'sales' | 'rating'>('sales');
  const [bestRankingCategory, setBestRankingCategory] = useState<string>('전체');
  const [showAllBestRankings, setShowAllBestRankings] = useState<boolean>(false);

  // Per-card selected color map
  const [cardSelectedColors, setCardSelectedColors] = useState<Record<string, ColorOption>>({});

  // Modals & Drawers
  const [isRouletteOpen, setIsRouletteOpen] = useState(false);
  const [rouletteTarget, setRouletteTarget] = useState<{
    product: Product;
    color?: ColorOption;
    size?: string;
  } | null>(null);

  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedDetailProduct, setSelectedDetailProduct] = useState<Product | null>(null);

  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [quizFilterNotice, setQuizFilterNotice] = useState<string | null>(null);

  const [isNoticeOpen, setIsNoticeOpen] = useState(false);
  const [topBannerDismissed, setTopBannerDismissed] = useState(false);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>(['top-01', 'bot-01', 'out-01', 'shoe-01']);

  // Checkout Modal State
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutItems, setCheckoutItems] = useState<CheckoutItem[]>([]);
  const [isCartCheckout, setIsCartCheckout] = useState(false);

  // Active Roulette Coupon
  const [activeCoupon, setActiveCoupon] = useState<RouletteOption | null>(null);

  // Active View ('shop' | 'mypage') & Persisted Orders
  const [activeView, setActiveView] = useState<'shop' | 'mypage'>('shop');
  const [justPaidOrderNumber, setJustPaidOrderNumber] = useState<string | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>(() => {
    try {
      const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage parse error
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage write error
    }
  }, [orders]);

  const handleOrderComplete = (newOrder: OrderRecord, clearedFromCart: boolean) => {
    setOrders((prev) => [newOrder, ...prev]);
    if (clearedFromCart) {
      setCartItems([]);
    }
    setActiveCoupon(null);
    setIsCheckoutOpen(false);
    setJustPaidOrderNumber(newOrder.orderNumber);
    setActiveView('mypage');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAdvanceDeliveryStep = (orderNumber: string) => {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const stamp = `${now.getFullYear()}.${pad(now.getMonth() + 1)}.${pad(now.getDate())} ${pad(
      now.getHours()
    )}:${pad(now.getMinutes())}`;

    setOrders((prev) =>
      prev.map((order) => {
        if (order.orderNumber !== orderNumber || order.currentStep >= 3) return order;
        const nextStep = (order.currentStep + 1) as DeliveryStepIndex;
        const nextTimestamps = [...order.stepTimestamps];
        nextTimestamps[nextStep] = stamp;
        return {
          ...order,
          currentStep: nextStep,
          stepTimestamps: nextTimestamps,
        };
      })
    );
  };

  // Category Counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { 전체: CLOTHES_LIST.length };
    CATEGORIES.slice(1).forEach((cat) => {
      counts[cat] = CLOTHES_LIST.filter((p) => p.category === cat).length;
    });
    return counts;
  }, []);

  // Available SubCategories for Selected Category
  const availableSubCategories = useMemo(() => {
    const source =
      selectedCategory === '전체'
        ? CLOTHES_LIST
        : CLOTHES_LIST.filter((p) => p.category === selectedCategory);
    const unique = Array.from(new Set(source.map((p) => p.subCategory)));
    return ['전체', ...unique];
  }, [selectedCategory]);

  // Reset subCategory & visibleCount when category changes
  const handleSelectCategory = (cat: string) => {
    soundEffects.playClick();
    setSelectedCategory(cat);
    setSelectedSubCategory('전체');
    setVisibleCount(cat === '전체' ? 24 : 30);
  };

  // Filtered & Sorted Products
  const filteredProducts = useMemo(() => {
    return CLOTHES_LIST.filter((p) => {
      if (selectedCategory !== '전체' && p.category !== selectedCategory) return false;
      if (selectedSubCategory !== '전체' && p.subCategory !== selectedSubCategory) return false;
      if (selectedStyle !== '전체' && p.style !== selectedStyle) return false;
      if (selectedColorFilter !== '전체') {
        const matchesPrimary = p.color.toLowerCase().includes(selectedColorFilter.toLowerCase());
        const matchesSwatch = p.colors.some((c) =>
          c.name.toLowerCase().includes(selectedColorFilter.toLowerCase())
        );
        if (!matchesPrimary && !matchesSwatch) return false;
      }

      const priceFilter = PRICE_RANGES[selectedPriceIndex];
      if (p.price < priceFilter.min || p.price > priceFilter.max) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = p.name.toLowerCase().includes(q);
        const matchesBrand = p.brand.toLowerCase().includes(q);
        const matchesSub = p.subCategory.toLowerCase().includes(q);
        const matchesTags = p.tags.some((t) => t.toLowerCase().includes(q));
        const matchesFabric = p.fabric.toLowerCase().includes(q);
        if (!matchesName && !matchesBrand && !matchesSub && !matchesTags && !matchesFabric)
          return false;
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === 'rank') return a.rank - b.rank;
      if (sortBy === 'sales') return b.salesVolume - a.salesVolume;
      if (sortBy === 'popular') return b.reviewCount - a.reviewCount;
      if (sortBy === 'rating') return b.rating - a.rating || b.reviewCount - a.reviewCount;
      if (sortBy === 'priceLow') return a.price - b.price;
      if (sortBy === 'discount') {
        const discA = (a.originalPrice - a.price) / a.originalPrice;
        const discB = (b.originalPrice - b.price) / b.originalPrice;
        return discB - discA;
      }
      return 0;
    });
  }, [
    selectedCategory,
    selectedSubCategory,
    selectedStyle,
    selectedColorFilter,
    selectedPriceIndex,
    searchQuery,
    sortBy,
  ]);

  const displayedProducts = useMemo(() => {
    return filteredProducts.slice(0, visibleCount);
  }, [filteredProducts, visibleCount]);

  // Dedicated BEST Ranking Sorted List
  const bestRankedProducts = useMemo(() => {
    const base =
      bestRankingCategory === '전체'
        ? CLOTHES_LIST
        : CLOTHES_LIST.filter((p) => p.category === bestRankingCategory);
    const sorted = [...base].sort((a, b) => {
      if (bestRankingSort === 'sales') {
        return b.salesVolume - a.salesVolume || b.rating - a.rating;
      }
      return b.rating - a.rating || b.reviewCount - a.reviewCount || b.salesVolume - a.salesVolume;
    });
    return showAllBestRankings ? sorted.slice(0, 16) : sorted.slice(0, 8);
  }, [bestRankingCategory, bestRankingSort, showAllBestRankings]);

  const getDefaultSize = (product: Product): string => {
    if (product.sizes.includes('265')) return '265';
    if (product.sizes.includes('M')) return 'M';
    return product.sizes[0] || 'F';
  };

  // Helper to get active color for a product card
  const getProductColor = (product: Product): ColorOption => {
    return (
      cardSelectedColors[product.id] ||
      product.colors[0] || { name: product.color, hex: product.colorHex }
    );
  };

  const handleSelectCardColor = (productId: string, color: ColorOption) => {
    soundEffects.playClick();
    setCardSelectedColors((prev) => ({ ...prev, [productId]: color }));
  };

  // Wishlist Toggle
  const toggleWishlist = (productId: string) => {
    soundEffects.playClick();
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  // Add to Cart
  const handleAddToCart = (product: Product, color?: ColorOption, size?: string) => {
    soundEffects.playClick();
    const targetColor = color || getProductColor(product);
    const targetSize = size || getDefaultSize(product);

    setCartItems((prev) => {
      const existing = prev.find(
        (item) =>
          item.product.id === product.id &&
          item.color.name === targetColor.name &&
          item.size === targetSize
      );
      if (existing) {
        return prev.map((item) =>
          item.id === existing.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          id: `${product.id}-${targetColor.name}-${targetSize}-${Date.now()}`,
          product,
          color: targetColor,
          size: targetSize,
          quantity: 1,
        },
      ];
    });
    setIsDetailOpen(false);
    setIsCartOpen(true);
  };

  const handleUpdateCartQuantity = (id: string, delta: number) => {
    soundEffects.playClick();
    setCartItems((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (id: string) => {
    soundEffects.playClick();
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  // Direct Buy Now -> CheckoutModal
  const handleBuyNow = (product: Product, color?: ColorOption, size?: string) => {
    soundEffects.playClick();
    const targetColor = color || getProductColor(product);
    const targetSize = size || getDefaultSize(product);

    setCheckoutItems([
      {
        id: `direct-${product.id}-${targetColor.name}-${targetSize}`,
        product,
        color: targetColor,
        size: targetSize,
        quantity: 1,
      },
    ]);
    setIsCartCheckout(false);
    setIsDetailOpen(false);
    setIsCheckoutOpen(true);
  };

  // Cart -> CheckoutModal
  const handleProceedCartToCheckout = () => {
    if (cartItems.length === 0) return;
    soundEffects.playClick();
    setCheckoutItems(
      cartItems.map((item) => ({
        id: item.id,
        product: item.product,
        color: item.color,
        size: item.size,
        quantity: item.quantity,
      }))
    );
    setIsCartCheckout(true);
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  // Open Roulette
  const handleOpenRoulette = (product?: Product, color?: ColorOption, size?: string) => {
    soundEffects.playClick();
    const targetProd = product || CLOTHES_LIST[0];
    setRouletteTarget({
      product: targetProd,
      color: color || getProductColor(targetProd),
      size: size || getDefaultSize(targetProd),
    });
    setIsDetailOpen(false);
    setIsCheckoutOpen(false);
    setIsCartOpen(false);
    setIsRouletteOpen(true);
  };

  // Roulette Complete -> Apply Coupon & Go directly to CheckoutModal
  const handleApplyDiscountAndBuy = (
    product: Product,
    discountOption: RouletteOption,
    color?: ColorOption,
    size?: string
  ) => {
    setActiveCoupon(discountOption);
    setIsRouletteOpen(false);

    if (isCartCheckout && cartItems.length > 0) {
      setCheckoutItems(
        cartItems.map((item) => ({
          id: item.id,
          product: item.product,
          color: item.color,
          size: item.size,
          quantity: item.quantity,
        }))
      );
      setIsCheckoutOpen(true);
    } else {
      handleBuyNow(product, color, size);
    }
  };

  // Reset All Filters
  const handleResetFilters = () => {
    soundEffects.playClick();
    setSelectedCategory('전체');
    setSelectedSubCategory('전체');
    setSelectedStyle('전체');
    setSelectedColorFilter('전체');
    setSelectedPriceIndex(0);
    setSearchQuery('');
    setQuizFilterNotice(null);
    setVisibleCount(24);
  };

  const handleApplyQuizRecommendation = (recommended: Product[], moodTitle: string) => {
    setQuizFilterNotice(moodTitle);
    setSelectedCategory('전체');
    setSelectedSubCategory('전체');
    if (recommended.length > 0) {
      setSelectedStyle(recommended[0].style);
    }
    const catalogEl = document.getElementById('catalog');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const totalCartCount = cartItems.reduce((acc, curr) => acc + curr.quantity, 0);
  const currentSlide = PROMO_SLIDES[currentSlideIndex];

  return (
    <div className="min-h-screen bg-white text-neutral-900 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* SLIM ANNOUNCEMENT BAR */}
      {!topBannerDismissed && (
        <div className="bg-neutral-900 text-white text-xs py-2 px-4 flex items-center justify-between">
          <div className="max-w-7xl mx-auto flex items-center gap-2.5 truncate">
            <span className="font-semibold text-blue-400 flex items-center gap-1 shrink-0">
              <Clock className="w-3.5 h-3.5" />
              26SS SEASON ARCHIVE
            </span>
            <span className="text-neutral-600 hidden sm:inline">|</span>
            <span className="truncate hidden sm:inline text-neutral-200">
              전 상품 무료배송 & 결제 시 프로모션 코드 <strong className="font-mono">URBAN10</strong> · 최대 10,000원 럭키 룰렛 할인
            </span>
            <button
              onClick={() => {
                soundEffects.playClick();
                setIsNoticeOpen(true);
              }}
              className="text-white underline underline-offset-2 font-semibold text-[11px] ml-1 shrink-0 flex items-center gap-0.5 hover:text-blue-300"
            >
              <span>혜택 보기</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>
          <button
            onClick={() => setTopBannerDismissed(true)}
            className="text-neutral-400 hover:text-white p-1 shrink-0 ml-2"
            aria-label="배너 닫기"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* TOP NAVIGATION BAR (3-Zone Contract) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              setActiveView('shop');
              handleResetFilters();
            }}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 group"
          >
            <span className="font-display font-black text-lg sm:text-xl tracking-tight text-neutral-900 group-hover:text-blue-600 transition-colors">
              URBAN SILHOUETTE
            </span>
          </a>

          {/* Zone 2: Clean Nav Links */}
          <nav className="hidden md:flex items-center gap-7 text-xs font-semibold text-neutral-600">
            <a
              href="#best-ranking"
              onClick={() => setActiveView('shop')}
              className="hover:text-neutral-900 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1"
            >
              <Trophy className="w-3.5 h-3.5 text-amber-500" />
              <span>BEST 랭킹</span>
            </a>
            <button
              onClick={() => {
                soundEffects.playClick();
                setIsQuizOpen(true);
              }}
              className="hover:text-neutral-900 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              <span>퍼스널 스타일 진단</span>
            </button>
            <a
              href="#catalog"
              onClick={() => setActiveView('shop')}
              className="hover:text-neutral-900 transition-colors whitespace-nowrap shrink-0"
            >
              카테고리 컬렉션
            </a>
            <button
              onClick={() => {
                soundEffects.playClick();
                setIsNoticeOpen(true);
              }}
              className="hover:text-neutral-900 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1"
            >
              <Bell className="w-3.5 h-3.5 text-neutral-700" />
              <span>혜택 & 알림</span>
            </button>
            <button
              onClick={() => {
                soundEffects.playClick();
                setActiveView('mypage');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`transition-colors whitespace-nowrap shrink-0 flex items-center gap-1 ${
                activeView === 'mypage'
                  ? 'text-blue-600 font-bold underline underline-offset-4'
                  : 'hover:text-neutral-900'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>마이페이지{orders.length > 0 ? ` (${orders.length})` : ''}</span>
            </button>
          </nav>

          {/* Zone 3: Actions */}
          <div className="flex items-center gap-2 shrink-0">
            {activeCoupon && activeCoupon.discount > 0 && (
              <span className="hidden lg:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 text-[11px] font-bold tabular-nums">
                <Ticket className="w-3 h-3" />
                -{activeCoupon.discount.toLocaleString()}원 쿠폰 보유
              </span>
            )}

            <button
              onClick={() => handleOpenRoulette()}
              className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 shadow-sm"
            >
              <Ticket className="w-3.5 h-3.5" />
              <span>럭키 룰렛</span>
            </button>

            <button
              onClick={() => {
                soundEffects.playClick();
                setActiveView(activeView === 'mypage' ? 'shop' : 'mypage');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`md:hidden p-2 rounded-lg border transition-colors ${
                activeView === 'mypage'
                  ? 'border-blue-600 bg-blue-50 text-blue-700'
                  : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
              }`}
              aria-label="마이페이지"
            >
              <User className="w-4 h-4" />
            </button>

            <button
              onClick={() => {
                soundEffects.playClick();
                setIsNoticeOpen(true);
              }}
              className="md:hidden p-2 rounded-lg border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50"
              aria-label="혜택 알림"
            >
              <Bell className="w-4 h-4" />
            </button>

            <button
              onClick={() => {
                soundEffects.playClick();
                setIsCartOpen(true);
              }}
              className="relative p-2 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-800 transition-colors flex items-center gap-1.5"
              aria-label="장바구니"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline text-xs font-semibold">장바구니</span>
              {totalCartCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-neutral-900 text-white font-bold text-[10px] leading-none tabular-nums">
                  {totalCartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {activeView === 'mypage' ? (
        <MyPageView
          orders={orders}
          justPaidOrderNumber={justPaidOrderNumber}
          onDismissJustPaid={() => setJustPaidOrderNumber(null)}
          onBackToShop={() => {
            setActiveView('shop');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onAdvanceDeliveryStep={handleAdvanceDeliveryStep}
          onOpenProductDetail={(product) => {
            setSelectedDetailProduct(product);
            setIsDetailOpen(true);
          }}
        />
      ) : (
        <>

      {/* HERO EDITORIAL ANNOUNCEMENT CAROUSEL (MINIMAL WHITE SPLIT LAYOUT) */}
      <section className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div className="relative rounded-2xl overflow-hidden border border-neutral-200 bg-neutral-50 grid grid-cols-1 lg:grid-cols-12 min-h-[380px] lg:min-h-[430px]">
            {/* Left Copy Panel */}
            <div className="lg:col-span-7 p-7 sm:p-10 lg:p-14 flex flex-col justify-between bg-white">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded-md bg-neutral-900 text-white font-mono font-bold text-[10px] tracking-wider uppercase">
                    {currentSlide.badge}
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 border border-blue-200 font-mono text-[10px] font-bold">
                    {currentSlide.discountRate}
                  </span>
                </div>

                <div>
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black font-display tracking-tight text-neutral-900 leading-[1.12]">
                    {currentSlide.title}
                    <br />
                    <span className="text-blue-600">{currentSlide.highlight}</span>
                  </h1>
                  <p className="text-xs sm:text-sm text-neutral-600 mt-3 leading-relaxed max-w-lg">
                    {currentSlide.subtitle}
                  </p>
                </div>
              </div>

              <div className="pt-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={currentSlideIndex === 1 || currentSlideIndex === 2 ? '#best-ranking' : '#catalog'}
                    className="px-5 py-3 rounded-xl font-bold text-xs sm:text-sm bg-neutral-900 text-white hover:bg-neutral-800 transition-colors flex items-center gap-1.5 shadow-sm whitespace-nowrap"
                  >
                    <span>{currentSlide.primaryCta}</span>
                    <ChevronRight className="w-4 h-4" />
                  </a>

                  <button
                    onClick={() => {
                      soundEffects.playClick();
                      if (currentSlideIndex === 2) {
                        handleOpenRoulette();
                      } else {
                        setIsQuizOpen(true);
                      }
                    }}
                    className="px-5 py-3 rounded-xl font-bold text-xs sm:text-sm bg-white border border-neutral-300 text-neutral-900 hover:border-neutral-900 transition-colors flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Sparkles className="w-4 h-4 text-blue-600" />
                    <span>{currentSlide.secondaryCta}</span>
                  </button>
                </div>

                {/* Carousel Controls */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      setCurrentSlideIndex(
                        (prev) => (prev - 1 + PROMO_SLIDES.length) % PROMO_SLIDES.length
                      )
                    }
                    className="p-2 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-100 text-neutral-700 transition-colors"
                    aria-label="이전 슬라이드"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <div className="flex items-center gap-1.5 px-1">
                    {PROMO_SLIDES.map((s, idx) => (
                      <button
                        key={s.id}
                        onClick={() => setCurrentSlideIndex(idx)}
                        className={`h-1.5 rounded-full transition-all ${
                          idx === currentSlideIndex ? 'w-6 bg-neutral-900' : 'w-1.5 bg-neutral-300'
                        }`}
                        aria-label={`슬라이드 ${idx + 1}`}
                      />
                    ))}
                  </div>
                  <button
                    onClick={() =>
                      setCurrentSlideIndex((prev) => (prev + 1) % PROMO_SLIDES.length)
                    }
                    className="p-2 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-100 text-neutral-700 transition-colors"
                    aria-label="다음 슬라이드"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Right Editorial Visual */}
            <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-full bg-neutral-100 border-t lg:border-t-0 lg:border-l border-neutral-200 overflow-hidden">
              <img
                src={currentSlide.image}
                alt={currentSlide.title}
                className="w-full h-full object-cover transition-transform duration-700"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>
      </section>

      {/* DEDICATED BEST SELLERS RANKING SECTION */}
      <section id="best-ranking" className="bg-neutral-50/70 border-b border-neutral-200 py-8 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-neutral-200">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-blue-600 uppercase tracking-widest">
                <Trophy className="w-3.5 h-3.5 text-amber-500" />
                REAL-TIME BEST SELLERS LEADERBOARD
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 mt-1">
                BEST 랭킹
              </h2>
              <p className="text-xs text-neutral-500 mt-1">
                실시간 누적 판매량과 고객 만족도(평점) 기준으로 매일 업데이트되는 베스트셀러 순위
              </p>
            </div>

            {/* Dynamic Sort Toggle: Sales Volume vs High Rating */}
            <div className="flex items-center gap-2 self-start md:self-auto bg-white p-1 rounded-xl border border-neutral-200 shadow-xs">
              <button
                type="button"
                onClick={() => {
                  soundEffects.playClick();
                  setBestRankingSort('sales');
                }}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                  bestRankingSort === 'sales'
                    ? 'bg-neutral-900 text-white shadow-xs'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span>판매량순</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEffects.playClick();
                  setBestRankingSort('rating');
                }}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                  bestRankingSort === 'rating'
                    ? 'bg-neutral-900 text-white shadow-xs'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                <Star className="w-3.5 h-3.5" />
                <span>높은 별점순</span>
              </button>
            </div>
          </div>

          {/* BEST Ranking Category Tabs */}
          <div className="mt-4 flex items-center gap-1.5 overflow-x-auto pb-2 no-scrollbar">
            {CATEGORIES.map((cat) => {
              const isActive = bestRankingCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    soundEffects.playClick();
                    setBestRankingCategory(cat);
                  }}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all border ${
                    isActive
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                      : 'bg-white text-neutral-600 border-neutral-200 hover:border-neutral-400'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Ranked Cards Grid */}
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {bestRankedProducts.map((product, idx) => {
              const rankNum = idx + 1;
              const activeColor = getProductColor(product);
              const activeImageUrl = product.colorImages?.[activeColor.name] || product.image;
              const discountPct = Math.round(
                ((product.originalPrice - product.price) / product.originalPrice) * 100
              );

              const rankBadge =
                rankNum === 1
                  ? { label: '🥇 1st', cls: 'bg-amber-100 text-amber-900 border-amber-300' }
                  : rankNum === 2
                    ? { label: '🥈 2nd', cls: 'bg-neutral-200 text-neutral-900 border-neutral-300' }
                    : rankNum === 3
                      ? { label: '🥉 3rd', cls: 'bg-orange-100 text-orange-900 border-orange-300' }
                      : { label: `${rankNum}th`, cls: 'bg-neutral-900 text-white border-neutral-900' };

              return (
                <article
                  key={`best-${product.id}`}
                  className="group bg-white border border-neutral-200 hover:border-neutral-400 rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:shadow-md"
                >
                  <div
                    onClick={() => {
                      soundEffects.playClick();
                      setSelectedDetailProduct(product);
                      setIsDetailOpen(true);
                    }}
                    className="relative aspect-[4/5] bg-white border-b border-neutral-100 overflow-hidden cursor-pointer flex items-center justify-center p-3"
                  >
                    <img
                      src={activeImageUrl}
                      alt={`${product.name} - ${activeColor.name}`}
                      loading="lazy"
                      className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />

                    {/* Prominent Visual Rank Badge */}
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span
                        className={`px-2.5 py-1 rounded-lg border font-display font-extrabold text-xs shadow-sm ${rankBadge.cls}`}
                      >
                        {rankBadge.label}
                      </span>
                    </div>

                    {/* Live Sort Metric Pill */}
                    <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[10px] font-semibold">
                      <span className="px-2 py-0.5 rounded bg-white/95 border border-neutral-200 text-neutral-700 tabular-nums shadow-xs">
                        {bestRankingSort === 'sales'
                          ? `판매 ${product.salesVolume.toLocaleString()}개`
                          : `★ ${product.rating.toFixed(1)} (${product.reviewCount.toLocaleString()})`}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-neutral-900/90 text-white truncate max-w-[95px]">
                        {activeColor.name}
                      </span>
                    </div>
                  </div>

                  <div className="p-3.5 flex-1 flex flex-col justify-between space-y-2.5">
                    <div>
                      <div className="flex items-center justify-between text-[10px] text-neutral-500">
                        <span className="font-bold uppercase tracking-wider text-neutral-700">
                          {product.brand}
                        </span>
                        <span>{product.subCategory}</span>
                      </div>
                      <h3
                        onClick={() => {
                          soundEffects.playClick();
                          setSelectedDetailProduct(product);
                          setIsDetailOpen(true);
                        }}
                        className="text-xs sm:text-sm font-semibold text-neutral-900 mt-1 line-clamp-1 cursor-pointer hover:text-blue-600"
                      >
                        {product.name}
                      </h3>

                      {/* Color Swatches */}
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {product.colors.map((c) => {
                            const isSel = activeColor.name === c.name;
                            return (
                              <button
                                key={c.name}
                                type="button"
                                onClick={() => handleSelectCardColor(product.id, c)}
                                title={c.name}
                                aria-label={`${product.name} ${c.name} 컬러 선택`}
                                className={`w-3.5 h-3.5 rounded-full border transition-all ${
                                  isSel
                                    ? 'ring-2 ring-neutral-900 ring-offset-1 border-neutral-400 scale-110'
                                    : 'border-neutral-300 hover:scale-110'
                                }`}
                                style={{ backgroundColor: c.hex }}
                              />
                            );
                          })}
                        </div>
                        <span className="text-[11px] font-bold text-neutral-900 tabular-nums">
                          {discountPct > 0 && (
                            <span className="text-blue-600 mr-1">{discountPct}%</span>
                          )}
                          ₩{product.price.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          soundEffects.playClick();
                          setSelectedDetailProduct(product);
                          setIsDetailOpen(true);
                        }}
                        className="flex-1 py-2 px-2.5 rounded-lg border border-neutral-200 bg-neutral-50 hover:border-neutral-900 text-neutral-800 text-[11px] font-bold transition-colors"
                      >
                        상세 · 실측표
                      </button>
                      <button
                        type="button"
                        onClick={() => handleBuyNow(product, activeColor, getDefaultSize(product))}
                        className="flex-1 py-2 px-2.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white text-[11px] font-bold transition-colors"
                      >
                        바로 구매
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="mt-6 flex justify-center">
            <button
              type="button"
              onClick={() => {
                soundEffects.playClick();
                setShowAllBestRankings((prev) => !prev);
              }}
              className="px-6 py-2.5 rounded-xl border border-neutral-300 bg-white hover:border-neutral-900 text-neutral-900 text-xs font-bold transition-colors shadow-xs"
            >
              {showAllBestRankings ? 'BEST TOP 8만 보기' : 'BEST 랭킹 TOP 16 전체 보기'}
            </button>
          </div>
        </div>
      </section>

      {/* CATALOG & FILTER SECTION */}
      <main id="catalog" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {/* Section Heading + Search */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-neutral-200">
          <div>
            <span className="text-[11px] font-mono font-bold text-blue-600 uppercase tracking-widest">
              CURATED COLLECTION · {CLOTHES_LIST.length} UNIQUE ITEMS
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 mt-1">
              카테고리별 모던 맨즈웨어 셀렉션
            </h2>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="상품명, 브랜드, 핏, 원단 검색..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-neutral-200 bg-neutral-50 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:bg-white focus:border-neutral-900 transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-900"
                aria-label="검색어 지우기"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Quiz Active Notice */}
        {quizFilterNotice && (
          <div className="mt-4 p-3.5 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
              <span className="font-bold text-blue-950">퍼스널 스타일 진단 결과 적용 중:</span>
              <span className="text-blue-700 font-medium">{quizFilterNotice}</span>
            </div>
            <button
              onClick={handleResetFilters}
              className="text-blue-700 font-bold hover:underline shrink-0"
            >
              필터 초기화
            </button>
          </div>
        )}

        {/* Category Tabs */}
        <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => handleSelectCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-all border ${
                  isActive
                    ? 'bg-neutral-900 text-white border-neutral-900 shadow-sm'
                    : 'bg-white text-neutral-600 border-neutral-200 hover:border-neutral-400 hover:text-neutral-900'
                }`}
              >
                <span>{cat}</span>
                <span
                  className={`ml-1.5 text-[11px] font-mono tabular-nums ${
                    isActive ? 'text-neutral-300' : 'text-neutral-400'
                  }`}
                >
                  {categoryCounts[cat]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Sub-Category Chips (Fit / Silhouette / Item Type) */}
        {availableSubCategories.length > 2 && (
          <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-2">
            <span className="text-[11px] font-semibold text-neutral-400 mr-1 whitespace-nowrap shrink-0">
              세부 품목:
            </span>
            {availableSubCategories.map((sub) => {
              const isActive = selectedSubCategory === sub;
              return (
                <button
                  key={sub}
                  onClick={() => {
                    soundEffects.playClick();
                    setSelectedSubCategory(sub);
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors border ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 border-blue-300 font-semibold'
                      : 'bg-neutral-50 text-neutral-600 border-neutral-200 hover:border-neutral-400'
                  }`}
                >
                  {sub}
                </button>
              );
            })}
          </div>
        )}

        {/* Secondary Attribute Filters & Sort Bar */}
        <div className="mt-3 p-3.5 rounded-xl bg-neutral-50 border border-neutral-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 text-neutral-500 font-semibold mr-1">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              상세 필터
            </span>

            {/* Style Select */}
            <select
              value={selectedStyle}
              onChange={(e) => {
                soundEffects.playClick();
                setSelectedStyle(e.target.value);
              }}
              className="px-3 py-1.5 rounded-lg border border-neutral-200 bg-white text-neutral-800 font-medium focus:outline-none focus:border-neutral-900"
            >
              {STYLES.map((s) => (
                <option key={s} value={s}>
                  {s === '전체' ? '스타일: 전체' : s}
                </option>
              ))}
            </select>

            {/* Color Filter */}
            <select
              value={selectedColorFilter}
              onChange={(e) => {
                soundEffects.playClick();
                setSelectedColorFilter(e.target.value);
              }}
              className="px-3 py-1.5 rounded-lg border border-neutral-200 bg-white text-neutral-800 font-medium focus:outline-none focus:border-neutral-900"
            >
              {COLORS.map((c) => (
                <option key={c} value={c}>
                  {c === '전체' ? '컬러: 전체' : c}
                </option>
              ))}
            </select>

            {/* Price Select */}
            <select
              value={selectedPriceIndex}
              onChange={(e) => {
                soundEffects.playClick();
                setSelectedPriceIndex(Number(e.target.value));
              }}
              className="px-3 py-1.5 rounded-lg border border-neutral-200 bg-white text-neutral-800 font-medium focus:outline-none focus:border-neutral-900"
            >
              {PRICE_RANGES.map((pr, idx) => (
                <option key={pr.label} value={idx}>
                  {pr.label}
                </option>
              ))}
            </select>

            {(selectedCategory !== '전체' ||
              selectedSubCategory !== '전체' ||
              selectedStyle !== '전체' ||
              selectedColorFilter !== '전체' ||
              selectedPriceIndex !== 0 ||
              searchQuery) && (
              <button
                onClick={handleResetFilters}
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-neutral-500 hover:text-neutral-900 flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>초기화</span>
              </button>
            )}
          </div>

          <div className="flex items-center justify-between lg:justify-end gap-3 text-xs">
            <span className="text-neutral-500 tabular-nums">
              검색 결과 <strong className="text-neutral-900">{filteredProducts.length}</strong>개
            </span>
            <select
              value={sortBy}
              onChange={(e) => {
                soundEffects.playClick();
                setSortBy(
                  e.target.value as 'rank' | 'sales' | 'popular' | 'rating' | 'priceLow' | 'discount'
                );
              }}
              className="px-3 py-1.5 rounded-lg border border-neutral-200 bg-white text-neutral-900 font-semibold focus:outline-none focus:border-neutral-900"
            >
              <option value="rank">추천 랭킹순</option>
              <option value="sales">판매량 높은순</option>
              <option value="popular">리뷰 많은순</option>
              <option value="rating">별점 높은순</option>
              <option value="priceLow">낮은 가격순</option>
              <option value="discount">할인율 높은순</option>
            </select>
          </div>
        </div>

        {/* PRODUCT GRID */}
        {displayedProducts.length === 0 ? (
          <div className="py-24 text-center space-y-3 border border-dashed border-neutral-200 rounded-2xl mt-6 bg-neutral-50">
            <p className="text-base font-bold text-neutral-900">조건에 일치하는 상품이 없습니다.</p>
            <p className="text-xs text-neutral-500">다른 카테고리나 필터 조건을 선택해 보세요.</p>
            <button
              onClick={handleResetFilters}
              className="mt-2 px-5 py-2.5 rounded-xl bg-neutral-900 text-white text-xs font-bold hover:bg-neutral-800 transition-colors"
            >
              전체 상품 다시 보기
            </button>
          </div>
        ) : (
          <>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {displayedProducts.map((product) => {
                const isWishlisted = wishlist.includes(product.id);
                const activeColor = getProductColor(product);
                const activeImageUrl = product.colorImages?.[activeColor.name] || product.image;
                const discountPct = Math.round(
                  ((product.originalPrice - product.price) / product.originalPrice) * 100
                );

                return (
                  <article
                    key={product.id}
                    className="group bg-white border border-neutral-200 hover:border-neutral-400 rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:shadow-lg"
                  >
                    {/* Product Image Frame (Color-Linked Full Flat-Lay) */}
                    <div
                      onClick={() => {
                        soundEffects.playClick();
                        setSelectedDetailProduct(product);
                        setIsDetailOpen(true);
                      }}
                      className="relative aspect-[4/5] bg-white border-b border-neutral-100 overflow-hidden cursor-pointer flex items-center justify-center p-3"
                    >
                      <img
                        src={activeImageUrl}
                        alt={`${product.name} - ${activeColor.name}`}
                        loading="lazy"
                        className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-500"
                        referrerPolicy="no-referrer"
                      />

                      {/* Single Clean Top Badge */}
                      <div className="absolute top-3 left-3">
                        <span className="px-2.5 py-1 rounded-md bg-white/95 text-neutral-900 border border-neutral-200 font-display font-bold text-[11px] shadow-sm">
                          {product.badge ? product.badge : `NO.${product.rank}`}
                        </span>
                      </div>

                      {/* Wishlist Button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleWishlist(product.id);
                        }}
                        className={`absolute top-3 right-3 p-2 rounded-full border shadow-sm transition-all active:scale-90 ${
                          isWishlisted
                            ? 'bg-rose-500 border-rose-500 text-white'
                            : 'bg-white/95 border-neutral-200 text-neutral-600 hover:text-neutral-900'
                        }`}
                        aria-label="찜하기"
                      >
                        <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-white' : ''}`} />
                      </button>
                    </div>

                    {/* Card Details */}
                    <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        {/* Brand & SubCategory */}
                        <div className="flex items-center justify-between gap-2 text-[11px] text-neutral-500">
                          <span className="font-bold uppercase tracking-wider text-neutral-700 truncate">
                            {product.brand}
                          </span>
                          <span className="truncate shrink-0">{product.subCategory}</span>
                        </div>

                        {/* Title */}
                        <h3
                          onClick={() => {
                            soundEffects.playClick();
                            setSelectedDetailProduct(product);
                            setIsDetailOpen(true);
                          }}
                          className="text-sm font-semibold text-neutral-900 mt-1 line-clamp-1 cursor-pointer hover:text-blue-600 transition-colors"
                        >
                          {product.name}
                        </h3>

                        {/* 5-Star Visual Rating + Review Count */}
                        <div className="flex items-center gap-1.5 mt-1.5 text-xs">
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((starIdx) => (
                              <Star
                                key={starIdx}
                                className={`w-3 h-3 ${
                                  starIdx <= Math.round(product.rating)
                                    ? 'fill-amber-400 text-amber-400'
                                    : 'fill-neutral-200 text-neutral-200'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="font-bold text-neutral-900 tabular-nums">
                            {product.rating.toFixed(1)}
                          </span>
                          <span className="text-neutral-400 tabular-nums">
                            ({product.reviewCount.toLocaleString()})
                          </span>
                        </div>

                        {/* Interactive Color Selector Swatches */}
                        <div className="mt-3 pt-2.5 border-t border-neutral-100 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {product.colors.map((c) => {
                              const isSelected = activeColor.name === c.name;
                              return (
                                <button
                                  key={c.name}
                                  type="button"
                                  onClick={() => handleSelectCardColor(product.id, c)}
                                  title={c.name}
                                  aria-label={`${product.name} ${c.name} 컬러 선택`}
                                  className={`w-4 h-4 rounded-full border transition-all ${
                                    isSelected
                                      ? 'ring-2 ring-neutral-900 ring-offset-1 border-neutral-400 scale-105'
                                      : 'border-neutral-300 hover:scale-110'
                                  }`}
                                  style={{ backgroundColor: c.hex }}
                                />
                              );
                            })}
                          </div>
                          <span className="text-[11px] text-neutral-500 font-medium truncate">
                            {activeColor.name}
                          </span>
                        </div>
                      </div>

                      {/* Price & Purchase Action Row */}
                      <div className="space-y-2.5 pt-1">
                        <div className="flex items-baseline gap-2 tabular-nums">
                          {discountPct > 0 && (
                            <span className="text-sm font-extrabold text-blue-600">
                              {discountPct}%
                            </span>
                          )}
                          <span className="text-base font-extrabold text-neutral-900">
                            ₩{product.price.toLocaleString()}
                          </span>
                          <span className="text-xs text-neutral-400 line-through">
                            ₩{product.originalPrice.toLocaleString()}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleBuyNow(product, activeColor, getDefaultSize(product))}
                            className="flex-1 py-2.5 px-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                          >
                            <CreditCard className="w-3.5 h-3.5" />
                            <span>바로 구매</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleOpenRoulette(product, activeColor, getDefaultSize(product))
                            }
                            title="럭키 룰렛 할인권 뽑기"
                            className="py-2.5 px-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 text-xs font-bold flex items-center justify-center gap-1 transition-colors whitespace-nowrap"
                          >
                            <Ticket className="w-3.5 h-3.5" />
                            <span>룰렛</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleAddToCart(product, activeColor, getDefaultSize(product))
                            }
                            title="장바구니 담기"
                            aria-label="장바구니 담기"
                            className="p-2.5 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-700 transition-colors shrink-0"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Load More Button */}
            {visibleCount < filteredProducts.length && (
              <div className="mt-10 flex justify-center">
                <button
                  onClick={() => {
                    soundEffects.playClick();
                    setVisibleCount((prev) => prev + 24);
                  }}
                  className="px-8 py-3.5 rounded-xl border border-neutral-300 bg-white hover:border-neutral-900 text-neutral-900 font-bold text-xs sm:text-sm transition-colors shadow-sm"
                >
                  더 많은 아이템 보기 ({displayedProducts.length} / {filteredProducts.length})
                </button>
              </div>
            )}
          </>
        )}
      </main>
        </>
      )}

      {/* MINIMAL WHITE FOOTER */}
      <footer className="border-t border-neutral-200 bg-neutral-50 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <span className="font-display font-black text-base tracking-tight text-neutral-900">
              URBAN SILHOUETTE
            </span>
            <p className="text-xs text-neutral-500 mt-1">
              모던 남성 패션을 위한 큐레이션 셀렉트샵 · {CLOTHES_LIST.length}개 고유 스튜디오 아이템 · 전상품 무료배송
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs text-neutral-500">
            <button
              onClick={() => {
                setActiveView('mypage');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-neutral-900 transition-colors"
            >
              마이페이지 (주문/배송조회)
            </button>
            <button
              onClick={() => setIsQuizOpen(true)}
              className="hover:text-neutral-900 transition-colors"
            >
              퍼스널 스타일 진단
            </button>
            <button
              onClick={() => handleOpenRoulette()}
              className="hover:text-neutral-900 transition-colors"
            >
              럭키 룰렛 이벤트
            </button>
            <button
              onClick={() => setIsNoticeOpen(true)}
              className="hover:text-neutral-900 transition-colors"
            >
              배송 및 혜택 안내
            </button>
            <span className="text-neutral-400">© 2026 URBAN SILHOUETTE</span>
          </div>
        </div>
      </footer>

      {/* MODALS & DRAWERS */}
      <RouletteModal
        isOpen={isRouletteOpen}
        onClose={() => setIsRouletteOpen(false)}
        product={rouletteTarget?.product || null}
        selectedColor={rouletteTarget?.color}
        selectedSize={rouletteTarget?.size}
        onApplyDiscountAndBuy={handleApplyDiscountAndBuy}
      />

      <ProductDetailModal
        product={selectedDetailProduct}
        isOpen={isDetailOpen}
        initialColor={selectedDetailProduct ? getProductColor(selectedDetailProduct) : undefined}
        onClose={() => setIsDetailOpen(false)}
        onBuyNow={handleBuyNow}
        onOpenRoulette={(prod, color, size) => handleOpenRoulette(prod, color, size)}
        onAddToCart={(prod, color, size) => handleAddToCart(prod, color, size)}
        onToggleWishlist={toggleWishlist}
        isWishlisted={selectedDetailProduct ? wishlist.includes(selectedDetailProduct.id) : false}
      />

      <StyleQuizModal
        isOpen={isQuizOpen}
        onClose={() => setIsQuizOpen(false)}
        onApplyRecommendations={handleApplyQuizRecommendation}
        allProducts={CLOTHES_LIST}
      />

      <InfoNoticeModal
        isOpen={isNoticeOpen}
        onClose={() => setIsNoticeOpen(false)}
        onOpenRoulette={() => handleOpenRoulette()}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        activeCoupon={activeCoupon}
        onProceedToCheckout={handleProceedCartToCheckout}
        onOpenRouletteFromCart={(prod, color, size) => {
          setIsCartCheckout(true);
          handleOpenRoulette(prod, color, size);
        }}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        items={checkoutItems}
        activeCoupon={activeCoupon}
        isCartCheckout={isCartCheckout}
        onOpenRouletteForCheckout={(prod, color, size) => {
          handleOpenRoulette(prod, color, size);
        }}
        onOrderComplete={handleOrderComplete}
      />
    </div>
  );
}
