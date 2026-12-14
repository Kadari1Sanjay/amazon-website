import { useEffect, useState } from 'react';
import { formatINR, HERO_BANNER_IMAGE, IMAGES } from '../data/catalog';
import { useStore } from '../store/StoreContext';
import { ProductImage } from '../components/ProductImage';

const HERO_SLIDES = [
  {
    badge: 'Great Indian Savings',
    headline: 'Starting ₹999 | Top Electronics & Accessories',
    subtext: 'Up to 10% instant discount on SBI & HDFC Credit Cards plus No Cost EMI.',
    ctaLabel: 'Shop all deals',
    targetQuery: 'wireless headphones',
    targetDept: 'Electronics',
  },
  {
    badge: 'Flagship Launch',
    headline: 'iPhone 16 Pro & M3 MacBook Air | No Cost EMI',
    subtext: 'Save up to ₹5,000 on exchange plus instant bank discounts on HDFC Cards.',
    ctaLabel: 'Explore Apple Store',
    targetQuery: '',
    targetDept: 'Mobiles',
  },
  {
    badge: 'Smart Kitchen Upgrade',
    headline: 'Up to 55% off | Air Fryers & Mixer Grinders',
    subtext: 'Top rated Philips & Bosch kitchen appliances with next-day Prime delivery.',
    ctaLabel: 'Shop Home & Kitchen',
    targetQuery: '',
    targetDept: 'Home & Kitchen',
  },
  {
    badge: 'Amazon Fashion',
    headline: 'Up to 55% off | Party, Denim & Festive Dresses',
    subtext: 'Forever New, Biba, W, ONLY, Vero Moda & MANGO with free size exchange.',
    ctaLabel: 'Shop all dresses',
    targetQuery: 'dress',
    targetDept: 'Fashion',
  },
];

const TODAYS_DEALS = [
  {
    id: 'sony-wh1000xm5',
    image: IMAGES.sonyHeadphones,
    alt: 'Sony WH-1000XM5',
    badge: '14% off',
    title: 'Sony WH-1000XM5 Wireless Active Noise Cancelling',
    price: '₹29,990',
  },
  {
    id: 'macbook-air-m3',
    image: IMAGES.macbookAir,
    alt: 'MacBook Air M3',
    badge: '12% off',
    title: 'Apple MacBook Air 13" M3 Chip, 16GB RAM',
    price: '₹99,900',
  },
  {
    id: 'philips-air-fryer',
    image: IMAGES.airFryer,
    alt: 'Philips Digital Air Fryer',
    badge: '35% off',
    title: 'Philips Digital Air Fryer HD9252/90, 4.1L',
    price: '₹7,799',
  },
  {
    id: 'echo-dot-5th-gen',
    image: IMAGES.echoDot,
    alt: 'Echo Dot 5th Gen',
    badge: '20% off',
    title: 'Echo Dot (5th Gen) Smart Speaker with Alexa',
    price: '₹5,499',
  },
  {
    id: 'bosch-mixer-grinder',
    image: IMAGES.mixerGrinder,
    alt: 'Bosch TrueMixx Pro',
    badge: '42% off',
    title: 'Bosch TrueMixx Pro 1000W Mixer Grinder',
    price: '₹5,490',
  },
];

const TRENDING_DRESS_IDS = [
  'red-satin-evening-dress',
  'w-festive-anarkali-dress',
  'only-denim-shirt-dress',
  'floral-midi-dress',
  'mango-cocktail-dress',
];

const MENS_DRESS_IDS = [
  'manyavar-kurta-nehru-dress',
  'raymond-charcoal-suit-dress',
  'manyavar-ivory-sherwani-dress',
  'levis-denim-jacket-outfit',
  'uspa-polo-chinos-outfit',
];

const BESTSELLER_IDS = [
  'playstation-5-slim',
  'fujifilm-xt4-camera',
  'lavie-cognac-tote-handbag',
  'samsung-s24-ultra',
  'dell-xps-15-laptop',
  'hp-pavilion-desktop',
  'atomic-habits-combo',
  'ergonomic-office-chair',
];

const SHOP_CATEGORIES = [
  { label: 'Men’s Kurtas', image: IMAGES.mensKurtaPajama, dept: 'Fashion', query: 'men dress' },
  { label: 'Men’s Suits', image: IMAGES.mensFormalSuit, dept: 'Fashion', query: 'suit' },
  { label: 'Party Dresses', image: IMAGES.redEveningDress, dept: 'Fashion', query: 'women dress' },
  { label: 'Ethnic Dresses', image: IMAGES.yellowAnarkaliDress, dept: 'Fashion', query: 'anarkali' },
  { label: 'Denim & Casual', image: IMAGES.mensDenimJacket, dept: 'Fashion', query: 'denim' },
  { label: 'Handbags', image: IMAGES.womensHandbag, dept: 'Fashion', query: 'handbag' },
  { label: 'Smartphones', image: IMAGES.smartphoneGalaxy, dept: 'Mobiles', query: 'phones' },
  { label: 'Laptops', image: IMAGES.gamingLaptop, dept: 'Computers & Laptops', query: 'laptops' },
  { label: 'Desktop PCs', image: IMAGES.desktopPc, dept: 'Computers & Laptops', query: 'desktops' },
  { label: 'Cameras', image: IMAGES.mirrorlessCamera, dept: 'Electronics', query: 'camera' },
  { label: 'Gaming Consoles', image: IMAGES.gamingConsole, dept: 'Electronics', query: 'gaming' },
  { label: 'Books & Beauty', image: IMAGES.booksBestsellers, dept: 'Books & Beauty', query: '' },
];

export function HomePage() {
  const {
    navigate,
    products,
    customProductIds,
    isSignedIn,
    userName,
    isPrimeMember,
    joinPrime,
    addToCart,
    buyNow,
  } = useStore();
  const [slideIdx, setSlideIdx] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const activeSlide = HERO_SLIDES[slideIdx];

  useEffect(() => {
    if (heroPaused) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [heroPaused]);

  const adminNewArrivals = products.filter((p) => customProductIds.includes(p.id));

  const trendingDresses = TRENDING_DRESS_IDS.map((id) => products.find((p) => p.id === id)).filter(
    (p): p is (typeof products)[number] => Boolean(p)
  );

  const mensDresses = MENS_DRESS_IDS.map((id) => products.find((p) => p.id === id)).filter(
    (p): p is (typeof products)[number] => Boolean(p)
  );

  const womensDressCount = products.filter((p) => p.subCategory === 'Dresses').length;
  const mensDressCount = products.filter((p) => p.subCategory === "Men's Dresses").length;

  const bestsellers = BESTSELLER_IDS.map((id) => products.find((p) => p.id === id)).filter(
    (p): p is (typeof products)[number] => Boolean(p)
  );

  return (
    <main className="flex-1 max-w-[1500px] w-full mx-auto pb-section">
      {/* Mobile Category Links Strip */}
      <div className="md:hidden bg-light-surface px-gutter-md py-2.5 flex items-center gap-gutter-lg overflow-x-auto whitespace-nowrap text-label-md border-b border-light-outline">
        {[
          { label: 'Men’s Dresses', query: 'men dress', dept: 'Fashion' },
          { label: 'Women’s Dresses', query: 'women dress', dept: 'Fashion' },
          { label: 'Mobiles', query: 'phones', dept: 'Mobiles' },
          { label: 'Laptops', query: 'laptops', dept: 'Computers & Laptops' },
          { label: 'Desktops', query: 'desktops', dept: 'Computers & Laptops' },
          { label: 'TVs', query: 'tv', dept: 'Electronics' },
          { label: 'Home', query: '', dept: 'Home & Kitchen' },
          { label: 'Books', query: 'books', dept: 'Books & Beauty' },
        ].map((item, idx) => (
          <button
            key={item.label}
            type="button"
            onClick={() => navigate('search', { query: item.query, department: item.dept })}
            className={`text-light-on-surface cursor-pointer ${idx === 0 ? 'font-medium' : ''}`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Hero Carousel Banner */}
      <section
        onMouseEnter={() => setHeroPaused(true)}
        onMouseLeave={() => setHeroPaused(false)}
        className="relative w-full h-48 md:h-[360px] overflow-hidden bg-squid-ink"
      >
        <ProductImage
          src={HERO_BANNER_IMAGE}
          alt="Great Indian Electronics Sale — Up to 70% off smartphones, laptops, and audio"
          className="w-full h-full object-cover object-right"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-squid-ink/90 via-squid-ink/60 to-transparent flex items-center">
          {/* Desktop Hero Content */}
          <div className="hidden md:flex px-16 max-w-xl flex-col gap-gutter-sm">
            <span className="inline-flex w-fit items-center rounded-xs bg-deal-red text-on-deal-red px-2 py-0.5 font-label text-label-sm">
              {activeSlide.badge}
            </span>
            <h1 className="font-headline text-display-lg text-on-squid-ink text-balance">
              {activeSlide.headline}
            </h1>
            <p className="text-body-lg text-on-footer-deep text-pretty">
              {activeSlide.subtext}
            </p>
            <div className="pt-gutter-xs flex items-center gap-4">
              <button
                type="button"
                onClick={() =>
                  navigate('search', { query: activeSlide.targetQuery, department: activeSlide.targetDept })
                }
                className="inline-flex items-center rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-lg px-6 py-2 cursor-pointer transition-colors duration-state-change"
              >
                {activeSlide.ctaLabel}
              </button>
              <div className="flex items-center gap-1.5" aria-label="Banner slide selector">
                {HERO_SLIDES.map((s, idx) => (
                  <button
                    key={s.badge}
                    type="button"
                    aria-label={`Slide ${idx + 1}`}
                    onClick={() => setSlideIdx(idx)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === slideIdx ? 'w-6 bg-amazon-orange' : 'w-2 bg-on-squid-ink/45 hover:bg-on-squid-ink/80'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Mobile Hero Content */}
          <div className="md:hidden px-gutter-lg max-w-[240px] flex flex-col gap-1.5">
            <span className="w-fit rounded-xs bg-deal-red text-on-deal-red px-1.5 py-0.5 font-label text-label-sm">
              Top Deals
            </span>
            <h1 className="font-headline text-display-lg-mobile text-on-squid-ink leading-tight">
              Up to 60% off Electronics
            </h1>
            <button
              type="button"
              onClick={() => navigate('search', { query: 'wireless headphones', department: 'Electronics' })}
              className="text-label-sm text-search-amber font-semibold text-left cursor-pointer"
            >
              Shop now ›
            </button>
          </div>
        </div>

        {/* Desktop Carousel Controls */}
        <button
          type="button"
          aria-label="Previous banner"
          onClick={() => setSlideIdx((prev) => (prev === 0 ? HERO_SLIDES.length - 1 : prev - 1))}
          className="hidden md:flex absolute left-2 top-1/3 -translate-y-1/2 w-10 h-16 items-center justify-center rounded-xs text-on-squid-ink/80 hover:text-on-squid-ink hover:border hover:border-on-squid-ink/60 cursor-pointer"
        >
          <span className="material-symbols-outlined text-display-lg" aria-hidden="true">chevron_left</span>
        </button>
        <button
          type="button"
          aria-label="Next banner"
          onClick={() => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
          className="hidden md:flex absolute right-2 top-1/3 -translate-y-1/2 w-10 h-16 items-center justify-center rounded-xs text-on-squid-ink/80 hover:text-on-squid-ink hover:border hover:border-on-squid-ink/60 cursor-pointer"
        >
          <span className="material-symbols-outlined text-display-lg" aria-hidden="true">chevron_right</span>
        </button>

        {/* Bottom fade into canvas */}
        <div className="hidden md:block absolute bottom-0 inset-x-0 h-20 bg-gradient-to-t from-light-surface-canvas to-transparent pointer-events-none" />
      </section>

      {/* Overlapping 4-Column Bento Grid (Desktop) */}
      <section className="hidden md:grid relative z-10 -mt-12 px-page-margin grid-cols-2 lg:grid-cols-4 gap-gutter-xl items-stretch">
        {/* Bento Card 1 */}
        <article className="bg-light-surface text-light-on-surface p-gutter-xl flex flex-col justify-between gap-gutter-md h-full">
          <div className="flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Up to 60% off | Electronics &amp; Audio
            </h2>
            <div className="grid grid-cols-2 gap-gutter-md">
              <button
                type="button"
                onClick={() => navigate('product', { productId: 'sony-wh1000xm5' })}
                className="flex flex-col gap-1 group text-left cursor-pointer"
              >
                <div className="bg-light-surface-subtle aspect-square p-2 flex items-center justify-center overflow-hidden">
                  <ProductImage src={IMAGES.sonyHeadphones} alt="Wireless headphones" />
                </div>
                <span className="text-body-sm text-light-on-surface group-hover:text-link-hover">
                  Noise cancelling
                </span>
              </button>
              <button
                type="button"
                onClick={() => navigate('product', { productId: 'amazfit-smartwatch' })}
                className="flex flex-col gap-1 group text-left cursor-pointer"
              >
                <div className="bg-light-surface-subtle aspect-square p-2 flex items-center justify-center overflow-hidden">
                  <ProductImage src={IMAGES.smartwatch} alt="Smartwatch" />
                </div>
                <span className="text-body-sm text-light-on-surface group-hover:text-link-hover">
                  Smartwatches
                </span>
              </button>
              <button
                type="button"
                onClick={() => navigate('product', { productId: 'echo-dot-5th-gen' })}
                className="flex flex-col gap-1 group text-left cursor-pointer"
              >
                <div className="bg-light-surface-subtle aspect-square p-2 flex items-center justify-center overflow-hidden">
                  <ProductImage src={IMAGES.echoDot} alt="Smart speaker" />
                </div>
                <span className="text-body-sm text-light-on-surface group-hover:text-link-hover">
                  Smart speakers
                </span>
              </button>
              <button
                type="button"
                onClick={() => navigate('product', { productId: 'macbook-air-m3' })}
                className="flex flex-col gap-1 group text-left cursor-pointer"
              >
                <div className="bg-light-surface-subtle aspect-square p-2 flex items-center justify-center overflow-hidden">
                  <ProductImage src={IMAGES.macbookAir} alt="Laptops" />
                </div>
                <span className="text-body-sm text-light-on-surface group-hover:text-link-hover">
                  Ultrathin laptops
                </span>
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('search', { query: '', department: 'Electronics' })}
            className="text-body-sm text-link-teal hover:text-link-hover text-left cursor-pointer"
          >
            See all offers
          </button>
        </article>

        {/* Bento Card 2 */}
        <article className="bg-light-surface text-light-on-surface p-gutter-xl flex flex-col justify-between gap-gutter-md h-full">
          <div className="flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Appliances for your home | Up to 55% off
            </h2>
            <div className="grid grid-cols-2 gap-gutter-md">
              <button
                type="button"
                onClick={() => navigate('product', { productId: 'philips-air-fryer' })}
                className="flex flex-col gap-1 group text-left cursor-pointer"
              >
                <div className="bg-light-surface-subtle aspect-square p-2 flex items-center justify-center overflow-hidden">
                  <ProductImage src={IMAGES.airFryer} alt="Digital air fryer" />
                </div>
                <span className="text-body-sm text-light-on-surface group-hover:text-link-hover">Air fryers</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('product', { productId: 'bosch-mixer-grinder' })}
                className="flex flex-col gap-1 group text-left cursor-pointer"
              >
                <div className="bg-light-surface-subtle aspect-square p-2 flex items-center justify-center overflow-hidden">
                  <ProductImage src={IMAGES.mixerGrinder} alt="Mixer grinder" />
                </div>
                <span className="text-body-sm text-light-on-surface group-hover:text-link-hover">
                  Mixer grinders
                </span>
              </button>
              <button
                type="button"
                onClick={() => navigate('product', { productId: 'echo-dot-5th-gen' })}
                className="flex flex-col gap-1 group text-left cursor-pointer"
              >
                <div className="bg-light-surface-subtle aspect-square p-2 flex items-center justify-center overflow-hidden">
                  <ProductImage src={IMAGES.echoDot} alt="Smart home hub" />
                </div>
                <span className="text-body-sm text-light-on-surface group-hover:text-link-hover">Smart home</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('product', { productId: 'amazfit-smartwatch' })}
                className="flex flex-col gap-1 group text-left cursor-pointer"
              >
                <div className="bg-light-surface-subtle aspect-square p-2 flex items-center justify-center overflow-hidden">
                  <ProductImage src={IMAGES.smartwatch} alt="Fitness trackers" />
                </div>
                <span className="text-body-sm text-light-on-surface group-hover:text-link-hover">Home fitness</span>
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('search', { query: '', department: 'Home & Kitchen' })}
            className="text-body-sm text-link-teal hover:text-link-hover text-left cursor-pointer"
          >
            See more
          </button>
        </article>

        {/* Bento Card 3 */}
        <article className="bg-light-surface text-light-on-surface p-gutter-xl flex flex-col justify-between gap-gutter-md h-full">
          <div className="flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Flagship Smartphones &amp; Accessories
            </h2>
            <button
              type="button"
              onClick={() => navigate('product', { productId: 'iphone-16-pro' })}
              className="bg-light-surface-subtle aspect-square p-4 flex items-center justify-center overflow-hidden cursor-pointer"
            >
              <ProductImage src={IMAGES.iphonePro} alt="iPhone 16 Pro Titanium" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => navigate('search', { query: '', department: 'Mobiles' })}
            className="text-body-sm text-link-teal hover:text-link-hover font-medium text-left cursor-pointer"
          >
            Shop flagship mobiles
          </button>
        </article>

        {/* Bento Card 4: Sign in + Prime Promo */}
        <div className="flex flex-col gap-gutter-xl h-full">
          <article className="bg-light-surface text-light-on-surface p-gutter-xl flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              {isSignedIn ? `Welcome back, ${userName}` : 'Sign in for your best experience'}
            </h2>
            {isSignedIn ? (
              <button
                type="button"
                onClick={() => navigate('orders')}
                className="w-full inline-flex items-center justify-center rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-md px-4 py-2 shadow-sm transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                View your orders
              </button>
            ) : (
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => navigate('signin')}
                  className="w-full inline-flex items-center justify-center rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-md px-4 py-2 shadow-sm transition-colors duration-state-change ease-state-change cursor-pointer"
                >
                  Sign in securely
                </button>
                <p className="text-body-sm text-light-on-surface-muted text-center">
                  New customer?{' '}
                  <button
                    type="button"
                    onClick={() => navigate('signup')}
                    className="text-link-teal hover:text-link-hover hover:underline cursor-pointer"
                  >
                    Start here.
                  </button>
                </p>
              </div>
            )}
          </article>

          <article className="bg-light-surface text-light-on-surface p-gutter-xl flex-1 flex flex-col justify-between gap-gutter-sm">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-prime-blue font-semibold">amazon prime</span>
              <h3 className="font-title text-title-md text-light-on-surface">
                FREE Same-Day &amp; 1-Day Delivery on over 40 Lakh items
              </h3>
            </div>
            <button
              type="button"
              onClick={() => navigate('product', { productId: 'running-shoes-prime' })}
              className="bg-light-surface-subtle p-3 flex items-center justify-center cursor-pointer"
            >
              <ProductImage src={IMAGES.runningShoes} alt="Athletic running shoes" className="h-28 object-contain" />
            </button>
            <button
              type="button"
              onClick={joinPrime}
              className="text-body-sm text-link-teal hover:text-link-hover font-medium text-left cursor-pointer"
            >
              {isPrimeMember ? 'Prime Active · Explore benefits' : 'Join Prime at ₹299/month'}
            </button>
          </article>
        </div>
      </section>

      {/* Mobile Content Stack (faithful to Mobile Homepage) */}
      <div className="md:hidden flex flex-col gap-gutter-md mt-gutter-md">
        <section className="bg-light-surface p-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Up to 60% off | Audio &amp; Tech
          </h2>
          <div className="grid grid-cols-2 gap-gutter-md">
            <button
              type="button"
              onClick={() => navigate('product', { productId: 'sony-wh1000xm5' })}
              className="flex flex-col gap-1 text-left cursor-pointer"
            >
              <div className="bg-light-surface-subtle aspect-square p-2 flex items-center justify-center">
                <ProductImage src={IMAGES.sonyHeadphones} alt="Headphones" />
              </div>
              <span className="text-body-sm text-light-on-surface">Headphones</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('product', { productId: 'amazfit-smartwatch' })}
              className="flex flex-col gap-1 text-left cursor-pointer"
            >
              <div className="bg-light-surface-subtle aspect-square p-2 flex items-center justify-center">
                <ProductImage src={IMAGES.smartwatch} alt="Smartwatches" />
              </div>
              <span className="text-body-sm text-light-on-surface">Smartwatches</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('product', { productId: 'echo-dot-5th-gen' })}
              className="flex flex-col gap-1 text-left cursor-pointer"
            >
              <div className="bg-light-surface-subtle aspect-square p-2 flex items-center justify-center">
                <ProductImage src={IMAGES.echoDot} alt="Smart speakers" />
              </div>
              <span className="text-body-sm text-light-on-surface">Smart speakers</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('product', { productId: 'macbook-air-m3' })}
              className="flex flex-col gap-1 text-left cursor-pointer"
            >
              <div className="bg-light-surface-subtle aspect-square p-2 flex items-center justify-center">
                <ProductImage src={IMAGES.macbookAir} alt="Laptops" />
              </div>
              <span className="text-body-sm text-light-on-surface">Laptops</span>
            </button>
          </div>
          <button
            type="button"
            onClick={() => navigate('search', { query: '', department: 'Electronics' })}
            className="text-body-sm text-link-teal text-left cursor-pointer"
          >
            See all offers
          </button>
        </section>

        <section className="bg-light-surface p-gutter-lg flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-md text-light-on-surface">
            {isSignedIn ? `Welcome back, ${userName}` : 'Sign in for the best experience'}
          </h2>
          <button
            type="button"
            onClick={() => (isSignedIn ? navigate('orders') : navigate('signin'))}
            className="w-full rounded-full bg-cta-yellow text-on-cta-yellow font-label text-label-md py-2 cursor-pointer"
          >
            {isSignedIn ? 'Your Orders' : 'Sign in securely'}
          </button>
          {!isSignedIn && (
            <button
              type="button"
              onClick={() => navigate('signup')}
              className="text-body-sm text-link-teal hover:underline text-left cursor-pointer"
            >
              Create an account
            </button>
          )}
        </section>

        <section className="bg-light-surface p-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-light-on-surface">Deals for you</h2>
          <div className="grid grid-cols-2 gap-gutter-md">
            {[
              { id: 'philips-air-fryer', image: IMAGES.airFryer, alt: 'Air Fryer', badge: '35% off', title: 'Philips Air Fryer', price: '₹7,799' },
              { id: 'iphone-16-pro', image: IMAGES.iphonePro, alt: 'iPhone 16 Pro', badge: 'Top Deal', title: 'iPhone 16 Pro', price: '₹1,29,900' },
            ].map((deal) => (
              <article key={deal.id} className="border border-light-outline rounded-sm p-2.5 flex flex-col justify-between gap-2">
                <button
                  type="button"
                  onClick={() => navigate('product', { productId: deal.id })}
                  className="flex flex-col gap-1 text-left cursor-pointer"
                >
                  <ProductImage src={deal.image} alt={deal.alt} className="h-28 object-contain mx-auto" />
                  <span className="w-fit rounded-xs bg-deal-red text-on-deal-red px-1.5 py-0.5 text-label-sm">
                    {deal.badge}
                  </span>
                  <span className="text-body-sm text-light-on-surface line-clamp-1">{deal.title}</span>
                  <span className="font-title text-title-sm tabular-nums">{deal.price}</span>
                </button>
                <div className="flex flex-col gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => addToCart(deal.id, 1)}
                    className="w-full rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-sm py-1.5 cursor-pointer"
                  >
                    Add to Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => buyNow(deal.id, 1)}
                    className="w-full rounded-full bg-cta-orange hover:opacity-90 text-on-cta-orange font-label text-label-sm py-1.5 cursor-pointer"
                  >
                    Buy Now
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      {/* Today's Deals Strip (Desktop) */}
      <section className="hidden md:block mt-section px-page-margin">
        <div className="bg-light-surface p-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex items-baseline justify-between gap-gutter-md">
            <div className="flex items-baseline gap-gutter-md">
              <h2 className="font-headline text-headline-md text-light-on-surface">Today&apos;s Deals</h2>
              <button
                type="button"
                onClick={() => navigate('search', { query: '', department: 'All' })}
                className="text-body-sm text-link-teal hover:text-link-hover font-medium cursor-pointer"
              >
                See all deals
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-gutter-lg items-stretch">
            {TODAYS_DEALS.map((deal) => (
              <article
                key={deal.id}
                className="flex flex-col justify-between gap-gutter-sm p-gutter-sm border border-transparent hover:border-light-outline hover:bg-light-surface-subtle/60 rounded-sm transition-colors duration-state-change"
              >
                <button
                  type="button"
                  onClick={() => navigate('product', { productId: deal.id })}
                  className="flex flex-col gap-gutter-sm text-left cursor-pointer"
                >
                  <div className="bg-light-surface-subtle aspect-square p-3 flex items-center justify-center w-full">
                    <ProductImage src={deal.image} alt={deal.alt} />
                  </div>
                  <div className="flex items-center gap-gutter-xs">
                    <span className="rounded-xs bg-deal-red text-on-deal-red px-1.5 py-0.5 font-label text-label-sm tabular-nums">
                      {deal.badge}
                    </span>
                    <span className="font-label text-label-sm text-deal-red font-semibold">Limited time deal</span>
                  </div>
                  <p className="font-title text-title-sm text-light-on-surface line-clamp-2 hover:text-link-hover">
                    {deal.title}
                  </p>
                  <p className="font-title text-title-md text-light-on-surface tabular-nums">{deal.price}</p>
                </button>
                <div className="flex flex-col gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => addToCart(deal.id, 1)}
                    className="w-full rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-sm py-1.5 cursor-pointer transition-colors duration-state-change"
                  >
                    Add to Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => buyNow(deal.id, 1)}
                    className="w-full rounded-full bg-cta-orange hover:opacity-90 text-on-cta-orange font-label text-label-sm py-1.5 cursor-pointer transition-opacity duration-state-change"
                  >
                    Buy Now
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Newly Added Store Products (published by Admin) */}
      {adminNewArrivals.length > 0 && (
        <section className="mt-gutter-md md:mt-section px-0 md:px-page-margin">
          <div className="bg-light-surface p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg">
            <div className="flex flex-wrap items-baseline justify-between gap-gutter-md">
              <div className="flex items-baseline gap-gutter-md">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Just Launched · New Store Arrivals
                </h2>
                <button
                  type="button"
                  onClick={() => navigate('search', { query: '', department: 'All' })}
                  className="text-body-sm text-link-teal hover:text-link-hover font-medium cursor-pointer"
                >
                  Explore all {products.length} items
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-gutter-lg items-stretch">
              {adminNewArrivals.slice(0, 5).map((item) => (
                <article
                  key={item.id}
                  className="border border-light-outline rounded-sm p-gutter-sm flex flex-col justify-between gap-gutter-sm hover:bg-light-surface-subtle/60 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => navigate('product', { productId: item.id })}
                    className="flex flex-col gap-gutter-xs text-left cursor-pointer"
                  >
                    <div className="bg-light-surface-subtle aspect-square p-2 flex items-center justify-center w-full overflow-hidden">
                      <ProductImage src={item.image} alt={item.shortTitle} />
                    </div>
                    <div className="flex items-center gap-1.5 pt-1">
                      <span className="rounded-xs bg-amazon-orange text-squid-ink px-1.5 py-0.5 font-label text-label-sm">
                        New
                      </span>
                      <span className="text-label-sm text-light-on-surface-muted truncate">{item.brand}</span>
                    </div>
                    <p className="font-title text-title-sm text-light-on-surface line-clamp-2 hover:text-link-hover">
                      {item.shortTitle}
                    </p>
                    <div className="flex items-baseline gap-1.5 tabular-nums">
                      <span className="font-headline text-title-md text-light-on-surface">{formatINR(item.price)}</span>
                      {item.mrp > item.price && (
                        <span className="text-body-sm text-light-on-surface-muted line-through">
                          {formatINR(item.mrp)}
                        </span>
                      )}
                    </div>
                  </button>
                  <div className="flex flex-col gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => addToCart(item.id, 1)}
                      className="w-full rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-sm py-1.5 cursor-pointer"
                    >
                      Add to Cart
                    </button>
                    <button
                      type="button"
                      onClick={() => buyNow(item.id, 1)}
                      className="w-full rounded-full bg-cta-orange hover:opacity-90 text-on-cta-orange font-label text-label-sm py-1.5 cursor-pointer"
                    >
                      Buy Now
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Trending Dresses & Ethnic Wear Showcase */}
      <section className="mt-gutter-md md:mt-section px-0 md:px-page-margin">
        <div className="bg-light-surface p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex flex-wrap items-baseline justify-between gap-gutter-md">
            <div className="flex items-baseline gap-gutter-md">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Trending Dresses &amp; Ethnic Wear
              </h2>
              <button
                type="button"
                onClick={() => navigate('search', { query: 'women dress', department: 'Fashion' })}
                className="text-body-sm text-link-teal hover:text-link-hover font-medium cursor-pointer"
              >
                See all {womensDressCount} women&apos;s dresses
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-gutter-lg items-stretch">
            {trendingDresses.map((dress) => (
              <article
                key={dress.id}
                className="border border-light-outline rounded-sm p-gutter-sm flex flex-col justify-between gap-gutter-sm hover:bg-light-surface-subtle/60 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => navigate('product', { productId: dress.id })}
                  className="flex flex-col gap-gutter-xs text-left cursor-pointer"
                >
                  <div className="bg-light-surface-subtle aspect-square p-2 flex items-center justify-center w-full overflow-hidden">
                    <ProductImage src={dress.image} alt={dress.shortTitle} />
                  </div>
                  <div className="flex items-center gap-1.5 pt-1">
                    <span className="rounded-xs bg-deal-red text-on-deal-red px-1.5 py-0.5 font-label text-label-sm tabular-nums">
                      {dress.discountPercent}% off
                    </span>
                    <span className="text-label-sm text-light-on-surface-muted truncate">{dress.brand}</span>
                  </div>
                  <p className="font-title text-title-sm text-light-on-surface line-clamp-2 hover:text-link-hover">
                    {dress.shortTitle}
                  </p>
                  <div className="flex items-baseline gap-1.5 tabular-nums">
                    <span className="font-headline text-title-md text-light-on-surface">{formatINR(dress.price)}</span>
                    <span className="text-body-sm text-light-on-surface-muted line-through">
                      {formatINR(dress.mrp)}
                    </span>
                  </div>
                </button>
                <div className="flex flex-col gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => addToCart(dress.id, 1)}
                    className="w-full rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-sm py-1.5 cursor-pointer transition-colors duration-state-change"
                  >
                    Add to Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => buyNow(dress.id, 1)}
                    className="w-full rounded-full bg-cta-orange hover:opacity-90 text-on-cta-orange font-label text-label-sm py-1.5 cursor-pointer transition-opacity duration-state-change"
                  >
                    Buy Now
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Men's Dresses, Kurtas & Suits Showcase */}
      <section className="mt-gutter-md md:mt-section px-0 md:px-page-margin">
        <div className="bg-light-surface p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex flex-wrap items-baseline justify-between gap-gutter-md">
            <div className="flex items-baseline gap-gutter-md">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Men&apos;s Dresses, Kurtas &amp; Suits
              </h2>
              <button
                type="button"
                onClick={() => navigate('search', { query: 'men dress', department: 'Fashion' })}
                className="text-body-sm text-link-teal hover:text-link-hover font-medium cursor-pointer"
              >
                See all {mensDressCount} men&apos;s dresses
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-gutter-lg items-stretch">
            {mensDresses.map((outfit) => (
              <article
                key={outfit.id}
                className="border border-light-outline rounded-sm p-gutter-sm flex flex-col justify-between gap-gutter-sm hover:bg-light-surface-subtle/60 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => navigate('product', { productId: outfit.id })}
                  className="flex flex-col gap-gutter-xs text-left cursor-pointer"
                >
                  <div className="bg-light-surface-subtle aspect-square p-2 flex items-center justify-center w-full overflow-hidden">
                    <ProductImage src={outfit.image} alt={outfit.shortTitle} />
                  </div>
                  <div className="flex items-center gap-1.5 pt-1">
                    <span className="rounded-xs bg-deal-red text-on-deal-red px-1.5 py-0.5 font-label text-label-sm tabular-nums">
                      {outfit.discountPercent}% off
                    </span>
                    <span className="text-label-sm text-light-on-surface-muted truncate">{outfit.brand}</span>
                  </div>
                  <p className="font-title text-title-sm text-light-on-surface line-clamp-2 hover:text-link-hover">
                    {outfit.shortTitle}
                  </p>
                  <div className="flex items-baseline gap-1.5 tabular-nums">
                    <span className="font-headline text-title-md text-light-on-surface">{formatINR(outfit.price)}</span>
                    <span className="text-body-sm text-light-on-surface-muted line-through">
                      {formatINR(outfit.mrp)}
                    </span>
                  </div>
                </button>
                <div className="flex flex-col gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => addToCart(outfit.id, 1)}
                    className="w-full rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-sm py-1.5 cursor-pointer transition-colors duration-state-change"
                  >
                    Add to Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => buyNow(outfit.id, 1)}
                    className="w-full rounded-full bg-cta-orange hover:opacity-90 text-on-cta-orange font-label text-label-sm py-1.5 cursor-pointer transition-opacity duration-state-change"
                  >
                    Buy Now
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Explore All Amazon Categories */}
      <section className="mt-gutter-md md:mt-section px-0 md:px-page-margin">
        <div className="bg-light-surface p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-md">
          <div className="flex items-baseline justify-between gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Shop by Category across Amazon.in
            </h2>
            <button
              type="button"
              onClick={() => navigate('search', { query: '', department: 'All' })}
              className="text-body-sm text-link-teal hover:text-link-hover font-medium cursor-pointer"
            >
              View all {products.length} items
            </button>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-gutter-md">
            {SHOP_CATEGORIES.map((cat) => (
              <button
                key={cat.label}
                type="button"
                onClick={() => navigate('search', { query: cat.query, department: cat.dept })}
                className="group flex flex-col items-center gap-2 p-2.5 rounded-sm border border-light-outline/70 hover:border-amazon-orange hover:bg-light-surface-subtle transition-colors cursor-pointer"
              >
                <div className="w-full aspect-square bg-light-surface-subtle p-2 flex items-center justify-center rounded-xs overflow-hidden">
                  <ProductImage src={cat.image} alt={cat.label} />
                </div>
                <span className="font-title text-label-md text-light-on-surface group-hover:text-link-hover text-center">
                  {cat.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Bestsellers Quick-Add Showcase */}
      <section className="mt-gutter-md md:mt-section px-0 md:px-page-margin">
        <div className="bg-light-surface p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex items-baseline justify-between gap-gutter-md">
            <div className="flex items-baseline gap-gutter-md">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Bestsellers across India
              </h2>
              <button
                type="button"
                onClick={() => navigate('search', { query: '', department: 'All' })}
                className="text-body-sm text-link-teal hover:text-link-hover font-medium cursor-pointer"
              >
                Explore all
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
            {bestsellers.map((prod) => (
              <article
                key={prod.id}
                className="border border-light-outline rounded-sm p-gutter-md flex flex-col justify-between gap-gutter-sm hover:bg-light-surface-subtle/50 transition-colors"
              >
                <div className="flex flex-col gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => navigate('product', { productId: prod.id })}
                    className="bg-light-surface-subtle aspect-[4/3] p-4 flex items-center justify-center w-full cursor-pointer"
                  >
                    <ProductImage src={prod.image} alt={prod.shortTitle} />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('product', { productId: prod.id })}
                    className="text-left cursor-pointer"
                  >
                    <h3 className="font-title text-title-sm text-light-on-surface hover:text-link-hover line-clamp-2">
                      {prod.shortTitle}
                    </h3>
                  </button>
                  <div className="flex items-center gap-1 text-body-sm">
                    <span className="font-title text-light-on-surface tabular-nums">{prod.rating}</span>
                    <span
                      className="material-symbols-outlined text-title-sm text-amazon-orange"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                      aria-hidden="true"
                    >
                      star
                    </span>
                    <span className="text-light-on-surface-muted tabular-nums">
                      ({prod.reviewCount.toLocaleString('en-IN')})
                    </span>
                    <span aria-hidden="true" className="text-light-outline-strong">·</span>
                    <span className="text-prime-blue font-title">prime</span>
                  </div>
                </div>

                <div className="flex flex-col gap-2 pt-2 border-t border-light-outline/60">
                  <div className="flex items-baseline gap-2 tabular-nums">
                    <span className="font-headline text-title-md text-light-on-surface">
                      {formatINR(prod.price)}
                    </span>
                    {prod.mrp > prod.price && (
                      <span className="text-body-sm text-light-on-surface-muted line-through">
                        {formatINR(prod.mrp)}
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => addToCart(prod.id, 1)}
                      className="rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-sm px-3 py-1.5 whitespace-nowrap cursor-pointer transition-colors duration-state-change"
                    >
                      Add to Cart
                    </button>
                    <button
                      type="button"
                      onClick={() => buyNow(prod.id, 1)}
                      className="rounded-full bg-cta-orange hover:opacity-90 text-on-cta-orange font-label text-label-sm px-3 py-1.5 whitespace-nowrap cursor-pointer transition-opacity duration-state-change"
                    >
                      Buy Now
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
