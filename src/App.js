import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { CartProvider } from './CartContext';
import { AuthProvider } from './AuthContext';
import Navbar from './components/Navbar';
import Homepage from './components/pages/Homepage';
import Products from './components/pages/Products';
import Categories from './components/pages/Categories';
import DetailProduct from './components/DetailProduct';
import Footer from './components/Footer';
import BackToTop from './components/BackToTop';
import './App.css';
import Features from './components/Feature';
import Cart from './components/Cart';
import Checkout from './components/Checkout';
import OrderHistory from './components/OrderHistory';
import Login from './components/Auth/Login';
import Account from './components/Account';
import About from './components/About';
import Contactpage from './components/pages/Contactpage';

const SITE_ORIGIN = 'https://luckshop-kh.vercel.app';
const DEFAULT_DESCRIPTION =
  'LuckShop Cambodia ហាងលក់ទំនិញគ្រប់មុខគុណភាពខ្ពស់នៅកម្ពុជា។ កម្ម៉ង់ងាយស្រួល ទូទាត់រហ័សតាម Bakong KHQR និង ABA KHQR ដឹកជញ្ជូនរហ័សទាន់ចិត្ត។';

const ROUTE_META = {
  '/': {
    title: 'LuckShop — ហាងលក់ទំនិញគ្រប់មុខអនឡាញកម្ពុជា',
    description: DEFAULT_DESCRIPTION,
  },
  '/products': {
    title: 'មុខទំនិញទាំងអស់ | LuckShop',
    description: 'ទស្សនា និងស្វែងរកមុខទំនិញគ្រប់ប្រភេទរបស់ LuckShop Cambodia ជាមួយតម្លៃសមរម្យ និងទូទាត់ KHQR រហ័ស។',
  },
  '/categories': {
    title: 'ប្រភេទទំនិញទាំងអស់ | LuckShop',
    description: 'រុករកទំនិញតាមប្រភេទនីមួយៗរបស់ LuckShop — អេឡិចត្រូនិច សម្លៀកបំពាក់ ភេសជ្ជៈ និងទំនិញចម្រុះ។',
  },
  '/about': {
    title: 'អំពីយើង | LuckShop',
    description: 'ស្វែងយល់អំពី LuckShop Cambodia គុណភាពទំនិញ សេវាកម្មអតិថិជន និងការដឹកជញ្ជូនរហ័សទាន់ចិត្ត។',
  },
  '/features': {
    title: 'លក្ខណៈពិសេស | LuckShop',
    description: 'លក្ខណៈពិសេសនៃសេវាកម្ម LuckShop៖ ទំនិញគុណភាពពិត ទូទាត់ KHQR ងាយស្រួល និងតាមដានការដឹកជញ្ជូនច្បាស់លាស់។',
  },
  '/cart': {
    title: 'កន្ត្រកទំនិញ | LuckShop',
    description: DEFAULT_DESCRIPTION,
    robots: 'noindex, follow',
  },
  '/checkout': {
    title: 'ទូទាត់ប្រាក់ KHQR | LuckShop',
    description: DEFAULT_DESCRIPTION,
    robots: 'noindex, follow',
  },
  '/account/orders': {
    title: 'តាមដានការបញ្ជាទិញ | LuckShop',
    description: DEFAULT_DESCRIPTION,
    robots: 'noindex, follow',
  },
  '/contact': {
    title: 'ទំនាក់ទំនង | LuckShop',
    description: 'ទាក់ទងមកកាន់ LuckShop Cambodia សម្រាប់ព័ត៌មានបន្ថែម ការកម្ម៉ង់ទំនិញ និងសេវាជំនួយអតិថិជន។',
  },
  '/login': {
    title: 'ចូលគណនី | LuckShop',
    description: DEFAULT_DESCRIPTION,
    robots: 'noindex, follow',
  },
  '/register': {
    title: 'ចុះឈ្មោះ | LuckShop',
    description: DEFAULT_DESCRIPTION,
    robots: 'noindex, follow',
  },
  '/account': {
    title: 'គណនីរបស់ខ្ញុំ | LuckShop',
    description: DEFAULT_DESCRIPTION,
    robots: 'noindex, follow',
  },
};

function upsertHeadTag(selector, createTagName, attributes) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement(createTagName);
    document.head.appendChild(el);
  }
  Object.entries(attributes).forEach(([key, value]) => {
    el.setAttribute(key, value);
  });
}

function RouteTitleUpdater() {
  const { pathname } = useLocation();
  useEffect(() => {
    const isProductDetail = pathname.startsWith('/products/');
    const routeConfig = isProductDetail
      ? {
          title: 'ព័ត៌មានលម្អិតទំនិញ | LuckShop',
          description: 'មើលព័ត៌មានលម្អិត តម្លៃ និងកម្ម៉ង់ទំនិញពី LuckShop Cambodia តាម Bakong KHQR / ABA។',
        }
      : ROUTE_META[pathname] || {
          title: 'មិនមានទំព័រនេះទេ | LuckShop',
          description: DEFAULT_DESCRIPTION,
          robots: 'noindex, nofollow',
        };

    const normalizedPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
    const canonicalUrl = `${SITE_ORIGIN}${normalizedPath}`;

    document.title = routeConfig.title;
    upsertHeadTag('link[rel="canonical"]', 'link', { rel: 'canonical', href: canonicalUrl });
    upsertHeadTag('meta[name="description"]', 'meta', { name: 'description', content: routeConfig.description });
    upsertHeadTag('meta[name="robots"]', 'meta', { name: 'robots', content: routeConfig.robots || 'index, follow' });
    upsertHeadTag('meta[property="og:title"]', 'meta', { property: 'og:title', content: routeConfig.title });
    upsertHeadTag('meta[property="og:description"]', 'meta', { property: 'og:description', content: routeConfig.description });
    upsertHeadTag('meta[property="og:url"]', 'meta', { property: 'og:url', content: canonicalUrl });
  }, [pathname]);
  return null;
}

function NotFoundPage() {
  return (
    <section
      style={{
        minHeight: '65vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '3rem 1.5rem',
        color: '#f8fafc',
      }}
    >
      <div style={{ fontSize: '4rem', fontWeight: 800, color: '#ff6b35', lineHeight: 1 }}>404</div>
      <h1 style={{ fontSize: '1.6rem', fontWeight: 700, margin: '0.75rem 0 0.5rem' }}>
        រកមិនឃើញទំព័រនេះទេ
      </h1>
      <p style={{ color: '#94a3b8', maxWidth: '420px', marginBottom: '1.5rem' }}>
        ទំព័រដែលអ្នកកំពុងស្វែងរកមិនមាន ឬត្រូវបានផ្លាស់ប្តូរទីតាំង។
      </p>
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <Link
          to="/"
          style={{
            padding: '10px 20px',
            borderRadius: '10px',
            background: '#ff6b35',
            color: '#fff',
            fontWeight: 600,
            textDecoration: 'none',
          }}
        >
          ត្រឡប់ទៅទំព័រដើម
        </Link>
        <Link
          to="/products"
          style={{
            padding: '10px 20px',
            borderRadius: '10px',
            border: '1px solid rgba(255,255,255,0.2)',
            color: '#e2e8f0',
            fontWeight: 600,
            textDecoration: 'none',
          }}
        >
          មើលមុខទំនិញទាំងអស់
        </Link>
      </div>
    </section>
  );
}

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <RouteTitleUpdater />
          <div className="app">
            <Navbar />
            <div className="main-content">
              <Routes>
                <Route path="/" element={<Homepage />} />
                <Route path="/products" element={<Products />} />
                <Route path="/categories" element={<Categories />} />
                <Route path="/about" element={<About />} />
                <Route path="/products/:id" element={<DetailProduct />} />
                <Route path="/features" element={<Features />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/account/orders" element={<OrderHistory />} />
                <Route path="/contact" element={<Contactpage />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Login />} />
                <Route path="/account" element={<Account />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </div>
            <Footer />
            <BackToTop />
          </div>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
