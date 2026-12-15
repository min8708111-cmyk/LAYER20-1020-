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
  EDITORIAL_SHOWCASE,
} from './data/clothesData';
import { RouletteModal } from './components/RouletteModal';
import { ProductDetailModal } from './components/ProductDetailModal';
import { QuickOptionSelectModal } from './components/QuickOptionSelectModal';
import { StyleQuizModal } from './components/StyleQuizModal';
import { CartDrawer, CartItem } from './components/CartDrawer';
import { InfoNoticeModal } from './components/InfoNoticeModal';
import { CheckoutModal, CheckoutItem } from './components/CheckoutModal';
import { MyPageView, MyPageTab } from './components/MyPageView';
import { DeliveryStepIndex, OrderRecord } from './types/order';
import { soundEffects } from './utils/soundEffects';
import { getProductLikeCount } from './utils/productLikes';

const ORDERS_STORAGE_KEY = 'urban_silhouette_orders_v1';
const WISHLIST_STORAGE_KEY = 'urban_silhouette_wishlist_v1';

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

  const [quickOptionTarget, setQuickOptionTarget] = useState<{
    product: Product;
    color: ColorOption;
    mode: 'cart' | 'buy';
  } | null>(null);

  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [quizFilterNotice, setQuizFilterNotice] = useState<string | null>(null);

  const [isNoticeOpen, setIsNoticeOpen] = useState(false);
  const [topBannerDismissed, setTopBannerDismissed] = useState(false);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage parse error
    }
    return ['top-01', 'bot-01', 'out-01', 'shoe-01'];
  });

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore storage write error
    }
  }, [wishlist]);

  // Checkout Modal State
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutItems, setCheckoutItems] = useState<CheckoutItem[]>([]);
  const [isCartCheckout, setIsCartCheckout] = useState(false);

  // Active Roulette Coupon
  const [activeCoupon, setActiveCoupon] = useState<RouletteOption | null>(null);

  // Active View ('shop' | 'mypage') & Persisted Orders
  const [activeView, setActiveView] = useState<'shop' | 'mypage'>('shop');
  const [myPageTab, setMyPageTab] = useState<MyPageTab>('orders');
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
    setMyPageTab('orders');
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

  // Non-category filtered pool so category badge counts ALWAYS strictly match rendered items
  const baseFilteredForCounts = useMemo(() => {
    return CLOTHES_LIST.filter((p) => {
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
    });
  }, [selectedStyle, selectedColorFilter, selectedPriceIndex, searchQuery]);

  // Category Counts (dynamically reflects exact rendered items per category)
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { 전체: baseFilteredForCounts.length };
    CATEGORIES.slice(1).forEach((cat) => {
      counts[cat] = baseFilteredForCounts.filter((p) => p.category === cat).length;
    });
    return counts;
  }, [baseFilteredForCounts]);

  // Available SubCategories for Selected Category
  const availableSubCategories = useMemo(() => {
    const source =
      selectedCategory === '전체'
        ? baseFilteredForCounts
        : baseFilteredForCounts.filter((p) => p.category === selectedCategory);
    const unique = Array.from(new Set(source.map((p) => p.subCategory)));
    return ['전체', ...unique];
  }, [selectedCategory, baseFilteredForCounts]);

  // Reset subCategory & expand visibleCount when category changes so all category items render
  const handleSelectCategory = (cat: string) => {
    soundEffects.playClick();
    setSelectedCategory(cat);
    setSelectedSubCategory('전체');
    setVisibleCount(cat === '전체' ? 24 : Math.max(50, CLOTHES_LIST.length));
  };

  // Filtered & Sorted Products
  const filteredProducts = useMemo(() => {
    return baseFilteredForCounts
      .filter((p) => {
        if (selectedCategory !== '전체' && p.category !== selectedCategory) return false;
        if (selectedSubCategory !== '전체' && p.subCategory !== selectedSubCategory) return false;
        return true;
      })
      .sort((a, b) => {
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
  }, [baseFilteredForCounts, selectedCategory, selectedSubCategory, sortBy]);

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

  const isFreeSizeOnly = (product: Product): boolean => {
    return product.sizes.length === 1 && product.sizes[0] === 'F';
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

  // Wishlist Toggle & Resolved Products
  const toggleWishlist = (productId: string) => {
    soundEffects.playClick();
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [productId, ...prev]
    );
  };

  const wishlistedProducts = useMemo(() => {
    return wishlist
      .map((id) => CLOTHES_LIST.find((p) => p.id === id))
      .filter((p): p is Product => Boolean(p));
  }, [wishlist]);

  // Add to Cart (never silently defaults multi-size items to M/265)
  const handleAddToCart = (product: Product, color?: ColorOption, size?: string) => {
    soundEffects.playClick();
    const targetColor = color || getProductColor(product);
    const targetSize = size || (isFreeSizeOnly(product) ? 'F' : '');

    if (!targetSize) {
      setIsDetailOpen(false);
      setQuickOptionTarget({ product, color: targetColor, mode: 'cart' });
      return;
    }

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

  // Direct Buy Now -> CheckoutModal (requires explicit size for multi-size items)
  const handleBuyNow = (product: Product, color?: ColorOption, size?: string) => {
    soundEffects.playClick();
    const targetColor = color || getProductColor(product);
    const targetSize = size || (isFreeSizeOnly(product) ? 'F' : '');

    if (!targetSize) {
      setIsDetailOpen(false);
      setQuickOptionTarget({ product, color: targetColor, mode: 'buy' });
      return;
    }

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
      size: size || (isFreeSizeOnly(targetProd) ? 'F' : undefined),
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
    <div className="min-h-screen bg-[#FAF9F6] text-[#141414] flex flex-col font-sans selection:bg-[#5C4D3C] selection:text-[#FAF9F6]">
      {/* SLIM ANNOUNCEMENT BAR */}
      {!topBannerDismissed && (
        <div className="bg-[#141414] text-[#FAF9F6] border-b border-[#2A2926] text-xs py-2 px-4 flex items-center justify-between">
          <div className="max-w-7xl mx-auto flex items-center gap-2.5 truncate">
            <span className="font-semibold text-[#C4B395] flex items-center gap-1 shrink-0 tracking-wide">
              <Clock className="w-3.5 h-3.5" />
              26SS SEASON ARCHIVE
            </span>
            <span className="text-[#4B4944] hidden sm:inline">|</span>
            <span className="truncate hidden sm:inline text-[#E5E3DD]">
              전 상품 무료배송 & 결제 시 프로모션 코드 <strong className="font-mono text-[#FAF9F6]">URBAN10</strong> · 최대 10,000원 럭키 룰렛 할인
            </span>
            <button
              onClick={() => {
                soundEffects.playClick();
                setIsNoticeOpen(true);
              }}
              className="text-[#FAF9F6] underline underline-offset-4 decoration-[#8C7A5B] font-semibold text-[11px] ml-1 shrink-0 flex items-center gap-0.5 hover:text-[#C4B395] transition-colors"
            >
              <span>혜택 보기</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>
          <button
            onClick={() => setTopBannerDismissed(true)}
            className="text-[#9A9891] hover:text-[#FAF9F6] p-1 shrink-0 ml-2 transition-colors"
            aria-label="배너 닫기"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* TOP NAVIGATION BAR (Glassmorphic 3-Zone Contract) */}
      <header className="sticky top-0 z-30 bg-[#FAF9F6]/88 backdrop-blur-md border-b border-[#E5E3DD]">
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
            <span className="font-display font-black text-lg sm:text-xl tracking-tight text-[#141414] group-hover:text-[#5C4D3C] transition-colors">
              URBAN SILHOUETTE
            </span>
          </a>

          {/* Zone 2: Clean Nav Links */}
          <nav className="hidden md:flex items-center gap-7 text-xs font-semibold text-[#6E6D68]">
            <a
              href="#best-ranking"
              onClick={() => setActiveView('shop')}
              className="hover:text-[#141414] transition-colors whitespace-nowrap shrink-0 flex items-center gap-1"
            >
              <Trophy className="w-3.5 h-3.5 text-[#8C7A5B]" />
              <span>BEST 랭킹</span>
            </a>
            <button
              onClick={() => {
                soundEffects.playClick();
                setIsQuizOpen(true);
              }}
              className="hover:text-[#141414] transition-colors whitespace-nowrap shrink-0 flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#8C7A5B]" />
              <span>퍼스트 스타일 진단</span>
            </button>
            <a
              href="#catalog"
              onClick={() => setActiveView('shop')}
              className="hover:text-[#141414] transition-colors whitespace-nowrap shrink-0"
            >
              카테고리 컬렉션
            </a>
            <button
              onClick={() => {
                soundEffects.playClick();
                setActiveView('mypage');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`transition-colors whitespace-nowrap shrink-0 flex items-center gap-1 ${
                activeView === 'mypage'
                  ? 'text-[#5C4D3C] font-bold underline underline-offset-4 decoration-[#8C7A5B]'
                  : 'hover:text-[#141414]'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>마이페이지{orders.length > 0 ? ` (${orders.length})` : ''}</span>
            </button>
          </nav>

          {/* Zone 3: Actions */}
          <div className="flex items-center gap-2 shrink-0">
            {activeCoupon && activeCoupon.discount > 0 && (
              <span className="hidden lg:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F3EFE8] text-[#5C4D3C] border border-[#DED6C6] text-[11px] font-bold tabular-nums">
                <Ticket className="w-3 h-3 text-[#8C7A5B]" />
                -{activeCoupon.discount.toLocaleString()}원 쿠폰 보유
              </span>
            )}

            <button
              onClick={() => {
                soundEffects.playClick();
                setActiveView(activeView === 'mypage' ? 'shop' : 'mypage');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`md:hidden p-2 rounded-lg border transition-colors ${
                activeView === 'mypage'
                  ? 'border-[#8C7A5B] bg-[#F3EFE8] text-[#5C4D3C]'
                  : 'border-[#E5E3DD] bg-[#FAF9F6] text-[#141414] hover:bg-[#F1F0EC]'
              }`}
              aria-label="마이페이지"
            >
              <User className="w-4 h-4" />
            </button>

            <button
              onClick={() => {
                soundEffects.playClick();
                setMyPageTab('wishlist');
                setActiveView('mypage');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`relative p-2 sm:px-3 sm:py-2 rounded-lg border transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                activeView === 'mypage' && myPageTab === 'wishlist'
                  ? 'border-[#8C7A5B] bg-[#F3EFE8] text-[#5C4D3C]'
                  : 'border-[#E5E3DD] bg-[#FAF9F6] hover:border-[#141414] hover:bg-[#FFFFFF] text-[#141414]'
              }`}
              aria-label="찜한 상품"
            >
              <Heart
                className={`w-4 h-4 ${
                  wishlist.length > 0 ? 'fill-[#5C4D3C] text-[#5C4D3C]' : 'text-[#6E6D68]'
                }`}
              />
              <span className="hidden sm:inline text-xs font-semibold">찜한 상품</span>
              {wishlist.length > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-[#141414] text-[#FAF9F6] font-bold text-[10px] leading-none tabular-nums">
                  {wishlist.length}
                </span>
              )}
            </button>

            <button
              onClick={() => {
                soundEffects.playClick();
                setIsNoticeOpen(true);
              }}
              className="p-2 sm:px-3 sm:py-2 rounded-lg border border-[#E5E3DD] bg-[#FAF9F6] hover:border-[#141414] hover:bg-[#FFFFFF] text-[#141414] transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
              aria-label="혜택 & 알림"
            >
              <Bell className="w-4 h-4 text-[#5C4D3C]" />
              <span className="hidden sm:inline text-xs font-semibold">혜택 & 알림</span>
            </button>

            <button
              onClick={() => {
                soundEffects.playClick();
                setIsCartOpen(true);
              }}
              className="relative p-2 sm:px-3 sm:py-2 rounded-lg border border-[#E5E3DD] bg-[#FAF9F6] hover:border-[#141414] hover:bg-[#FFFFFF] text-[#141414] transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
              aria-label="장바구니"
            >
              <ShoppingBag className="w-4 h-4 text-[#141414]" />
              <span className="hidden sm:inline text-xs font-semibold">장바구니</span>
              {totalCartCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-[#5C4D3C] text-[#FAF9F6] font-bold text-[10px] leading-none tabular-nums">
                  {totalCartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {activeView === 'mypage' ? (
        <MyPageView
          activeTab={myPageTab}
          onTabChange={setMyPageTab}
          orders={orders}
          wishlistedProducts={wishlistedProducts}
          cardSelectedColors={cardSelectedColors}
          onSelectCardColor={handleSelectCardColor}
          onToggleWishlist={toggleWishlist}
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

      {/* HERO EDITORIAL ANNOUNCEMENT CAROUSEL (WARM GALLERY SPLIT LAYOUT · 8 LOOKBOOK SLIDES) */}
      <section className="bg-[#FAF9F6] border-b border-[#E5E3DD]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9">
          <div className="relative rounded-2xl overflow-hidden border border-[#E5E3DD] bg-[#F7F6F2] grid grid-cols-1 lg:grid-cols-12 min-h-[400px] lg:min-h-[470px] shadow-[0_18px_45px_-28px_rgba(20,20,20,0.16)]">
            {/* Left Copy Panel */}
            <div className="lg:col-span-7 p-7 sm:p-10 lg:p-14 flex flex-col justify-between bg-[#FAF9F6]">
              <div key={currentSlide.id} className="space-y-4 animate-in fade-in duration-300">
                <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-display font-medium tracking-[0.08em] uppercase">
                  <span className="px-2.5 py-1 rounded-md bg-[#141414] text-[#FAF9F6]">
                    {currentSlide.badge}
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-[#F3EFE8] text-[#5C4D3C] border border-[#DED6C6] tabular-nums">
                    {currentSlide.discountRate}
                  </span>
                </div>

                <div>
                  <h1 className="text-2xl sm:text-3xl lg:text-[2.625rem] font-display font-semibold tracking-[0.08em] text-[#141414] leading-[1.22] uppercase">
                    <span className="block">{currentSlide.title}</span>
                    <span className="block mt-1.5 font-editorial font-medium tracking-[0.08em] text-[#5C4D3C]">
                      {currentSlide.highlight}
                    </span>
                  </h1>
                  <p className="text-xs sm:text-sm text-[#6E6D68] mt-3.5 leading-relaxed max-w-lg">
                    {currentSlide.subtitle}
                  </p>
                </div>
              </div>

              <div className="pt-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={currentSlide.id === 'promo-03' || currentSlide.id === 'promo-07' ? '#best-ranking' : '#catalog'}
                    onClick={() => {
                      if (currentSlide.targetCategory) {
                        handleSelectCategory(currentSlide.targetCategory);
                      }
                    }}
                    className="group px-5 py-3 rounded-xl font-bold text-xs sm:text-sm bg-[#141414] text-[#FAF9F6] hover:bg-[#2A2926] transition-all duration-200 ease-editorial flex items-center gap-1.5 whitespace-nowrap active:scale-[0.98]"
                  >
                    <span>{currentSlide.primaryCta}</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </a>

                  <button
                    onClick={() => {
                      soundEffects.playClick();
                      setIsQuizOpen(true);
                    }}
                    className="px-5 py-3 rounded-xl font-bold text-xs sm:text-sm bg-[#FAF9F6] border border-[#E5E3DD] text-[#141414] hover:border-[#8C7A5B] hover:bg-[#F3EFE8]/60 transition-all duration-200 ease-editorial flex items-center gap-1.5 whitespace-nowrap active:scale-[0.98]"
                  >
                    <Sparkles className="w-4 h-4 text-[#8C7A5B]" />
                    <span>{currentSlide.secondaryCta}</span>
                  </button>
                </div>

                {/* Refined Carousel Controls & Numeric Progress */}
                <div className="flex items-center gap-2.5">
                  <span className="text-[11px] font-display font-semibold tracking-[0.12em] text-[#6E6D68] tabular-nums mr-1">
                    <strong className="text-[#141414]">
                      {String(currentSlideIndex + 1).padStart(2, '0')}
                    </strong>{' '}
                    / {String(PROMO_SLIDES.length).padStart(2, '0')}
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      setCurrentSlideIndex(
                        (prev) => (prev - 1 + PROMO_SLIDES.length) % PROMO_SLIDES.length
                      )
                    }
                    className="p-2 rounded-lg border border-[#E5E3DD] bg-[#FAF9F6] hover:border-[#141414] hover:bg-[#F1F0EC] text-[#141414] transition-colors"
                    aria-label="이전 슬라이드"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <div className="flex items-center gap-1 px-0.5">
                    {PROMO_SLIDES.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setCurrentSlideIndex(idx)}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          idx === currentSlideIndex
                            ? 'w-5 bg-[#5C4D3C]'
                            : 'w-1.5 bg-[#D5D2CA] hover:bg-[#8C7A5B]'
                        }`}
                        aria-label={`슬라이드 ${idx + 1}: ${s.seasonCaption}`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentSlideIndex((prev) => (prev + 1) % PROMO_SLIDES.length)
                    }
                    className="p-2 rounded-lg border border-[#E5E3DD] bg-[#FAF9F6] hover:border-[#141414] hover:bg-[#F1F0EC] text-[#141414] transition-colors"
                    aria-label="다음 슬라이드"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Right Editorial Visual (Crossfade Stack Across All 8 Distinct Shots) */}
            <div className="lg:col-span-5 relative min-h-[300px] sm:min-h-[360px] lg:min-h-full bg-[#F1F0EC] border-t lg:border-t-0 lg:border-l border-[#E5E3DD] overflow-hidden">
              {PROMO_SLIDES.map((slide, idx) => {
                const isActive = idx === currentSlideIndex;
                return (
                  <img
                    key={slide.id}
                    src={slide.image}
                    alt={`${slide.title} ${slide.highlight}`}
                    className={`absolute inset-0 w-full h-full object-cover object-top transition-all duration-700 ease-editorial ${
                      isActive ? 'opacity-100 scale-100 z-10' : 'opacity-0 scale-[1.03] z-0 pointer-events-none'
                    }`}
                    referrerPolicy="no-referrer"
                  />
                );
              })}

              {/* Subtle Editorial Scrim & Season Lookbook Caption */}
              <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#141414]/80 via-[#141414]/30 to-transparent p-5 sm:p-6 flex items-end justify-between gap-3 pointer-events-none">
                <div>
                  <span className="block text-[10px] font-display font-medium tracking-[0.14em] uppercase text-[#C4B395]">
                    {currentSlide.frameNote}
                  </span>
                  <p className="text-xs font-display font-semibold tracking-[0.08em] uppercase text-[#FAF9F6] mt-0.5">
                    {currentSlide.seasonCaption}
                  </p>
                </div>
                <span className="text-[10px] font-mono tracking-widest text-[#FAF9F6]/85 tabular-nums shrink-0">
                  LOOK {String(currentSlideIndex + 1).padStart(2, '0')}
                </span>
              </div>
            </div>
          </div>
          <p className="mt-2 text-right text-[10px] text-[#9A9891] tracking-wide">
            AI 생성 이미지 (Created with Google AI Studio &amp; Gemini)
          </p>
        </div>
      </section>

      {/* EDITORIAL LOOKBOOK CURATION SHOWCASE STRIP (HIGH-CONTRAST DARK OBSIDIAN BAND) */}
      <section className="bg-[#181818] text-[#FAF9F6] border-b border-[#2A2926] py-10 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-[11px] font-display font-bold text-[#C4B395] uppercase tracking-[0.18em]">
                26SS LOOKBOOK SHOWCASE
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#FAF9F6] mt-1">
                무드별 에디토리얼 큐레이션
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEffects.playClick();
                setIsQuizOpen(true);
              }}
              className="text-xs font-semibold text-[#B5B1A8] hover:text-[#FAF9F6] flex items-center gap-1 shrink-0 transition-colors"
            >
              <span>스타일이 고민될 땐 퍼스트 스타일 진단</span>
              <ChevronRight className="w-3.5 h-3.5 text-[#8C7A5B]" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {EDITORIAL_SHOWCASE.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  soundEffects.playClick();
                  setSelectedCategory(item.filterCategory);
                  setSelectedStyle(item.filterStyle);
                  setSelectedSubCategory('전체');
                  setQuizFilterNotice(null);
                  setVisibleCount(CLOTHES_LIST.length);
                  document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="group text-left bg-[#21201E] border border-[#302E2A] hover:border-[#8C7A5B] rounded-2xl overflow-hidden transition-all duration-200 ease-editorial hover:-translate-y-0.5 flex flex-col"
              >
                <div className="aspect-[16/10] w-full bg-[#141414] border-b border-[#302E2A] overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-editorial"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3.5">
                  <div>
                    <span className="text-[10px] font-display font-bold text-[#C4B395] tracking-[0.14em] uppercase">
                      {item.eyebrow}
                    </span>
                    <h3 className="text-sm sm:text-base font-bold text-[#FAF9F6] mt-1 group-hover:text-[#D9C7A7] transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#A8A49B] mt-1.5 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1 text-xs font-bold text-[#FAF9F6]">
                    <span>{item.ctaLabel}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-[#C4B395] group-hover:translate-x-0.5 transition-transform" />
                  </div>
                  <p className="pt-2.5 border-t border-[#302E2A] text-[10px] text-[#8E8A81] leading-snug">
                    AI 생성 이미지 (Created with Google AI Studio &amp; Gemini)
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* DEDICATED BEST SELLERS RANKING SECTION (WARM GALLERY BAND) */}
      <section id="best-ranking" className="bg-[#F7F6F2] border-b border-[#E5E3DD] py-10 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#E5E3DD]">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-[#5C4D3C] uppercase tracking-[0.16em]">
                <Trophy className="w-3.5 h-3.5 text-[#8C7A5B]" />
                REAL-TIME BEST SELLERS LEADERBOARD
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#141414] mt-1">
                BEST 랭킹
              </h2>
              <p className="text-xs text-[#6E6D68] mt-1">
                실시간 누적 판매량과 고객 만족도(평점) 기준으로 매일 업데이트되는 베스트셀러 순위
              </p>
            </div>

            {/* Dynamic Sort Toggle: Sales Volume vs High Rating */}
            <div className="flex items-center gap-1.5 self-start md:self-auto bg-[#FAF9F6] p-1 rounded-xl border border-[#E5E3DD]">
              <button
                type="button"
                onClick={() => {
                  soundEffects.playClick();
                  setBestRankingSort('sales');
                }}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all duration-200 ${
                  bestRankingSort === 'sales'
                    ? 'bg-[#141414] text-[#FAF9F6]'
                    : 'text-[#6E6D68] hover:text-[#141414]'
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
                className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all duration-200 ${
                  bestRankingSort === 'rating'
                    ? 'bg-[#141414] text-[#FAF9F6]'
                    : 'text-[#6E6D68] hover:text-[#141414]'
                }`}
              >
                <Star className="w-3.5 h-3.5" />
                <span>높은 별점순</span>
              </button>
            </div>
          </div>

          {/* BEST Ranking Category Tabs */}
          <div className="mt-5 flex items-center gap-1.5 overflow-x-auto pb-2 no-scrollbar">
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
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all duration-200 border ${
                    isActive
                      ? 'bg-[#5C4D3C] text-[#FAF9F6] border-[#5C4D3C]'
                      : 'bg-[#FAF9F6] text-[#6E6D68] border-[#E5E3DD] hover:border-[#8C7A5B] hover:text-[#141414]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Ranked Cards Grid */}
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {bestRankedProducts.map((product, idx) => {
              const rankNum = idx + 1;
              const isWishlisted = wishlist.includes(product.id);
              const likeCount = getProductLikeCount(product, isWishlisted);
              const activeColor = getProductColor(product);
              const activeImageUrl = product.colorImages?.[activeColor.name] || product.image;
              const discountPct = Math.round(
                ((product.originalPrice - product.price) / product.originalPrice) * 100
              );

              const rankLabel = `NO.${String(rankNum).padStart(2, '0')}`;
              const rankToneClass =
                rankNum === 1
                  ? 'bg-[#5C4D3C] text-[#FAF9F6] border-[#5C4D3C]'
                  : rankNum <= 3
                    ? 'bg-[#8C7A5B] text-[#FAF9F6] border-[#8C7A5B]'
                    : 'bg-[#141414] text-[#FAF9F6] border-[#141414]';

              return (
                <article
                  key={`best-${product.id}`}
                  className="group bg-[#FAF9F6] border border-[#E5E3DD] hover:border-[#8C7A5B] hover:-translate-y-0.5 hover:shadow-[0_16px_34px_-18px_rgba(20,20,20,0.16)] rounded-2xl overflow-hidden flex flex-col transition-all duration-200 ease-editorial"
                >
                  <div
                    onClick={() => {
                      soundEffects.playClick();
                      setSelectedDetailProduct(product);
                      setIsDetailOpen(true);
                    }}
                    className="relative aspect-[4/5] bg-[#F1F0EC] border-b border-[#E5E3DD] overflow-hidden cursor-pointer flex items-center justify-center p-5"
                  >
                    <img
                      src={activeImageUrl}
                      alt={`${product.name} - ${activeColor.name}`}
                      loading="lazy"
                      className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-500 ease-editorial"
                      referrerPolicy="no-referrer"
                    />

                    {/* Minimal Architectural Rank Tag */}
                    <div className="absolute top-3 left-3">
                      <span
                        className={`px-2.5 py-1 rounded-md border font-display font-bold text-[11px] tracking-wider ${rankToneClass}`}
                      >
                        {rankLabel}
                      </span>
                    </div>

                    {/* Clean Metric & Active Color Strip */}
                    <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[10px] font-semibold">
                      <span className="px-2 py-0.5 rounded bg-[#FAF9F6]/92 backdrop-blur-xs border border-[#E5E3DD] text-[#141414] tabular-nums">
                        {bestRankingSort === 'sales'
                          ? `판매 ${product.salesVolume.toLocaleString()}개`
                          : `★ ${product.rating.toFixed(1)} (${product.reviewCount.toLocaleString()})`}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#141414] text-[#FAF9F6] truncate max-w-[95px]">
                        {activeColor.name}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between space-y-2.5">
                    <div>
                      <div className="flex items-center gap-1.5 text-[11px] text-[#6E6D68]">
                        <span className="font-bold uppercase tracking-wider text-[#141414]">
                          {product.brand}
                        </span>
                        <span className="text-[#D5D2CA]">·</span>
                        <span className="truncate">{product.subCategory}</span>
                      </div>
                      <h3
                        onClick={() => {
                          soundEffects.playClick();
                          setSelectedDetailProduct(product);
                          setIsDetailOpen(true);
                        }}
                        className="text-xs sm:text-sm font-semibold text-[#141414] mt-1 line-clamp-1 cursor-pointer hover:text-[#5C4D3C] transition-colors"
                      >
                        {product.name}
                      </h3>

                      {/* Color Swatches */}
                      <div className="mt-2.5 flex items-center justify-between gap-2">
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
                                    ? 'ring-2 ring-[#5C4D3C] ring-offset-1 ring-offset-[#FAF9F6] border-[#8C7A5B] scale-110'
                                    : 'border-[#D5D2CA] hover:scale-110'
                                }`}
                                style={{ backgroundColor: c.hex }}
                              />
                            );
                          })}
                        </div>
                        <span className="text-xs font-bold text-[#141414] tabular-nums">
                          {discountPct > 0 && (
                            <span className="text-[#8C7A5B] mr-1">{discountPct}%</span>
                          )}
                          ₩{product.price.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <div className="pt-2.5 mt-1 border-t border-[#E5E3DD]/80 flex items-center justify-between text-[11px] text-[#6E6D68] tabular-nums">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleWishlist(product.id);
                          }}
                          className="inline-flex items-center gap-1 hover:text-[#141414] transition-colors active:scale-95"
                          aria-label={`${product.name} 좋아요`}
                        >
                          <Heart
                            className={`w-3.5 h-3.5 transition-colors ${
                              isWishlisted ? 'fill-[#5C4D3C] text-[#5C4D3C]' : 'text-[#6E6D68]'
                            }`}
                          />
                          <span className={isWishlisted ? 'font-semibold text-[#141414]' : ''}>
                            {likeCount.toLocaleString()}
                          </span>
                        </button>
                        <span className="text-[#D5D2CA]" aria-hidden="true">
                          ·
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            soundEffects.playClick();
                            setSelectedDetailProduct(product);
                            setIsDetailOpen(true);
                          }}
                          className="hover:text-[#141414] transition-colors"
                        >
                          리뷰 {product.reviewCount.toLocaleString()}
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          soundEffects.playClick();
                          setSelectedDetailProduct(product);
                          setIsDetailOpen(true);
                        }}
                        className="inline-flex items-center gap-0.5 text-[#6E6D68] hover:text-[#141414] font-medium transition-colors"
                      >
                        <span>상세 보기</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                    <p className="pt-2 border-t border-[#E5E3DD]/60 text-[10px] text-[#9A9891] leading-snug">
                      AI 생성 이미지 (Created with Google AI Studio &amp; Gemini)
                    </p>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="mt-7 flex justify-center">
            <button
              type="button"
              onClick={() => {
                soundEffects.playClick();
                setShowAllBestRankings((prev) => !prev);
              }}
              className="px-6 py-2.5 rounded-xl border border-[#E5E3DD] bg-[#FAF9F6] hover:border-[#141414] hover:bg-[#FFFFFF] text-[#141414] text-xs font-bold transition-colors"
            >
              {showAllBestRankings ? 'BEST TOP 8만 보기' : 'BEST 랭킹 TOP 16 전체 보기'}
            </button>
          </div>
        </div>
      </section>

      {/* CATALOG & FILTER SECTION (WARM ALABASTER GALLERY) */}
      <main id="catalog" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        {/* Section Heading + Search */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E5E3DD]">
          <div>
            <span className="text-[11px] font-mono font-bold text-[#5C4D3C] uppercase tracking-[0.16em]">
              CURATED COLLECTION · {CLOTHES_LIST.length} UNIQUE ITEMS
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#141414] mt-1">
              카테고리별 모던 맨즈웨어 셀렉션
            </h2>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-[#6E6D68] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="상품명, 브랜드, 핏, 원단 검색..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-[#E5E3DD] bg-[#F1F0EC]/70 text-xs sm:text-sm text-[#141414] placeholder:text-[#9A9891] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#8C7A5B] transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E6D68] hover:text-[#141414]"
                aria-label="검색어 지우기"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Quiz Active Notice */}
        {quizFilterNotice && (
          <div className="mt-4 p-3.5 rounded-xl bg-[#F3EFE8] border border-[#DED6C6] flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#8C7A5B] shrink-0" />
              <span className="font-bold text-[#141414]">퍼스트 스타일 진단 결과 적용 중:</span>
              <span className="text-[#5C4D3C] font-semibold">{quizFilterNotice}</span>
            </div>
            <button
              onClick={handleResetFilters}
              className="text-[#5C4D3C] font-bold hover:underline underline-offset-4 shrink-0"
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
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-200 border ${
                  isActive
                    ? 'bg-[#141414] text-[#FAF9F6] border-[#141414]'
                    : 'bg-[#F7F6F2] text-[#6E6D68] border-[#E5E3DD] hover:border-[#8C7A5B] hover:text-[#141414]'
                }`}
              >
                <span>{cat}</span>
                <span
                  className={`ml-1.5 text-[11px] font-mono tabular-nums ${
                    isActive ? 'text-[#C4B395]' : 'text-[#9A9891]'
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
          <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-2 no-scrollbar">
            <span className="text-[11px] font-semibold text-[#6E6D68] mr-1 whitespace-nowrap shrink-0">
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
                      ? 'bg-[#F3EFE8] text-[#5C4D3C] border-[#8C7A5B] font-semibold'
                      : 'bg-[#FAF9F6] text-[#6E6D68] border-[#E5E3DD] hover:border-[#8C7A5B] hover:text-[#141414]'
                  }`}
                >
                  {sub}
                </button>
              );
            })}
          </div>
        )}

        {/* Secondary Attribute Filters & Sort Bar */}
        <div className="mt-3 p-3.5 rounded-xl bg-[#F7F6F2] border border-[#E5E3DD] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 text-[#6E6D68] font-semibold mr-1">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#8C7A5B]" />
              상세 필터
            </span>

            {/* Style Select */}
            <select
              value={selectedStyle}
              onChange={(e) => {
                soundEffects.playClick();
                setSelectedStyle(e.target.value);
              }}
              className="px-3 py-1.5 rounded-lg border border-[#E5E3DD] bg-[#FAF9F6] text-[#141414] font-medium focus:outline-none focus:border-[#8C7A5B]"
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
              className="px-3 py-1.5 rounded-lg border border-[#E5E3DD] bg-[#FAF9F6] text-[#141414] font-medium focus:outline-none focus:border-[#8C7A5B]"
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
              className="px-3 py-1.5 rounded-lg border border-[#E5E3DD] bg-[#FAF9F6] text-[#141414] font-medium focus:outline-none focus:border-[#8C7A5B]"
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
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#5C4D3C] hover:text-[#141414] flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>초기화</span>
              </button>
            )}
          </div>

          <div className="flex items-center justify-between lg:justify-end gap-3 text-xs">
            <span className="text-[#6E6D68] tabular-nums">
              검색 결과 <strong className="text-[#141414]">{filteredProducts.length}</strong>개
            </span>
            <select
              value={sortBy}
              onChange={(e) => {
                soundEffects.playClick();
                setSortBy(
                  e.target.value as 'rank' | 'sales' | 'popular' | 'rating' | 'priceLow' | 'discount'
                );
              }}
              className="px-3 py-1.5 rounded-lg border border-[#E5E3DD] bg-[#FAF9F6] text-[#141414] font-semibold focus:outline-none focus:border-[#8C7A5B]"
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
          <div className="py-24 text-center space-y-3 border border-dashed border-[#E5E3DD] rounded-2xl mt-6 bg-[#F7F6F2]">
            <p className="text-base font-bold text-[#141414]">조건에 일치하는 상품이 없습니다.</p>
            <p className="text-xs text-[#6E6D68]">다른 카테고리나 필터 조건을 선택해 보세요.</p>
            <button
              onClick={handleResetFilters}
              className="mt-2 px-5 py-2.5 rounded-xl bg-[#141414] text-[#FAF9F6] text-xs font-bold hover:bg-[#2A2926] transition-colors"
            >
              전체 상품 다시 보기
            </button>
          </div>
        ) : (
          <>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {displayedProducts.map((product) => {
                const isWishlisted = wishlist.includes(product.id);
                const likeCount = getProductLikeCount(product, isWishlisted);
                const activeColor = getProductColor(product);
                const activeImageUrl = product.colorImages?.[activeColor.name] || product.image;
                const discountPct = Math.round(
                  ((product.originalPrice - product.price) / product.originalPrice) * 100
                );

                return (
                  <article
                    key={product.id}
                    className="group bg-[#FAF9F6] border border-[#E5E3DD] hover:border-[#8C7A5B] hover:-translate-y-0.5 hover:shadow-[0_16px_34px_-18px_rgba(20,20,20,0.16)] rounded-2xl overflow-hidden flex flex-col transition-all duration-200 ease-editorial"
                  >
                    {/* Product Image Frame (Color-Linked Full Flat-Lay on #F1F0EC) */}
                    <div
                      onClick={() => {
                        soundEffects.playClick();
                        setSelectedDetailProduct(product);
                        setIsDetailOpen(true);
                      }}
                      className="relative aspect-[4/5] bg-[#F1F0EC] border-b border-[#E5E3DD] overflow-hidden cursor-pointer flex items-center justify-center p-5"
                    >
                      <img
                        src={activeImageUrl}
                        alt={`${product.name} - ${activeColor.name}`}
                        loading="lazy"
                        className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-500 ease-editorial"
                        referrerPolicy="no-referrer"
                      />

                      {/* Single Clean Editorial Badge */}
                      <div className="absolute top-3 left-3">
                        <span
                          className={`px-2.5 py-1 rounded-md font-display font-bold text-[10px] tracking-wider uppercase border ${
                            product.badge === 'BEST' || product.badge === 'LIMITED'
                              ? 'bg-[#5C4D3C] text-[#FAF9F6] border-[#5C4D3C]'
                              : product.badge
                                ? 'bg-[#FAF9F6] text-[#141414] border-[#E5E3DD]'
                                : 'bg-[#FAF9F6]/90 text-[#6E6D68] border-[#E5E3DD]'
                          }`}
                        >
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
                        className={`absolute top-3 right-3 p-2 rounded-full border transition-all duration-200 active:scale-90 ${
                          isWishlisted
                            ? 'bg-[#141414] border-[#141414] text-[#C4B395]'
                            : 'bg-[#FAF9F6]/92 border-[#E5E3DD] text-[#6E6D68] hover:text-[#141414] hover:border-[#8C7A5B]'
                        }`}
                        aria-label="찜하기"
                      >
                        <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#C4B395]' : ''}`} />
                      </button>
                    </div>

                    {/* Card Details */}
                    <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        {/* Unboxed Clean Brand & SubCategory Metadata */}
                        <div className="flex items-center gap-1.5 text-[11px] text-[#6E6D68]">
                          <span className="font-bold uppercase tracking-wider text-[#141414] truncate">
                            {product.brand}
                          </span>
                          <span className="text-[#D5D2CA]">·</span>
                          <span className="truncate">{product.subCategory}</span>
                        </div>

                        {/* Title */}
                        <h3
                          onClick={() => {
                            soundEffects.playClick();
                            setSelectedDetailProduct(product);
                            setIsDetailOpen(true);
                          }}
                          className="text-sm font-semibold text-[#141414] mt-1 line-clamp-1 cursor-pointer hover:text-[#5C4D3C] transition-colors"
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
                                    ? 'fill-[#8C7A5B] text-[#8C7A5B]'
                                    : 'fill-[#E5E3DD] text-[#E5E3DD]'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="font-bold text-[#141414] tabular-nums">
                            {product.rating.toFixed(1)}
                          </span>
                          <span className="text-[#6E6D68] tabular-nums">
                            ({product.reviewCount.toLocaleString()})
                          </span>
                        </div>

                        {/* Interactive Color Selector Swatches */}
                        <div className="mt-3 pt-2.5 border-t border-[#E5E3DD] flex items-center justify-between gap-2">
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
                                      ? 'ring-2 ring-[#5C4D3C] ring-offset-1 ring-offset-[#FAF9F6] border-[#8C7A5B] scale-105'
                                      : 'border-[#D5D2CA] hover:scale-110'
                                  }`}
                                  style={{ backgroundColor: c.hex }}
                                />
                              );
                            })}
                          </div>
                          <span className="text-[11px] text-[#6E6D68] font-medium truncate">
                            {activeColor.name}
                          </span>
                        </div>
                      </div>

                      {/* Price & Purchase Action Row */}
                      <div className="space-y-2.5 pt-1">
                        <div className="flex items-baseline gap-2 tabular-nums">
                          {discountPct > 0 && (
                            <span className="text-sm font-extrabold text-[#8C7A5B]">
                              {discountPct}%
                            </span>
                          )}
                          <span className="text-base font-extrabold text-[#141414]">
                            ₩{product.price.toLocaleString()}
                          </span>
                          <span className="text-xs text-[#9A9891] line-through">
                            ₩{product.originalPrice.toLocaleString()}
                          </span>
                        </div>

                        <div className="pt-2.5 border-t border-[#E5E3DD]/80 flex items-center justify-between text-[11px] text-[#6E6D68] tabular-nums">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleWishlist(product.id);
                              }}
                              className="inline-flex items-center gap-1 hover:text-[#141414] transition-colors active:scale-95"
                              aria-label={`${product.name} 좋아요`}
                            >
                              <Heart
                                className={`w-3.5 h-3.5 transition-colors ${
                                  isWishlisted ? 'fill-[#5C4D3C] text-[#5C4D3C]' : 'text-[#6E6D68]'
                                }`}
                              />
                              <span className={isWishlisted ? 'font-semibold text-[#141414]' : ''}>
                                {likeCount.toLocaleString()}
                              </span>
                            </button>
                            <span className="text-[#D5D2CA]" aria-hidden="true">
                              ·
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                soundEffects.playClick();
                                setSelectedDetailProduct(product);
                                setIsDetailOpen(true);
                              }}
                              className="hover:text-[#141414] transition-colors"
                            >
                              리뷰 {product.reviewCount.toLocaleString()}
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              soundEffects.playClick();
                              setSelectedDetailProduct(product);
                              setIsDetailOpen(true);
                            }}
                            className="inline-flex items-center gap-0.5 text-[#6E6D68] hover:text-[#141414] font-medium transition-colors"
                          >
                            <span>상세 보기</span>
                            <ChevronRight className="w-3 h-3" />
                          </button>
                        </div>
                        <p className="pt-2 border-t border-[#E5E3DD]/60 text-[10px] text-[#9A9891] leading-snug">
                          AI 생성 이미지 (Created with Google AI Studio &amp; Gemini)
                        </p>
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
                  className="px-8 py-3.5 rounded-xl border border-[#E5E3DD] bg-[#F7F6F2] hover:border-[#141414] hover:bg-[#FFFFFF] text-[#141414] font-bold text-xs sm:text-sm transition-colors"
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

      {/* HIGH-CONTRAST OBSIDIAN EDITORIAL FOOTER */}
      <footer className="border-t border-[#2A2926] bg-[#141414] text-[#FAF9F6] mt-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
          {/* Top Brand & Navigation Strip */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="font-display font-black text-base tracking-tight text-[#FAF9F6]">
                  URBAN SILHOUETTE
                </span>
                <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#C4B395]">
                  ATELIER CURATION
                </span>
              </div>
              <p className="text-xs text-[#A8A49B] mt-1.5">
                모던 남성 패션을 위한 에디토리얼 셀렉트샵 · {CLOTHES_LIST.length}개 고유 스튜디오 아이템 · 전상품 무료배송
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-5 text-xs text-[#A8A49B]">
              <button
                onClick={() => {
                  setMyPageTab('orders');
                  setActiveView('mypage');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="hover:text-[#FAF9F6] transition-colors"
              >
                마이페이지 (주문/배송조회)
              </button>
              <button
                onClick={() => {
                  setMyPageTab('wishlist');
                  setActiveView('mypage');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="hover:text-[#FAF9F6] transition-colors"
              >
                찜한 상품 ({wishlistedProducts.length})
              </button>
              <button
                onClick={() => setIsQuizOpen(true)}
                className="hover:text-[#FAF9F6] transition-colors"
              >
                퍼스트 스타일 진단
              </button>
              <button
                onClick={() => setIsNoticeOpen(true)}
                className="hover:text-[#FAF9F6] transition-colors"
              >
                배송 및 혜택 안내
              </button>
              <span className="text-[#6E6D68]">© 2026 URBAN SILHOUETTE</span>
            </div>
          </div>

          {/* Credits & AI Disclosure Section */}
          <div className="pt-8 border-t border-[#2A2926] space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="font-display text-xs font-bold tracking-[0.16em] uppercase text-[#C4B395]">
                CREDITS &amp; AI DISCLOSURE
              </h3>
              <span className="text-[11px] text-[#8E8A81] tracking-wide">
                생성형 AI 활용 고지 및 프로젝트 크레딧
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-xs leading-relaxed text-[#A8A49B]">
              <div className="space-y-2">
                <h4 className="text-[11px] font-bold tracking-wide text-[#FAF9F6]">
                  창작자 정보
                </h4>
                <p>
                  <strong className="text-[#E5E3DD] font-semibold">기획 및 디렉팅:</strong> 202675107 장희민
                </p>
                <p className="text-[11px] text-[#8E8A81]">
                  브랜드 콘셉트 설정, 프롬프트 엔지니어링 및 최종 큐레이션
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="text-[11px] font-bold tracking-wide text-[#FAF9F6]">
                  사용된 AI 종류
                </h4>
                <ul className="space-y-1.5">
                  <li>
                    <strong className="text-[#E5E3DD] font-semibold">Google AI Studio</strong>
                    <span className="text-[#6E6D68] mx-1.5">·</span>
                    <span>웹 프론트엔드 코드 생성 및 반응형 UI 레이아웃 구현</span>
                  </li>
                  <li>
                    <strong className="text-[#E5E3DD] font-semibold">Google Gemini</strong>
                    <span className="text-[#6E6D68] mx-1.5">·</span>
                    <span>콘셉트 기획 보조, 텍스트 카피라이팅, 코드 수정 및 비주얼 콘텐츠 생성</span>
                  </li>
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="text-[11px] font-bold tracking-wide text-[#FAF9F6]">
                  AI 사용 영역
                </h4>
                <p>
                  웹페이지 코드(HTML/CSS/JS), 인터페이스 디자인, 텍스트 및 비주얼 구성 전반에 생성형 AI를 활용함
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="text-[11px] font-bold tracking-wide text-[#FAF9F6]">
                  AI 생성 이미지 표시
                </h4>
                <p>
                  본 페이지에 사용된 모든 룩북 화보 및 상품 비주얼 이미지는 생성형 AI(Google AI Studio &amp; Gemini)로 제작된 창작물입니다.
                </p>
              </div>
            </div>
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

      <QuickOptionSelectModal
        isOpen={Boolean(quickOptionTarget)}
        mode={quickOptionTarget?.mode || 'cart'}
        product={quickOptionTarget?.product || null}
        initialColor={quickOptionTarget?.color}
        onClose={() => setQuickOptionTarget(null)}
        onConfirm={(prod, col, sz, m) => {
          setQuickOptionTarget(null);
          if (m === 'cart') {
            handleAddToCart(prod, col, sz);
          } else {
            handleBuyNow(prod, col, sz);
          }
        }}
        onOpenDetail={(prod, col) => {
          setCardSelectedColors((prev) => ({ ...prev, [prod.id]: col }));
          setSelectedDetailProduct(prod);
          setIsDetailOpen(true);
        }}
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
        onCouponChange={setActiveCoupon}
        isCartCheckout={isCartCheckout}
        onOrderComplete={handleOrderComplete}
      />
    </div>
  );
}
