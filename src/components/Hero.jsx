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

const IMAGE_SLIDE_DURATION_MS = 5000;
const IFRAME_SLIDE_DURATION_MS = 10000;

const SLOT_DEFAULTS = [
  {
    key: 'image1',
    videoBadge: '🎬 វីដេអូផលិតផលប្រចាំហាង',
    imageBadge: '🌟 ទំនិញពេញនិយមប្រចាំហាង',
    badgeTone: 'amber',
    title: 'ទំនិញគុណភាពល្អ & តម្លៃសមរម្យ',
    subtitle: '🛍️ លក់គ្រប់មុខ • ដឹកជញ្ជូនទូទាំងប្រទេស',
    thumbLabel: 'ពេញនិយម',
    actionType: 'scrollProducts',
  },
  {
    key: 'image2',
    videoBadge: '🛍️ វីដេអូទំនិញចម្រុះ',
    imageBadge: '🛍️ ទំនិញចម្រុះ',
    badgeTone: 'emerald',
    title: 'ជ្រើសរើសទំនិញគ្រប់ប្រភេទ',
    subtitle: '✨ មើលទំនិញថ្មីៗ និងប្រូម៉ូសិនពិសេស',
    thumbLabel: 'ទំនិញចម្រុះ',
    actionType: 'categoryAll',
  },
  {
    key: 'image3',
    videoBadge: '⚡ វីដេអូសេវា KHQR Pay',
    imageBadge: '⚡ KHQR Pay',
    badgeTone: 'orange',
    title: 'Bakong & ABA KHQR',
    subtitle: '💳 ទូទាត់រហ័ស សុវត្ថិភាព ២៤ ម៉ោង',
    thumbLabel: 'KHQR Pay',
    actionType: 'checkout',
  },
];

const Hero = () => {
  const navigate = useNavigate();
  const [heroList, setHeroList] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isVideoMuted, setIsVideoMuted] = useState(true);
  const [videoProgress, setVideoProgress] = useState(0);
  const videoRefs = useRef([]);

  useEffect(() => {
    const fetchHeroData = async () => {
      try {
        const response = await fetch(`${API_URL}/api/slide-heroes`);
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const result = await response.json();
        if (result.status === 'success' && Array.isArray(result.data) && result.data.length > 0) {
          setHeroList(result.data);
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
  const primaryHero = heroList[0] || null;

  // Build ordered showcase slides across image1/image2/image3 of active backend hero entries
  const showcaseSlides = React.useMemo(() => {
    const items = [];
    const sourceRows = heroList.length > 0 ? heroList : [{}];

    sourceRows.forEach((row, rowIdx) => {
      SLOT_DEFAULTS.forEach((slotMeta, slotIdx) => {
        const rawValue = row?.[slotMeta.key];
        if (rowIdx > 0 && (!rawValue || !String(rawValue).trim())) {
          return;
        }
        if (rowIdx === 0 && heroList.length > 0 && (!rawValue || !String(rawValue).trim()) && slotIdx > 0) {
          return;
        }

        const media = resolveHeroMedia(rawValue, baseUrl, true);
        const slidePrefix = heroList.length > 1 ? `Slide ${rowIdx + 1} • ` : '';
        items.push({
          id: `${row?.id || 'default'}-${slotMeta.key}-${items.length}`,
          media,
          badge: media.type === 'video' ? slotMeta.videoBadge : slotMeta.imageBadge,
          badgeTone: slotMeta.badgeTone,
          title: slotMeta.title,
          subtitle: `${slidePrefix}${slotMeta.subtitle}`,
          thumbLabel: heroList.length > 1 ? `${slotMeta.thumbLabel} ${rowIdx + 1}` : slotMeta.thumbLabel,
          actionType: slotMeta.actionType,
        });
      });
    });

    if (items.length === 0) {
      items.push({
        id: 'fallback-slide-0',
        media: { type: 'image', src: '/logo512.png' },
        badge: SLOT_DEFAULTS[0].imageBadge,
        badgeTone: SLOT_DEFAULTS[0].badgeTone,
        title: SLOT_DEFAULTS[0].title,
        subtitle: SLOT_DEFAULTS[0].subtitle,
        thumbLabel: SLOT_DEFAULTS[0].thumbLabel,
        actionType: 'scrollProducts',
      });
    }

    return items;
  }, [heroList, baseUrl]);

  const totalSlides = showcaseSlides.length;
  const safeActiveIndex = totalSlides > 0 ? activeIndex % totalSlides : 0;
  const activeSlide = showcaseSlides[safeActiveIndex] || showcaseSlides[0];

  const goToNextSlide = React.useCallback(() => {
    if (totalSlides <= 1) return;
    setVideoProgress(0);
    setActiveIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const goToPrevSlide = React.useCallback(() => {
    if (totalSlides <= 1) return;
    setVideoProgress(0);
    setActiveIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  const selectSlide = (idx) => {
    if (idx === safeActiveIndex) return;
    setVideoProgress(0);
    setActiveIndex(idx);
  };

  // Keep only the active slide's video playing from the start; pause inactive videos
  useEffect(() => {
    videoRefs.current.forEach((videoEl, idx) => {
      if (!videoEl) return;
      if (idx === safeActiveIndex) {
        videoEl.currentTime = 0;
        videoEl.muted = isVideoMuted;
        const playPromise = videoEl.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            videoEl.muted = true;
            setIsVideoMuted(true);
            videoEl.play().catch(() => {});
          });
        }
      } else {
        videoEl.pause();
        videoEl.currentTime = 0;
      }
    });
  }, [safeActiveIndex, totalSlides]); // eslint-disable-line react-hooks/exhaustive-deps

  // Sync mute state cleanly to active video element
  useEffect(() => {
    const activeVideo = videoRefs.current[safeActiveIndex];
    if (activeVideo) {
      activeVideo.muted = isVideoMuted;
    }
  }, [isVideoMuted, safeActiveIndex]);

  // Auto-advance timer for image & iframe slides (video slides advance cleanly onEnded)
  useEffect(() => {
    if (totalSlides <= 1 || !activeSlide) return undefined;
    if (activeSlide.media.type === 'video') {
      // Safety fallback in case an external video exceeds 45s or stalls before firing onEnded
      const safetyTimer = setTimeout(() => {
        goToNextSlide();
      }, 45000);
      return () => clearTimeout(safetyTimer);
    }

    if (isPaused) return undefined;
    const delay = activeSlide.media.type === 'iframe' ? IFRAME_SLIDE_DURATION_MS : IMAGE_SLIDE_DURATION_MS;
    const timer = setTimeout(() => {
      goToNextSlide();
    }, delay);
    return () => clearTimeout(timer);
  }, [safeActiveIndex, totalSlides, activeSlide, isPaused, goToNextSlide]);

  const toggleMainVideoSound = (e) => {
    e.stopPropagation();
    const nextMuted = !isVideoMuted;
    setIsVideoMuted(nextMuted);
    const activeVideo = videoRefs.current[safeActiveIndex];
    if (activeVideo) {
      activeVideo.muted = nextMuted;
    }
  };

  const handleSlideAction = (actionType) => {
    if (actionType === 'categoryAll') {
      handleCategoryJump('all');
    } else if (actionType === 'checkout') {
      navigate('/checkout');
    } else {
      const productsElem = document.getElementById('products');
      if (productsElem) {
        productsElem.scrollIntoView({ behavior: 'smooth' });
      } else {
        navigate('/products');
      }
    }
  };

  const renderSlideMedia = (slide, idx) => {
    const { media, title } = slide;
    const isActive = idx === safeActiveIndex;

    if (media.type === 'iframe') {
      return (
        <div className="hero-product-image hero-iframe-container">
          {isActive ? (
            <iframe
              src={media.src}
              title={title}
              className="hero-poster-iframe"
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : (
            <div className="hero-iframe-placeholder">🎬 Embed Video Ready</div>
          )}
        </div>
      );
    }

    if (media.type === 'video') {
      return (
        <>
          <video
            src={media.src}
            autoPlay={isActive}
            muted
            loop
            playsInline
            aria-hidden="true"
            className="hero-poster-blur"
          />
          <div className="hero-product-glow"></div>
          <div className="hero-product-image">
            <video
              ref={(el) => {
                videoRefs.current[idx] = el;
              }}
              src={media.src}
              className="hero-poster-video"
              autoPlay={isActive}
              muted={isActive ? isVideoMuted : true}
              loop={totalSlides <= 1}
              playsInline
              preload="metadata"
              poster="/logo512.png"
              onTimeUpdate={(e) => {
                if (!isActive) return;
                const el = e.currentTarget;
                if (el.duration > 0) {
                  setVideoProgress(Math.min(100, (el.currentTime / el.duration) * 100));
                }
              }}
              onEnded={() => {
                if (isActive && totalSlides > 1) {
                  goToNextSlide();
                }
              }}
            />
          </div>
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
        <div className="hero-product-glow"></div>
        <div className="hero-product-image">
          <img
            src={media.src}
            alt={title}
            className={`hero-poster-img ${isActive ? 'is-ken-burns' : ''}`}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = '/logo512.png';
            }}
          />
        </div>
      </>
    );
  };

  const renderThumbMedia = (slide) => {
    const { media, title } = slide;
    if (media.type === 'video') {
      return (
        <div className="hero-thumb-media-box">
          <video
            src={media.src}
            muted
            playsInline
            preload="metadata"
            className="hero-thumb-video"
          />
          <span className="hero-thumb-play">▶</span>
        </div>
      );
    }
    if (media.type === 'iframe') {
      return (
        <div className="hero-thumb-media-box hero-thumb-embed-badge">
          <span>🎬</span>
        </div>
      );
    }
    return (
      <div className="hero-thumb-media-box">
        <img
          src={media.src}
          alt={title}
          className="hero-thumb-img"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = '/logo512.png';
          }}
        />
      </div>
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
            {primaryHero?.description && primaryHero.description.trim().length > 15
              ? primaryHero.description.trim()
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
              onClick={() => navigate('/categories')}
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
          <div
            className="hero-product-showcase hero-carousel-showcase"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            {/* Main Interactive Carousel Stage */}
            <div className="hero-product-item hero-carousel-card">
              <KhmerCorner position="top-left" />
              <KhmerCorner position="bottom-right" />

              {activeSlide.media.type !== 'iframe' && (
                <div className={`hero-product-badge hero-badge-tone-${activeSlide.badgeTone || 'amber'}`}>
                  {activeSlide.badge}
                </div>
              )}

              {totalSlides > 1 && (
                <div className="hero-carousel-counter">
                  {safeActiveIndex + 1} / {totalSlides}
                </div>
              )}

              <div className="hero-carousel-viewport">
                <div
                  className="hero-carousel-track"
                  style={{ transform: `translateX(-${safeActiveIndex * 100}%)` }}
                >
                  {showcaseSlides.map((slide, idx) => (
                    <div key={slide.id} className="hero-carousel-slide">
                      <div className="hero-product-image-wrapper">
                        {renderSlideMedia(slide, idx)}
                      </div>
                    </div>
                  ))}
                </div>

                {activeSlide.media.type === 'video' && (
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

                {totalSlides > 1 && (
                  <>
                    <button
                      type="button"
                      className="hero-carousel-nav hero-carousel-prev"
                      onClick={(e) => {
                        e.stopPropagation();
                        goToPrevSlide();
                      }}
                      aria-label="រូបភាពមុន"
                      title="មុន"
                    >
                      ‹
                    </button>
                    <button
                      type="button"
                      className="hero-carousel-nav hero-carousel-next"
                      onClick={(e) => {
                        e.stopPropagation();
                        goToNextSlide();
                      }}
                      aria-label="រូបភាពបន្ទាប់"
                      title="បន្ទាប់"
                    >
                      ›
                    </button>
                  </>
                )}
              </div>

              <div
                className="hero-product-info hero-carousel-info"
                onClick={() => handleSlideAction(activeSlide.actionType)}
                style={{ cursor: 'pointer' }}
                title="ចុចដើម្បីមើលបន្ថែម"
              >
                <div className="hero-carousel-info-text">
                  <h3 className="hero-product-name">{activeSlide.title}</h3>
                  <span className="hero-product-subtag">{activeSlide.subtitle}</span>
                </div>
                <span className="hero-carousel-cta-arrow" aria-hidden="true">→</span>
              </div>
            </div>

            {/* All Slide Previews Strip (Visible without Overlapping) */}
            {totalSlides > 1 && (
              <div
                className="hero-carousel-thumbs"
                style={{ gridTemplateColumns: `repeat(${Math.min(totalSlides, 3)}, minmax(0, 1fr))` }}
              >
                {showcaseSlides.map((slide, idx) => {
                  const isActive = idx === safeActiveIndex;
                  const progressDuration =
                    slide.media.type === 'iframe' ? `${IFRAME_SLIDE_DURATION_MS}ms` : `${IMAGE_SLIDE_DURATION_MS}ms`;
                  return (
                    <button
                      key={`thumb-${slide.id}`}
                      type="button"
                      className={`hero-thumb-item ${isActive ? 'is-active' : ''}`}
                      onClick={() => selectSlide(idx)}
                      aria-label={`មើល Slide ${idx + 1}: ${slide.thumbLabel}`}
                    >
                      {renderThumbMedia(slide)}
                      <div className="hero-thumb-meta">
                        <span className="hero-thumb-num">{idx + 1}</span>
                        <span className="hero-thumb-title">{slide.thumbLabel}</span>
                      </div>
                      {isActive && (
                        <span
                          key={`prog-${safeActiveIndex}-${slide.id}`}
                          className={`hero-thumb-progress ${slide.media.type === 'video' ? 'is-video' : 'is-timed'}`}
                          style={
                            slide.media.type === 'video'
                              ? { width: `${videoProgress}%` }
                              : {
                                  animationDuration: progressDuration,
                                  animationPlayState: isPaused ? 'paused' : 'running',
                                }
                          }
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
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
