import React, { useState, useEffect, useRef } from 'react';
import './styles/Hero.css';
import { useNavigate } from 'react-router-dom';
import { KhmerDivider, KhmerCorner, KhmerTevada, KhmerPhkaChan } from './KhmerOrnament';
import { API_BASE_URL as API_URL } from '../config/api';

const resolveHeroMedia = (raw, baseUrl, autoplayMuted = true) => {
  if (!raw || typeof raw !== 'string') {
    return { type: 'image', src: '/logo512.png' };
  }

  let val = raw.trim();
  const iframeSrcMatch = val.match(/<iframe[^>]+src=["']([^"']+)["']/i);
  if (iframeSrcMatch && iframeSrcMatch[1]) {
    val = iframeSrcMatch[1].replace(/&amp;/g, '&').trim();
  }

  if (!val) {
    return { type: 'image', src: '/logo512.png' };
  }

  if (val.startsWith('//')) {
    val = `https:${val}`;
  } else if (!/^https?:\/\//i.test(val) && !val.startsWith('/')) {
    val = `${baseUrl}${val.replace(/^\/+/, '')}`;
  }

  // Direct video files (.mp4, .webm, .mov, .m4v, .ogv) or Cloudinary video URLs
  if (/\.(mp4|webm|mov|m4v|ogv)(\?.*|#.*)?$/i.test(val) || /\/video\/upload\//i.test(val)) {
    return { type: 'video', src: val };
  }

  // YouTube (watch, youtu.be, shorts, embed)
  const ytMatch = val.match(/(?:youtube\.com\/(?:watch\?.*?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i);
  if (ytMatch && ytMatch[1]) {
    const id = ytMatch[1];
    const autoParams = autoplayMuted ? `autoplay=1&mute=1&loop=1&playlist=${id}` : 'autoplay=0';
    return {
      type: 'iframe',
      src: `https://www.youtube.com/embed/${id}?${autoParams}&playsinline=1&rel=0&modestbranding=1`,
    };
  }

  // Vimeo
  const vimeoMatch = val.match(/(?:player\.)?vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vimeoMatch && vimeoMatch[1]) {
    return {
      type: 'iframe',
      src: `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1&muted=1&loop=1&background=1`,
    };
  }

  // TikTok
  const tiktokMatch = val.match(/tiktok\.com\/(?:@[^/]+\/video|embed\/v2)\/(\d+)/i);
  if (tiktokMatch && tiktokMatch[1]) {
    return {
      type: 'iframe',
      src: `https://www.tiktok.com/embed/v2/${tiktokMatch[1]}`,
    };
  }

  // Pinterest Pin URL or Official Embed Widget
  const pinMatch = val.match(/(?:pinterest\.[a-z.]+\/pin\/|assets\.pinterest\.com\/ext\/embed\.html\?[^#]*id=)(\d+)/i);
  if (pinMatch && pinMatch[1]) {
    return {
      type: 'iframe',
      src: `https://assets.pinterest.com/ext/embed.html?id=${pinMatch[1]}`,
    };
  }

  // Google Drive video preview
  const driveMatch = val.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([A-Za-z0-9_-]+)/i);
  if (driveMatch && driveMatch[1]) {
    return {
      type: 'iframe',
      src: `https://drive.google.com/file/d/${driveMatch[1]}/preview`,
    };
  }

  // Facebook video URL
  if (/facebook\.com\/.*\/videos\/|fb\.watch\//i.test(val) && !/facebook\.com\/plugins\/video\.php/i.test(val)) {
    return {
      type: 'iframe',
      src: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(val)}&show_text=false&autoplay=1&mute=1`,
    };
  }

  // Any explicit embed/player URL
  if (/\/embed\b|player\.|facebook\.com\/plugins\/video\.php/i.test(val)) {
    return { type: 'iframe', src: val };
  }

  return { type: 'image', src: val };
};

const Hero = () => {
  const navigate = useNavigate();
  const [heroData, setHeroData] = useState(null);
  const [isVideoMuted, setIsVideoMuted] = useState(true);
  const mainVideoRef = useRef(null);

  useEffect(() => {
    const fetchHeroData = async () => {
      try {
        const response = await fetch(`${API_URL}/api/slide-heroes`);
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const result = await response.json();
        if (result.status === 'success' && result.data.length > 0) {
          setHeroData(result.data[0]);
        }
      } catch (err) {
        console.error('Fetch Error:', err);
      }
    };

    fetchHeroData();
  }, []);

  const handleCategoryJump = (categoryKeyword) => {
    const productsElem = document.getElementById('products');
    if (productsElem) {
      window.dispatchEvent(new CustomEvent('filter-category', { detail: categoryKeyword }));
      productsElem.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate(`/products?category=${encodeURIComponent(categoryKeyword)}`);
    }
  };

  const baseUrl = `${API_URL}/storage/`;
  const mainMedia = resolveHeroMedia(heroData?.image1, baseUrl, true);
  const sideMedia1 = resolveHeroMedia(heroData?.image2, baseUrl, true);
  const sideMedia2 = resolveHeroMedia(heroData?.image3, baseUrl, true);

  const toggleMainVideoSound = (e) => {
    e.stopPropagation();
    const nextMuted = !isVideoMuted;
    setIsVideoMuted(nextMuted);
    if (mainVideoRef.current) {
      mainVideoRef.current.muted = nextMuted;
    }
  };

  const renderShowcaseMedia = (media, altText, isMain = false) => {
    if (media.type === 'iframe') {
      return (
        <div className="hero-product-image hero-iframe-container">
          <iframe
            src={media.src}
            title={altText}
            className={`hero-poster-iframe ${isMain ? '' : 'is-passive'}`}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
      );
    }

    if (media.type === 'video') {
      return (
        <>
          <video
            src={media.src}
            autoPlay
            muted
            loop
            playsInline
            aria-hidden="true"
            className="hero-poster-blur"
          />
          <div className="hero-product-glow"></div>
          <div className={isMain ? 'hero-product-image' : 'hero-product-image hero-side-media'}>
            <video
              ref={isMain ? mainVideoRef : null}
              src={media.src}
              className="hero-poster-video"
              autoPlay
              muted={isMain ? isVideoMuted : true}
              loop
              playsInline
              poster="/logo512.png"
            />
          </div>
          {isMain && (
            <button
              type="button"
              className="hero-video-sound-btn"
              onClick={toggleMainVideoSound}
              title={isVideoMuted ? 'បើកសំឡេងវីដេអូ' : 'បិទសំឡេងវីដេអូ'}
              aria-label={isVideoMuted ? 'បើកសំឡេងវីដេអូ' : 'បិទសំឡេងវីដេអូ'}
            >
              {isVideoMuted ? '🔇' : '🔊'}
            </button>
          )}
        </>
      );
    }

    return (
      <>
        <img
          src={media.src}
          alt=""
          aria-hidden="true"
          className="hero-poster-blur"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = '/logo512.png';
          }}
        />
        <div className={isMain ? 'hero-product-glow' : 'hero-product-glow small'}></div>
        <div className={isMain ? 'hero-product-image' : 'hero-product-image hero-side-media'}>
          <img
            src={media.src}
            alt={altText}
            className="hero-poster-img"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = '/logo512.png';
            }}
          />
        </div>
      </>
    );
  };

  return (
    <section className="hero-section khmer-bg-watermark">
      <div className="hero-grid-overlay"></div>
      <div className="hero-glow-orb hero-glow-1"></div>
      <div className="hero-glow-orb hero-glow-2"></div>

      <div className="hero-container">
        <div className="hero-content">
          <div className="hero-badge" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
            <KhmerTevada size={24} />
            <KhmerPhkaChan size={16} />
            <span>🛍️ ហាងលក់ទំនិញគ្រប់មុខតាមអនឡាញកម្ពុជា • គុណភាព &amp; តម្លៃសមរម្យ 🇰🇭</span>
            <KhmerPhkaChan size={16} />
          </div>
          <h1 className="hero-title">
            Luck<span className="hero-title-highlight">Shop</span>
            <span className="hero-title-accent">ទំនិញគ្រប់មុខ គុណភាពខ្ពស់ • ទូទាត់ KHQR &amp; ដឹកជញ្ជូនរហ័ស</span>
          </h1>
          <p className="hero-description">
            {heroData?.description && heroData.description.trim().length > 15
              ? heroData.description.trim()
              : 'សូមស្វាគមន៍មកកាន់ LuckShop! ទីផ្សារលក់ទំនិញគ្រប់ប្រភេទតាមអនឡាញ ងាយស្រួលជ្រើសរើស តម្លៃសមរម្យ ទូទាត់ងាយស្រួលតាម Bakong KHQR ឬ ABA KHQR ជាមួយការតាមដានដឹកជញ្ជូនច្បាស់លាស់ ៣ ដំណាក់កាល!'}
          </p>

          <KhmerDivider />

          {/* Quick Shop CTAs */}
          <div className="hero-cta-group">
            <button
              onClick={() => {
                const productsElem = document.getElementById('products');
                if (productsElem) {
                  productsElem.scrollIntoView({ behavior: 'smooth' });
                } else {
                  navigate('/products');
                }
              }}
              className="hero-cta-primary hero-btn-fresh"
            >
              <span className="cta-icon">🛍️</span>
              <span className="cta-text">ទស្សនាទំនិញទាំងអស់</span>
              <span className="cta-pulse"></span>
            </button>
            <button
              onClick={() => navigate('/products')}
              className="hero-cta-secondary hero-btn-cooked"
            >
              <span className="cta-icon">📦</span>
              <span className="cta-text">ប្រភេទទំនិញគ្រប់មុខ</span>
            </button>
            <button
              onClick={() => navigate('/account/orders')}
              className="hero-cta-kny"
              style={{
                background: 'linear-gradient(135deg, #0284c7 0%, #0ea5e9 100%)',
                color: '#fff',
                border: '1px solid rgba(125, 211, 252, 0.55)',
                fontWeight: 700,
                boxShadow: '0 4px 15px rgba(14, 165, 233, 0.35)'
              }}
            >
              <span className="cta-icon">🛵</span>
              <span className="cta-text">តាមដានការបញ្ជាទិញ</span>
            </button>
          </div>

          <div className="hero-features">
            <div className="hero-feature-item">
              <div className="feature-icon-container">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="hero-feature-icon"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <span>ដឹកជញ្ជូនរហ័សទាន់ចិត្ត</span>
            </div>
            <div className="hero-feature-item">
              <div className="feature-icon-container">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="hero-feature-icon"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                  />
                </svg>
              </div>
              <span>គុណភាពល្អ ១០០%</span>
            </div>
            <div className="hero-feature-item">
              <div className="feature-icon-container">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="hero-feature-icon"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                  />
                </svg>
              </div>
              <span>ទូទាត់ KHQR &amp; សុវត្ថិភាព</span>
            </div>
          </div>
        </div>

        <div className="hero-image-container">
          <div className="hero-product-showcase">
            {/* Main Showcase Item */}
            <div className="hero-product-item hero-product-main">
              <KhmerCorner position="top-left" />
              <KhmerCorner position="bottom-right" />
              {mainMedia.type !== 'iframe' && (
                <div className="hero-product-badge" style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}>
                  {mainMedia.type === 'video' ? '🎬 វីដេអូផលិតផលប្រចាំហាង' : '🌟 ទំនិញពេញនិយមប្រចាំហាង'}
                </div>
              )}
              <div className="hero-product-image-wrapper">
                {renderShowcaseMedia(mainMedia, 'LuckShop Featured', true)}
              </div>
              <div className="hero-product-info">
                <h3 className="hero-product-name">ទំនិញគុណភាពល្អ &amp; តម្លៃសមរម្យ</h3>
                <span className="hero-product-subtag">🛍️ លក់គ្រប់មុខ • ដឹកជញ្ជូនទូទាំងប្រទេស</span>
              </div>
            </div>

            {/* Secondary Showcase Card 1 */}
            <div
              className="hero-product-item hero-product-secondary hero-product-2"
              onClick={() => handleCategoryJump('all')}
              style={{ cursor: 'pointer' }}
              title="ចុចដើម្បីមើលមុខទំនិញទាំងអស់"
            >
              <div className="hero-subcard-badge fresh">🛍️ ទំនិញចម្រុះ</div>
              <div className="hero-product-image-wrapper">
                {renderShowcaseMedia(sideMedia1, 'LuckShop Products', false)}
              </div>
              <div className="hero-subcard-label">ជ្រើសរើសទំនិញគ្រប់ប្រភេទ</div>
            </div>

            {/* Secondary Showcase Card 2 */}
            <div
              className="hero-product-item hero-product-secondary hero-product-3"
              onClick={() => navigate('/checkout')}
              style={{ cursor: 'pointer' }}
              title="ទូទាត់ងាយស្រួលតាម KHQR"
            >
              <div className="hero-subcard-badge cooked">⚡ KHQR Pay</div>
              <div className="hero-product-image-wrapper">
                {renderShowcaseMedia(sideMedia2, 'KHQR Fast Payment', false)}
              </div>
              <div className="hero-subcard-label">Bakong &amp; ABA KHQR</div>
            </div>

            {/* Floating Icons */}
            <div className="hero-product-floating-elements">
              <div className="hero-floating-element hero-float-1">🛍️</div>
              <div className="hero-floating-element hero-float-2">📦</div>
              <div className="hero-floating-element hero-float-3">✨</div>
            </div>
          </div>

          <div className="hero-stats">
            <div className="hero-stat-item">
              <span className="hero-stat-number">១០០%</span>
              <span className="hero-stat-label">គុណភាពពិត</span>
            </div>
            <div className="hero-stat-item">
              <span className="hero-stat-number">១៥-២៥ នាទី</span>
              <span className="hero-stat-label">ដឹកជញ្ជូនរហ័ស</span>
            </div>
            <div className="hero-stat-item">
              <span className="hero-stat-number">៤.៩ ★</span>
              <span className="hero-stat-label">ការពេញចិត្តអតិថិជន</span>
            </div>
          </div>
        </div>
      </div>

      <div className="hero-shape-divider">
        <svg data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
          <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z" className="shape-fill"></path>
        </svg>
      </div>
    </section>
  );
};

export default Hero;
