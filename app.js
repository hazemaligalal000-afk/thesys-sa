// ==========================================================================
// PORTFOLIO WEBSITE CLIENT-SIDE ENGINE
// ==========================================================================

document.addEventListener("DOMContentLoaded", () => {
    // Always open on the Hero / Home section at the top unless a specific hash is targeted
    if (!window.location.hash || window.location.hash === "#home") {
        if ("scrollRestoration" in history) {
            history.scrollRestoration = "manual";
        }
        window.scrollTo({ top: 0, behavior: "auto" });
    }

    // State management
    let activeCategory = "all";
    let filteredGridItems = [];
    let currentLightboxIndex = 0;
    let currentPdfSlideIndex = 0;

    // Filter out pdf slides from main grid
    const mainGridData = portfolioData.filter(item => item.category !== 'pdf');
    const pdfSlidesData = portfolioData.filter(item => item.category === 'pdf');

    // DOM Elements
    const portfolioGrid = document.getElementById("portfolioGrid");
    const filterTabs = document.getElementById("filterTabs");
    const menuToggle = document.getElementById("menuToggle");
    const navMenu = document.getElementById("navMenu");
    
    // Lightbox DOM Elements
    const lightboxModal = document.getElementById("lightboxModal");
    const lightboxImg = document.getElementById("lightboxImg");
    const lightboxZoomBtn = document.getElementById("lightboxZoomBtn");
    const lightboxClose = document.getElementById("lightboxClose");
    const lightboxPrev = document.getElementById("lightboxPrev");
    const lightboxNext = document.getElementById("lightboxNext");
    const lightboxCategory = document.getElementById("lightboxCategory");
    const lightboxTitle = document.getElementById("lightboxTitle");
    const lightboxMetrics = document.getElementById("lightboxMetrics");
    const lightboxDesc = document.getElementById("lightboxDesc");
    const lightboxTakeaway = document.getElementById("lightboxTakeaway");

    // PDF Slides DOM Elements
    const pdfSlideImg = document.getElementById("pdfSlideImg");
    const pdfSlideTitle = document.getElementById("pdfSlideTitle");
    const pdfSlideBadge = document.getElementById("pdfSlideBadge");
    const pdfSlideDesc = document.getElementById("pdfSlideDesc");
    const pdfSlideTakeaway = document.getElementById("pdfSlideTakeaway");
    const pdfCurrentPage = document.getElementById("pdfCurrentPage");
    const pdfPrev = document.getElementById("pdfPrev");
    const pdfNext = document.getElementById("pdfNext");
    const pdfThumbnails = document.getElementById("pdfThumbnails");

    // Case Studies DOM Elements
    const csContentBox = document.getElementById("csContentBox");
    const csNavButtons = document.querySelectorAll(".cs-nav-btn");

    // ==========================================================================
    // MOBILE MENU
    // ==========================================================================
    menuToggle.addEventListener("click", () => {
        navMenu.classList.toggle("active");
        menuToggle.classList.toggle("active");
        
        // Hamburger animation
        const bars = menuToggle.querySelectorAll(".bar");
        if (navMenu.classList.contains("active")) {
            bars[0].style.transform = "rotate(-45deg) translate(-5px, 6px)";
            bars[1].style.opacity = "0";
            bars[2].style.transform = "rotate(45deg) translate(-5px, -6px)";
        } else {
            bars[0].style.transform = "none";
            bars[1].style.opacity = "1";
            bars[2].style.transform = "none";
        }
    });

    // Close menu on nav link click
    document.querySelectorAll(".nav-link").forEach(link => {
        link.addEventListener("click", () => {
            navMenu.classList.remove("active");
            const bars = menuToggle.querySelectorAll(".bar");
            bars[0].style.transform = "none";
            bars[1].style.opacity = "1";
            bars[2].style.transform = "none";
        });
    });

    // ==========================================================================
    // PORTFOLIO GRID RENDERING, PAGINATION & FILTERING
    // ==========================================================================
    let showAllInCategory = false;
    const loadMoreWrap = document.createElement("div");
    loadMoreWrap.className = "portfolio-load-more-wrap";
    portfolioGrid.parentNode.appendChild(loadMoreWrap);

    function getInitialLimit() {
        return window.innerWidth <= 768 ? 4 : 6;
    }

    function renderGrid(filter) {
        portfolioGrid.innerHTML = "";
        loadMoreWrap.innerHTML = "";
        
        // Filter items
        filteredGridItems = filter === "all" 
            ? mainGridData 
            : mainGridData.filter(item => item.category === filter);

        if (filteredGridItems.length === 0) {
            portfolioGrid.innerHTML = `<div class="no-results text-center" style="grid-column: 1/-1; padding: 3rem;">لا توجد نتائج في هذا التصنيف حالياً.</div>`;
            return;
        }

        const limit = getInitialLimit();
        const itemsToRender = showAllInCategory
            ? filteredGridItems
            : filteredGridItems.slice(0, limit);

        // Render card elements
        itemsToRender.forEach((item, index) => {
            const card = document.createElement("div");
            card.className = "portfolio-item glass-card";
            card.setAttribute("data-cat", item.category);
            const delay = Math.min(index % limit, 8) * 0.04;
            card.style.animation = `fadeUp 0.45s ease-out forwards ${delay}s`;
            card.innerHTML = `
                <div class="portfolio-thumbnail motion-thumb">
                    <div class="pf-frame-bar" aria-hidden="true">
                        <span class="pf-frame-dots"><i></i><i></i><i></i></span>
                        <span class="pf-frame-tag">${getCategoryName(item.category)}</span>
                    </div>
                    <img src="${item.src}" alt="${item.title}" loading="lazy">
                    <span class="mobile-zoom-chip">اضغط للتكبير ⤢</span>
                    <div class="motion-overlay">
                        <span class="motion-icon">معاينة التفاصيل ⤢</span>
                    </div>
                </div>
                <div class="portfolio-meta">
                    <div class="pf-meta-head">
                        <span class="item-badge motion-badge">${getCategoryName(item.category)}</span>
                        <span class="pf-mini-viz" aria-hidden="true">${getCategoryVisualSvg(item.category)}</span>
                    </div>
                    <h3 class="item-title">${item.title}</h3>
                    <div class="item-metrics motion-metrics">${item.metrics}</div>
                </div>
            `;
            
            card.addEventListener("click", () => openLightbox(index));
            portfolioGrid.appendChild(card);
        });

        if (!showAllInCategory && filteredGridItems.length > limit) {
            const remaining = filteredGridItems.length - limit;
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "portfolio-load-more-btn";
            btn.innerHTML = `<span>عرض جميع الإثباتات (${filteredGridItems.length})</span><span dir="ltr">+${remaining}</span>`;
            btn.addEventListener("click", () => {
                showAllInCategory = true;
                renderGrid(activeCategory);
            });
            loadMoreWrap.appendChild(btn);
        } else if (showAllInCategory && filteredGridItems.length > limit) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "portfolio-load-more-btn";
            btn.textContent = "عرض أقل ▲";
            btn.addEventListener("click", () => {
                showAllInCategory = false;
                renderGrid(activeCategory);
                document.getElementById("portfolio").scrollIntoView({ behavior: "smooth" });
            });
            loadMoreWrap.appendChild(btn);
        }
    }

    function getCategoryName(cat) {
        const mapping = {
            "google": "إعلانات جوجل",
            "meta": "إعلانات ميتا",
            "snapchat-tiktok": "سناب شات وتيك توك",
            "stores": "متاجر سلة وزد وشوبيفاي",
            "organic-analytics": "السيو والتحليلات GA4",
            "overall-stats": "إحصائيات التوسع"
        };
        return mapping[cat] || cat;
    }

    function getCategoryVisualSvg(cat) {
        const sparkPaths = {
            "google": '<svg viewBox="0 0 64 22" width="56" height="20"><path d="M2 18 L16 14 L28 15 L44 7 L62 3" fill="none" stroke="#80dafb" stroke-width="2" stroke-linecap="round"/><circle cx="62" cy="3" r="2.5" fill="#34d399"/></svg>',
            "snapchat-tiktok": '<svg viewBox="0 0 64 22" width="56" height="20"><rect x="6" y="12" width="8" height="8" rx="2" fill="rgba(128,218,251,0.35)"/><rect x="19" y="8" width="8" height="12" rx="2" fill="rgba(128,218,251,0.55)"/><rect x="32" y="5" width="8" height="15" rx="2" fill="#80dafb"/><rect x="45" y="2" width="8" height="18" rx="2" fill="#34d399"/></svg>',
            "stores": '<svg viewBox="0 0 64 22" width="56" height="20"><path d="M2 19 Q18 17 28 11 T46 6 L62 2" fill="none" stroke="#34d399" stroke-width="2" stroke-linecap="round"/><circle cx="28" cy="11" r="2" fill="#80dafb"/><circle cx="62" cy="2" r="2.5" fill="#34d399"/></svg>',
            "meta": '<svg viewBox="0 0 64 22" width="56" height="20"><path d="M2 16 C14 16 18 9 30 10 C42 11 48 4 62 3" fill="none" stroke="#a78bfa" stroke-width="2" stroke-linecap="round"/><circle cx="62" cy="3" r="2.5" fill="#80dafb"/></svg>',
            "organic-analytics": '<svg viewBox="0 0 64 22" width="56" height="20"><polyline points="2,18 18,15 34,11 48,7 62,3" fill="none" stroke="#34d399" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><polyline points="55,3 62,3 62,10" fill="none" stroke="#34d399" stroke-width="1.8" stroke-linecap="round"/></svg>',
            "overall-stats": '<svg viewBox="0 0 64 22" width="56" height="20"><path d="M2 19 L14 16 L26 17 L40 9 L52 6 L62 2" fill="none" stroke="#80dafb" stroke-width="2.2" stroke-linecap="round"/><circle cx="62" cy="2" r="2.8" fill="#34d399"/></svg>'
        };
        return sparkPaths[cat] || sparkPaths["stores"];
    }

    // Filter Tabs click handler
    filterTabs.addEventListener("click", (e) => {
        if (!e.target.classList.contains("filter-tab")) return;
        
        // Remove active class from all tabs
        filterTabs.querySelectorAll(".filter-tab").forEach(tab => tab.classList.remove("active"));
        
        // Add active class to clicked tab
        e.target.classList.add("active");
        
        activeCategory = e.target.getAttribute("data-filter");
        showAllInCategory = activeCategory !== "all";
        renderGrid(activeCategory);
    });

    // ==========================================================================
    // LIGHTBOX MODAL FUNCTIONALITY
    // ==========================================================================
    function openLightbox(index) {
        currentLightboxIndex = index;
        updateLightboxContent();
        lightboxModal.classList.add("active");
        document.body.style.overflow = "hidden"; // Disable body scroll
    }

    function closeLightbox() {
        lightboxModal.classList.remove("active");
        document.body.style.overflow = ""; // Re-enable body scroll
    }

    function updateLightboxContent() {
        const item = filteredGridItems[currentLightboxIndex];
        if (!item) return;

        lightboxImg.src = item.src;
        lightboxImg.alt = item.title;
        if (lightboxZoomBtn) {
            lightboxZoomBtn.href = item.src;
        }
        lightboxCategory.textContent = getCategoryName(item.category);
        
        // Color mapping for category badge
        let badgeColor = "var(--clr-purple)";
        if(item.category === "google") badgeColor = "var(--clr-blue)";
        if(item.category === "snapchat-tiktok") badgeColor = "var(--clr-cyan)";
        if(item.category === "stores") badgeColor = "var(--clr-orange)";
        if(item.category === "organic-analytics") badgeColor = "var(--clr-green)";
        lightboxCategory.style.color = badgeColor;

        lightboxTitle.textContent = item.title;
        lightboxMetrics.textContent = item.metrics;
        lightboxDesc.textContent = item.description;
        lightboxTakeaway.textContent = item.takeaway;
    }

    function nextLightboxItem() {
        currentLightboxIndex = (currentLightboxIndex + 1) % filteredGridItems.length;
        updateLightboxContent();
    }

    function prevLightboxItem() {
        currentLightboxIndex = (currentLightboxIndex - 1 + filteredGridItems.length) % filteredGridItems.length;
        updateLightboxContent();
    }

    // Lightbox Event Listeners
    lightboxClose.addEventListener("click", closeLightbox);
    lightboxNext.addEventListener("click", nextLightboxItem);
    lightboxPrev.addEventListener("click", prevLightboxItem);
    
    // Close lightbox on click outside content
    lightboxModal.addEventListener("click", (e) => {
        if (e.target === lightboxModal) {
            closeLightbox();
        }
    });

    // Keyboard navigation in lightbox
    document.addEventListener("keydown", (e) => {
        if (!lightboxModal.classList.contains("active")) return;
        
        if (e.key === "Escape") closeLightbox();
        if (e.key === "ArrowRight") nextLightboxItem();
        if (e.key === "ArrowLeft") prevLightboxItem();
    });

    // ==========================================================================
    // INTERACTIVE PDF SLIDES SHOWCASE
    // ==========================================================================
    function initPdfViewer() {
        const toggleBtn = document.getElementById("togglePdfDrawerBtn");
        const drawerBody = document.getElementById("pdfDrawerBody");
        if (toggleBtn && drawerBody) {
            toggleBtn.addEventListener("click", () => {
                const isHidden = drawerBody.hasAttribute("hidden");
                if (isHidden) {
                    drawerBody.removeAttribute("hidden");
                    toggleBtn.setAttribute("aria-expanded", "true");
                    toggleBtn.textContent = "إخفاء الشرائح ▲";
                } else {
                    drawerBody.setAttribute("hidden", "");
                    toggleBtn.setAttribute("aria-expanded", "false");
                    toggleBtn.textContent = "استعراض الـ 16 شريحة ▾";
                }
            });
        }
        renderPdfThumbnails();
        updatePdfSlide(false);
    }

    function renderPdfThumbnails() {
        pdfThumbnails.innerHTML = "";
        pdfSlidesData.forEach((slide, index) => {
            const thumb = document.createElement("div");
            thumb.className = `pdf-thumb ${index === currentPdfSlideIndex ? 'active' : ''}`;
            thumb.innerHTML = `<img src="${slide.src}" alt="Slide thumbnail ${index + 1}">`;
            
            thumb.addEventListener("click", () => {
                currentPdfSlideIndex = index;
                updatePdfSlide(true);
            });
            pdfThumbnails.appendChild(thumb);
        });
    }

    function updatePdfSlide(shouldScrollThumb = false) {
        const slide = pdfSlidesData[currentPdfSlideIndex];
        if (!slide) return;

        pdfSlideImg.src = slide.src;
        pdfSlideImg.alt = slide.title;
        pdfSlideTitle.textContent = slide.title;
        pdfSlideBadge.textContent = slide.metrics;
        pdfSlideDesc.textContent = slide.description;
        pdfSlideTakeaway.textContent = slide.takeaway;
        pdfCurrentPage.textContent = currentPdfSlideIndex + 1;

        // Highlight active thumbnail without ever scrolling the page vertically
        const thumbs = pdfThumbnails.querySelectorAll(".pdf-thumb");
        thumbs.forEach((t, i) => {
            if (i === currentPdfSlideIndex) {
                t.classList.add("active");
                if (shouldScrollThumb) {
                    const targetLeft = t.offsetLeft - (pdfThumbnails.clientWidth / 2) + (t.clientWidth / 2);
                    pdfThumbnails.scrollTo({ left: targetLeft, behavior: "smooth" });
                }
            } else {
                t.classList.remove("active");
            }
        });
    }

    pdfPrev.addEventListener("click", () => {
        currentPdfSlideIndex = (currentPdfSlideIndex - 1 + pdfSlidesData.length) % pdfSlidesData.length;
        updatePdfSlide(true);
    });

    pdfNext.addEventListener("click", () => {
        currentPdfSlideIndex = (currentPdfSlideIndex + 1) % pdfSlidesData.length;
        updatePdfSlide(true);
    });

    // ==========================================================================
    // CLIENT DEEP-DIVES CASE STUDIES
    // ==========================================================================
    const caseStudies = {
        "kesraa": {
            badge: "السعودية • منصة زد + سناب شات",
            title: "متجر كسري عود (منصة زد): التوسع في قطاع العود والعطور الفاخرة بالسعودية",
            challenge: "التموضع في سوق العطور الفاخرة شديد التنافسية في السعودية والخليج مع الحفاظ على ربحية عالية وهوية فاخرة.",
            execution: "مصفوفة اختبارات قصص سناب شات وفيديوهات عمودية تبرز فخامة التغليف، مع توحيد مسار الشراء على منصة زد وتفعيل آبل باي بضغطة واحدة.",
            results: "تحقيق مبيعات شهرية بقيمة 510,517 ريال سعودي من 1,770 طلباً مكتملاً، بعائد إعلاني موثق وصل إلى 5.99x على سناب شات.",
            portfolioFilter: "snapchat-tiktok",
            flowSteps: [
                { step: "01 العائق", label: "تشتت الصرف وضعف إتمام السلة", tone: "warn" },
                { step: "02 المنهجية", label: "فيديوهات سناب + آبل باي على زد", tone: "mid" },
                { step: "03 النتيجة", label: "510K ر.س مبيعات وعائد 5.99x", tone: "win" }
            ],
            metrics: [
                { val: "510,517 ر.س", lbl: "صافي المبيعات الشهرية" },
                { val: "5.99x", lbl: "عائد سناب شات" },
                { val: "1,770", lbl: "طلب مكتمل على زد" }
            ],
            svg: `
                <svg viewBox="0 0 420 265" class="cs-illus-svg" role="img" aria-label="رسم توضيحي لنمو متجر كسري عود على منصة زد وسناب شات">
                    <defs>
                        <linearGradient id="csKesraaArea" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stop-color="#34d399" stop-opacity="0.34"/>
                            <stop offset="100%" stop-color="#34d399" stop-opacity="0"/>
                        </linearGradient>
                        <linearGradient id="csCardBg1" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stop-color="#0d2e57"/>
                            <stop offset="100%" stop-color="#041529"/>
                        </linearGradient>
                    </defs>
                    <rect x="6" y="6" width="408" height="253" rx="16" fill="#031428" stroke="rgba(128,218,251,0.22)"/>
                    <!-- Top Header -->
                    <rect x="6" y="6" width="408" height="34" rx="16" fill="rgba(128,218,251,0.06)"/>
                    <circle cx="24" cy="23" r="4" fill="#34d399"/>
                    <text x="35" y="27" fill="#ffffff" font-size="10.5" font-weight="700" font-family="IBM Plex Sans Arabic, sans-serif">كسري عود • مخطط التوسع على زد</text>
                    <rect x="314" y="13" width="86" height="20" rx="10" fill="rgba(52,211,153,0.16)" stroke="rgba(52,211,153,0.45)"/>
                    <text x="357" y="26.5" text-anchor="middle" fill="#34d399" font-size="9.5" font-weight="700" font-family="IBM Plex Sans Arabic, sans-serif">عائد 5.99x</text>

                    <!-- Left Snap Story Vertical Card -->
                    <rect x="22" y="54" width="112" height="190" rx="14" fill="url(#csCardBg1)" stroke="rgba(128,218,251,0.28)"/>
                    <rect x="34" y="66" width="88" height="8" rx="4" fill="rgba(255,255,255,0.14)"/>
                    <rect x="34" y="66" width="60" height="8" rx="4" fill="#80dafb"/>
                    <!-- Scent Bottle Emblem -->
                    <rect x="52" y="92" width="52" height="58" rx="8" fill="rgba(128,218,251,0.09)" stroke="rgba(128,218,251,0.4)"/>
                    <rect x="67" y="83" width="22" height="9" rx="3" fill="#80dafb"/>
                    <circle cx="78" cy="121" r="14" fill="rgba(52,211,153,0.18)" stroke="#34d399" stroke-width="1.5"/>
                    <text x="78" y="125" text-anchor="middle" fill="#ffffff" font-size="9" font-weight="700" font-family="IBM Plex Sans Arabic, sans-serif">عود</text>
                    <text x="78" y="168" text-anchor="middle" fill="#80dafb" font-size="9.5" font-weight="700" font-family="IBM Plex Sans Arabic, sans-serif">قصة سناب شات</text>
                    <rect x="34" y="182" width="88" height="22" rx="6" fill="rgba(52,211,153,0.16)" stroke="rgba(52,211,153,0.35)"/>
                    <text x="78" y="196.5" text-anchor="middle" fill="#34d399" font-size="9" font-weight="700" font-family="IBM Plex Sans Arabic, sans-serif">نقر +2.8x</text>
                    <rect x="34" y="212" width="88" height="20" rx="6" fill="rgba(255,255,255,0.05)"/>
                    <text x="78" y="225" text-anchor="middle" fill="#e2e8f0" font-size="8.5" font-family="IBM Plex Sans Arabic, sans-serif">دفع زد بضغطة</text>

                    <!-- Right Trajectory Chart Panel -->
                    <rect x="148" y="54" width="252" height="190" rx="14" fill="url(#csCardBg1)" stroke="rgba(128,218,251,0.28)"/>
                    <text x="164" y="75" fill="#94a3b8" font-size="9.5" font-family="IBM Plex Sans Arabic, sans-serif">نمو المبيعات الشهرية (ريال سعودي)</text>
                    <text x="164" y="96" fill="#ffffff" font-size="17.5" font-weight="800" font-family="IBM Plex Sans Arabic, sans-serif">510,517 ر.س</text>
                    <text x="320" y="94" fill="#34d399" font-size="10" font-weight="700" font-family="IBM Plex Sans Arabic, sans-serif">1,770 طلب</text>

                    <!-- Chart Grid & Curve -->
                    <line x1="164" y1="120" x2="386" y2="120" stroke="rgba(128,218,251,0.08)"/>
                    <line x1="164" y1="152" x2="386" y2="152" stroke="rgba(128,218,251,0.08)"/>
                    <line x1="164" y1="184" x2="386" y2="184" stroke="rgba(128,218,251,0.08)"/>
                    <path d="M164 196 L164 178 Q210 172 246 154 T318 130 L384 106 L384 196 Z" fill="url(#csKesraaArea)"/>
                    <path d="M164 178 Q210 172 246 154 T318 130 L384 106" fill="none" stroke="#34d399" stroke-width="2.6" stroke-linecap="round"/>
                    <circle cx="164" cy="178" r="3.5" fill="#031428" stroke="#80dafb" stroke-width="2"/>
                    <circle cx="246" cy="154" r="3.5" fill="#031428" stroke="#80dafb" stroke-width="2"/>
                    <circle cx="318" cy="130" r="3.5" fill="#031428" stroke="#34d399" stroke-width="2"/>
                    <circle cx="384" cy="106" r="4.5" fill="#34d399" stroke="#ffffff" stroke-width="1.6"/>

                    <!-- Week Badges -->
                    <text x="164" y="212" fill="#94a3b8" font-size="8.5" font-family="IBM Plex Sans Arabic, sans-serif">أ1: 104K</text>
                    <text x="234" y="212" fill="#94a3b8" font-size="8.5" font-family="IBM Plex Sans Arabic, sans-serif">أ2: 198K</text>
                    <text x="304" y="212" fill="#80dafb" font-size="8.5" font-family="IBM Plex Sans Arabic, sans-serif">أ3: 345K</text>
                    <text x="364" y="212" fill="#34d399" font-size="8.5" font-weight="700" font-family="IBM Plex Sans Arabic, sans-serif">510K</text>

                    <!-- Bottom Checkout Pill -->
                    <rect x="164" y="220" width="222" height="16" rx="5" fill="rgba(128,218,251,0.08)"/>
                    <text x="275" y="231" text-anchor="middle" fill="#80dafb" font-size="8.5" font-weight="600" font-family="IBM Plex Sans Arabic, sans-serif">ربط كامل: مدى + آبل باي + تابي عبر زد</text>
                </svg>
            `
        },
        "google-pmax": {
            badge: "السعودية • منصة سلة + إعلانات جوجل",
            title: "حملات جوجل الذكية والبحث (متجر سلة)",
            challenge: "مضاعفة المبيعات من نية الشراء العالية في المواسم مع منع تضخم تكلفة النقرة.",
            execution: "تقسيم حملات التسوق على جوجل حسب تصنيفات كتالوج سلة، وعزل الكلمات السلبية وضبط استراتيجيات العائد المستهدف.",
            results: "تحقيق مبيعات بقيمة 124,198 ريال سعودي من إنفاق 12,126 ريال فقط، بعائد استثماري مذهل 10.24x على سلة.",
            portfolioFilter: "google",
            flowSteps: [
                { step: "01 العائق", label: "هدر الصرف على كلمات غير شرائية", tone: "warn" },
                { step: "02 المنهجية", label: "تقسيم الكتالوج + عزل الكلمات", tone: "mid" },
                { step: "03 النتيجة", label: "124K ر.س مبيعات بعائد 10.24x", tone: "win" }
            ],
            metrics: [
                { val: "10.24x", lbl: "عائد جوجل المحقق" },
                { val: "124,198 ر.س", lbl: "المبيعات المحققة" },
                { val: "12,126 ر.س", lbl: "الإنفاق الإعلاني" }
            ],
            svg: `
                <svg viewBox="0 0 420 265" class="cs-illus-svg" role="img" aria-label="رسم توضيحي لهيكلة حملات جوجل على متجر سلة">
                    <defs>
                        <linearGradient id="csCardBg2" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stop-color="#0d2e57"/>
                            <stop offset="100%" stop-color="#041529"/>
                        </linearGradient>
                    </defs>
                    <rect x="6" y="6" width="408" height="253" rx="16" fill="#031428" stroke="rgba(128,218,251,0.22)"/>
                    <rect x="6" y="6" width="408" height="34" rx="16" fill="rgba(128,218,251,0.06)"/>
                    <circle cx="24" cy="23" r="4" fill="#80dafb"/>
                    <text x="35" y="27" fill="#ffffff" font-size="10.5" font-weight="700" font-family="IBM Plex Sans Arabic, sans-serif">سلة • محرك جوجل والبحث الذكي</text>
                    <rect x="314" y="13" width="86" height="20" rx="10" fill="rgba(52,211,153,0.16)" stroke="rgba(52,211,153,0.45)"/>
                    <text x="357" y="26.5" text-anchor="middle" fill="#34d399" font-size="9.5" font-weight="700" font-family="IBM Plex Sans Arabic, sans-serif">عائد 10.24x</text>

                    <!-- Top Search Intent Box -->
                    <rect x="22" y="54" width="376" height="40" rx="10" fill="url(#csCardBg2)" stroke="rgba(128,218,251,0.28)"/>
                    <circle cx="42" cy="74" r="7" fill="none" stroke="#80dafb" stroke-width="1.8"/>
                    <line x1="47" y1="79" x2="52" y2="84" stroke="#80dafb" stroke-width="1.8" stroke-linecap="round"/>
                    <text x="64" y="77" fill="#e2e8f0" font-size="10" font-weight="600" font-family="IBM Plex Sans Arabic, sans-serif">نية شراء عالية: تقسيم كتالوج سلة إلى مجموعات ربحية</text>
                    <rect x="328" y="64" width="58" height="20" rx="6" fill="rgba(128,218,251,0.12)"/>
                    <text x="357" y="77" text-anchor="middle" fill="#80dafb" font-size="8.5" font-weight="700" font-family="IBM Plex Sans Arabic, sans-serif">عائد ذكي</text>

                    <!-- Spend vs Revenue Bars Card -->
                    <rect x="22" y="106" width="236" height="138" rx="12" fill="url(#csCardBg2)" stroke="rgba(128,218,251,0.25)"/>
                    <text x="36" y="126" fill="#94a3b8" font-size="9.5" font-family="IBM Plex Sans Arabic, sans-serif">كفاءة الإنفاق مقابل العائد الصافي</text>
                    
                    <text x="36" y="150" fill="#cbd5e1" font-size="9.5" font-family="IBM Plex Sans Arabic, sans-serif">الإنفاق الإعلاني: 12,126 ر.س</text>
                    <rect x="36" y="157" width="206" height="14" rx="5" fill="rgba(255,255,255,0.06)"/>
                    <rect x="36" y="157" width="28" height="14" rx="5" fill="#80dafb"/>

                    <text x="36" y="191" fill="#34d399" font-size="9.5" font-weight="700" font-family="IBM Plex Sans Arabic, sans-serif">المبيعات: 124,198 ر.س</text>
                    <rect x="36" y="198" width="206" height="16" rx="5" fill="rgba(255,255,255,0.06)"/>
                    <rect x="36" y="198" width="206" height="16" rx="5" fill="#34d399"/>

                    <text x="36" y="232" fill="#94a3b8" font-size="8.5" font-family="IBM Plex Sans Arabic, sans-serif">معامل المضاعفة: 1 إلى 10.24 ريال</text>

                    <!-- Right Asset Segmentation Tiles -->
                    <rect x="270" y="106" width="128" height="138" rx="12" fill="url(#csCardBg2)" stroke="rgba(128,218,251,0.25)"/>
                    <text x="334" y="125" text-anchor="middle" fill="#80dafb" font-size="9.5" font-weight="700" font-family="IBM Plex Sans Arabic, sans-serif">توزيع الميزانية الذكي</text>
                    <rect x="282" y="136" width="104" height="26" rx="6" fill="rgba(52,211,153,0.14)" stroke="rgba(52,211,153,0.32)"/>
                    <text x="334" y="152" text-anchor="middle" fill="#ffffff" font-size="8.8" font-weight="600" font-family="IBM Plex Sans Arabic, sans-serif">الأكثر ربحية • 62%</text>
                    <rect x="282" y="170" width="104" height="26" rx="6" fill="rgba(128,218,251,0.12)" stroke="rgba(128,218,251,0.3)"/>
                    <text x="334" y="186" text-anchor="middle" fill="#e2e8f0" font-size="8.8" font-weight="600" font-family="IBM Plex Sans Arabic, sans-serif">جمل البحث • 26%</text>
                    <rect x="282" y="204" width="104" height="26" rx="6" fill="rgba(255,255,255,0.05)" stroke="rgba(148,163,184,0.25)"/>
                    <text x="334" y="220" text-anchor="middle" fill="#94a3b8" font-size="8.8" font-weight="600" font-family="IBM Plex Sans Arabic, sans-serif">إعادة الاستهداف • 12%</text>
                </svg>
            `
        },
        "shopify": {
            badge: "توسع دولي • شوبيفاي بلس",
            title: "توسع شوبيفاي العالمي (أمريكا، بريطانيا، كندا)",
            challenge: "استيعاب تدفقات الزيارات العالية جداً دون اختناقات في صفحة الدفع أو تعثر بوابات السداد.",
            execution: "ضبط هياكل المزايدة متعددة المستويات على ميتا وجوجل، وتحسين مسارات التحويل على الجوال مع بوابات الدفع الدولية.",
            results: "تحقيق مبيعات بقيمة £3.02M جنيه إسترليني خلال 7 أيام فقط مع معدل تحويل متوازن 1.86%.",
            portfolioFilter: "stores",
            flowSteps: [
                { step: "01 العائق", label: "اختناق الدفع عند ذروة الزيارات", tone: "warn" },
                { step: "02 المنهجية", label: "ميتا + تسريع صفحة الدفع", tone: "mid" },
                { step: "03 النتيجة", label: "£3.02M في 7 أيام • 24K+ طلب", tone: "win" }
            ],
            metrics: [
                { val: "£3.02M", lbl: "مبيعات 7 أيام" },
                { val: "1.86%", lbl: "معدل التحويل العام" },
                { val: "24,000+", lbl: "طلب دولي منفذ" }
            ],
            svg: `
                <svg viewBox="0 0 420 265" class="cs-illus-svg" role="img" aria-label="رسم توضيحي لتوسع متجر شوبيفاي عالمياً وتحقيق 3.02 مليون جنيه في 7 أيام">
                    <defs>
                        <linearGradient id="csCardBg3" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stop-color="#0d2e57"/>
                            <stop offset="100%" stop-color="#041529"/>
                        </linearGradient>
                    </defs>
                    <rect x="6" y="6" width="408" height="253" rx="16" fill="#031428" stroke="rgba(128,218,251,0.22)"/>
                    <rect x="6" y="6" width="408" height="34" rx="16" fill="rgba(128,218,251,0.06)"/>
                    <circle cx="24" cy="23" r="4" fill="#34d399"/>
                    <text x="35" y="27" fill="#ffffff" font-size="10.5" font-weight="700" font-family="IBM Plex Sans Arabic, sans-serif">شوبيفاي العالمي • قفزة 7 أيام</text>
                    <rect x="310" y="13" width="90" height="20" rx="10" fill="rgba(52,211,153,0.16)" stroke="rgba(52,211,153,0.45)"/>
                    <text x="355" y="26.5" text-anchor="middle" fill="#34d399" font-size="9.5" font-weight="700" font-family="IBM Plex Sans Arabic, sans-serif">£3.02M / أسبوع</text>

                    <!-- Market Region Pills -->
                    <rect x="22" y="54" width="118" height="44" rx="10" fill="url(#csCardBg3)" stroke="rgba(128,218,251,0.25)"/>
                    <text x="81" y="72" text-anchor="middle" fill="#94a3b8" font-size="8.5" font-family="IBM Plex Sans Arabic, sans-serif">السوق البريطاني</text>
                    <text x="81" y="88" text-anchor="middle" fill="#34d399" font-size="11" font-weight="700" font-family="IBM Plex Sans Arabic, sans-serif">46% من المبيعات</text>

                    <rect x="151" y="54" width="118" height="44" rx="10" fill="url(#csCardBg3)" stroke="rgba(128,218,251,0.25)"/>
                    <text x="210" y="72" text-anchor="middle" fill="#94a3b8" font-size="8.5" font-family="IBM Plex Sans Arabic, sans-serif">السوق الأمريكي</text>
                    <text x="210" y="88" text-anchor="middle" fill="#80dafb" font-size="11" font-weight="700" font-family="IBM Plex Sans Arabic, sans-serif">38% من المبيعات</text>

                    <rect x="280" y="54" width="118" height="44" rx="10" fill="url(#csCardBg3)" stroke="rgba(128,218,251,0.25)"/>
                    <text x="339" y="72" text-anchor="middle" fill="#94a3b8" font-size="8.5" font-family="IBM Plex Sans Arabic, sans-serif">السوق الكندي</text>
                    <text x="339" y="88" text-anchor="middle" fill="#e2e8f0" font-size="11" font-weight="700" font-family="IBM Plex Sans Arabic, sans-serif">16% من المبيعات</text>

                    <!-- 7-Day Daily Surge Bars -->
                    <rect x="22" y="110" width="376" height="134" rx="12" fill="url(#csCardBg3)" stroke="rgba(128,218,251,0.28)"/>
                    <text x="38" y="131" fill="#94a3b8" font-size="9.5" font-family="IBM Plex Sans Arabic, sans-serif">تدفق الطلبات اليومي خلال الـ 7 أيام</text>
                    <text x="382" y="131" text-anchor="end" fill="#34d399" font-size="10" font-weight="700" font-family="IBM Plex Sans Arabic, sans-serif">+24,000 طلب • تحويل 1.86%</text>

                    <g fill="rgba(128,218,251,0.35)">
                        <rect x="44" y="182" width="34" height="40" rx="5"/>
                        <rect x="92" y="170" width="34" height="52" rx="5" fill="rgba(128,218,251,0.5)"/>
                        <rect x="140" y="158" width="34" height="64" rx="5" fill="rgba(128,218,251,0.65)"/>
                        <rect x="188" y="152" width="34" height="70" rx="5" fill="#80dafb"/>
                        <rect x="236" y="144" width="34" height="78" rx="5" fill="#80dafb"/>
                        <rect x="284" y="138" width="34" height="84" rx="5" fill="#34d399"/>
                        <rect x="332" y="132" width="34" height="90" rx="5" fill="#34d399"/>
                    </g>
                    <text x="61" y="235" text-anchor="middle" fill="#94a3b8" font-size="8" font-family="IBM Plex Sans Arabic, sans-serif">يوم 1</text>
                    <text x="109" y="235" text-anchor="middle" fill="#94a3b8" font-size="8" font-family="IBM Plex Sans Arabic, sans-serif">يوم 2</text>
                    <text x="157" y="235" text-anchor="middle" fill="#94a3b8" font-size="8" font-family="IBM Plex Sans Arabic, sans-serif">يوم 3</text>
                    <text x="205" y="235" text-anchor="middle" fill="#80dafb" font-size="8" font-family="IBM Plex Sans Arabic, sans-serif">يوم 4</text>
                    <text x="253" y="235" text-anchor="middle" fill="#80dafb" font-size="8" font-family="IBM Plex Sans Arabic, sans-serif">يوم 5</text>
                    <text x="301" y="235" text-anchor="middle" fill="#34d399" font-size="8" font-family="IBM Plex Sans Arabic, sans-serif">يوم 6</text>
                    <text x="349" y="235" text-anchor="middle" fill="#34d399" font-size="8" font-weight="700" font-family="IBM Plex Sans Arabic, sans-serif">يوم 7</text>
                </svg>
            `
        }
    };

    function renderCaseStudy(key) {
        const cs = caseStudies[key];
        if (!cs) return;

        let flowHtml = cs.flowSteps.map((s, idx) => `
            <div class="cs-flow-node cs-flow-${s.tone}">
                <span class="cs-flow-step">${s.step}</span>
                <strong>${s.label}</strong>
            </div>
            ${idx < cs.flowSteps.length - 1 ? '<span class="cs-flow-arrow" aria-hidden="true">←</span>' : ''}
        `).join("");

        let widgetsHtml = cs.metrics.map(m => `
            <div class="cs-metric-widget glass-card">
                <div class="cs-metric-num" dir="ltr">${m.val}</div>
                <div class="cs-metric-lbl">${m.lbl}</div>
            </div>
        `).join("");

        csContentBox.innerHTML = `
            <div class="cs-grid">
                <div class="cs-main">
                    <span class="bento-kicker">${cs.badge}</span>
                    <h3>${cs.title}</h3>

                    <div class="cs-flow-strip" aria-label="ملخص مسار النجاح">
                        ${flowHtml}
                    </div>
                    
                    <div class="cs-section">
                        <h4>التحدي التسويقي</h4>
                        <p>${cs.challenge}</p>
                    </div>
                    
                    <div class="cs-section">
                        <h4>الاستراتيجية والتنفيذ</h4>
                        <p>${cs.execution}</p>
                    </div>
                    
                    <div class="cs-section">
                        <h4>النتائج والعائد الصافي</h4>
                        <p>${cs.results}</p>
                    </div>

                    <div class="cs-actions-row">
                        <a href="#getting-started" class="btn btn-primary cs-action-cta" data-cs-request="${cs.title}">اطلب تطبيق نفس الخطة لمتجرك ↗</a>
                        <button type="button" class="btn btn-secondary cs-proof-btn" data-jump-portfolio="${cs.portfolioFilter}">شاهد إثباتات هذه القناة في المعرض</button>
                    </div>
                </div>
                <div class="cs-sidebar">
                    <div class="cs-visual-card">
                        ${cs.svg}
                    </div>
                    <div class="cs-metrics-grid">
                        ${widgetsHtml}
                    </div>
                </div>
            </div>
        `;

        const proofBtn = csContentBox.querySelector("[data-jump-portfolio]");
        if (proofBtn) {
            proofBtn.addEventListener("click", () => {
                const cat = proofBtn.getAttribute("data-jump-portfolio");
                const tab = filterTabs.querySelector(`[data-filter="${cat}"]`);
                if (tab) tab.click();
                document.getElementById("portfolio").scrollIntoView({ behavior: "smooth" });
            });
        }

        const reqBtn = csContentBox.querySelector("[data-cs-request]");
        if (reqBtn) {
            reqBtn.addEventListener("click", () => {
                const bottleneck = document.getElementById("brandBottleneck");
                if (bottleneck) {
                    bottleneck.value = `أرغب في تطبيق خطة مشابهة لدراسة الحالة: ${cs.title}`;
                }
            });
        }
    }

    // Salla & Zid Showcase shortcut buttons
    document.querySelectorAll("[data-jump-filter]").forEach(btn => {
        btn.addEventListener("click", () => {
            const targetCat = btn.getAttribute("data-jump-filter");
            const tab = filterTabs.querySelector(`[data-filter="${targetCat}"]`);
            if (tab) tab.click();
        });
    });

    document.querySelectorAll("[data-jump-cs]").forEach(btn => {
        btn.addEventListener("click", () => {
            const targetCs = btn.getAttribute("data-jump-cs");
            const csBtn = document.querySelector(`.cs-nav-btn[data-cs="${targetCs}"]`);
            if (csBtn) csBtn.click();
        });
    });

    // Case study navigation clicks
    csNavButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            csNavButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            
            const key = btn.getAttribute("data-cs");
            renderCaseStudy(key);
        });
    });

    // ==========================================================================
    // STATS COUNT-UP ANIMATION
    // ==========================================================================
    function initStatsCounter() {
        const statsSection = document.getElementById("stats");
        const counters = document.querySelectorAll(".count-up");
        let animated = false;

        const countUp = (counter) => {
            const target = +counter.getAttribute("data-target");
            const speed = 100; // lower is faster
            let count = 0;

            const updateCount = () => {
                const inc = target / speed;
                count += inc;
                
                if (count < target) {
                    counter.innerText = Math.floor(count);
                    setTimeout(updateCount, 15);
                } else {
                    counter.innerText = target;
                }
            };

            updateCount();
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !animated) {
                    counters.forEach(counter => countUp(counter));
                    animated = true;
                }
            });
        }, { threshold: 0.15 });

        if (statsSection) observer.observe(statsSection);
    }

    // ==========================================================================
    // ACTIVE NAVIGATION LINKS HIGHLIGHTS ON SCROLL
    // ==========================================================================
    function initActiveNavHighlight() {
        const sections = document.querySelectorAll("section");
        const navLinks = document.querySelectorAll(".nav-link");

        window.addEventListener("scroll", () => {
            let current = "";
            sections.forEach(section => {
                const sectionTop = section.offsetTop;
                const sectionHeight = section.clientHeight;
                if (window.scrollY >= sectionTop - 120) {
                    current = section.getAttribute("id");
                }
            });

            navLinks.forEach(link => {
                link.classList.remove("active");
                if (link.getAttribute("href") === `#${current}`) {
                    link.classList.add("active");
                }
            });
        });
    }

    // ==========================================================================
    // INITIALIZATION CALLS
    // ==========================================================================
    renderGrid("all");
    initPdfViewer();
    renderCaseStudy("kesraa");
    initStatsCounter();
    initActiveNavHighlight();

    // ==========================================================================
    // MULTI-STEP DISCOVERY FORM (ONBOARDING WIZARD)
    // ==========================================================================
    const discoveryForm = document.getElementById("discoveryForm");
    const formSteps = document.querySelectorAll(".form-step");
    const stepDots = document.querySelectorAll(".step-dot");
    const progressBar = document.getElementById("progressBar");
    const prevStepBtn = document.getElementById("prevStepBtn");
    const nextStepBtn = document.getElementById("nextStepBtn");
    const formSuccessMessage = document.getElementById("formSuccessMessage");
    
    let currentStep = 1;
    const totalSteps = 3;

    function updateFormSteps() {
        // Hide/Show steps
        formSteps.forEach(step => {
            step.classList.remove("active");
            if (parseInt(step.getAttribute("data-step")) === currentStep) {
                step.classList.add("active");
            }
        });

        // Update step dots
        stepDots.forEach(dot => {
            const stepNum = parseInt(dot.getAttribute("data-step"));
            dot.classList.remove("active", "completed");
            if (stepNum === currentStep) {
                dot.classList.add("active");
            } else if (stepNum < currentStep) {
                dot.classList.add("completed");
            }
        });

        // Update progress bar
        const progressPct = ((currentStep) / totalSteps) * 100;
        progressBar.style.width = `${progressPct}%`;

        // Update navigation buttons
        if (currentStep === 1) {
            prevStepBtn.style.display = "none";
            nextStepBtn.textContent = "الخطوة التالية";
        } else if (currentStep === totalSteps) {
            prevStepBtn.style.display = "block";
            nextStepBtn.textContent = "إرسال طلب الاستشارة المجانية";
        } else {
            prevStepBtn.style.display = "block";
            nextStepBtn.textContent = "الخطوة التالية";
        }
    }

    function validateStep(step) {
        let valid = true;
        const currentStepEl = document.querySelector(`.form-step[data-step="${step}"]`);
        if (!currentStepEl) return true;

        const inputs = currentStepEl.querySelectorAll("input[required], select[required], textarea[required]");
        inputs.forEach(input => {
            input.classList.remove("error");
            
            if (!input.value.trim()) {
                input.classList.add("error");
                valid = false;
            }
            
            if (input.type === "email" && input.value) {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(input.value)) {
                    input.classList.add("error");
                    valid = false;
                }
            }
            
            if (input.type === "url" && input.value) {
                try {
                    new URL(input.value);
                } catch (_) {
                    // Try adding http:// for common URL inputs
                    if(!input.value.startsWith('http://') && !input.value.startsWith('https://')) {
                        input.value = 'https://' + input.value;
                    } else {
                        input.classList.add("error");
                        valid = false;
                    }
                }
            }
        });

        return valid;
    }

    nextStepBtn.addEventListener("click", () => {
        if (!validateStep(currentStep)) return;

        if (currentStep < totalSteps) {
            currentStep++;
            updateFormSteps();
        } else {
            // Form Submission logic
            nextStepBtn.textContent = "جاري الإرسال...";
            nextStepBtn.disabled = true;

            const brandName = document.getElementById('brandName').value.trim();
            const brandUrl = document.getElementById('brandUrl').value.trim();
            const brandRevSel = document.getElementById('brandRev');
            const brandSpendSel = document.getElementById('brandSpend');
            const brandEmail = document.getElementById('brandEmail').value.trim();
            const brandWhatsApp = document.getElementById('brandWhatsApp').value.trim();
            const brandBottleneck = document.getElementById('brandBottleneck').value.trim();

            const revLabel = brandRevSel.options[brandRevSel.selectedIndex]?.text || brandRevSel.value;
            const spendLabel = brandSpendSel.options[brandSpendSel.selectedIndex]?.text || brandSpendSel.value;

            const waText = [
                "السلام عليكم فريق SYS For Marketing، أرسلت طلب تدقيق ونمو عبر الموقع:",
                `- الاسم / المتجر: ${brandName}`,
                `- الرابط: ${brandUrl}`,
                `- المبيعات الشهرية: ${revLabel}`,
                `- ميزانية الإعلانات: ${spendLabel}`,
                `- البريد: ${brandEmail}`,
                `- الجوال: ${brandWhatsApp}`,
                brandBottleneck ? `- أبرز تحدي: ${brandBottleneck}` : ""
            ].filter(Boolean).join("\n");

            const waLink = document.getElementById("discoveryWhatsAppLink");
            if (waLink) {
                waLink.href = `https://wa.me/9660591414070?text=${encodeURIComponent(waText)}`;
            }

            const formData = new FormData();
            formData.append("_subject", "New Discovery Form Submission (thesys.sa)");
            formData.append("Brand Name", brandName);
            formData.append("Website", brandUrl);
            formData.append("Monthly Revenue", revLabel);
            formData.append("Ad Spend", spendLabel);
            formData.append("Email", brandEmail);
            formData.append("WhatsApp", brandWhatsApp);
            formData.append("Bottleneck", brandBottleneck);

            fetch('/api/submit-form', {
                method: 'POST',
                body: formData,
                headers: { 'Accept': 'application/json' }
            }).catch(() => {
                // Static hosting fallback: WhatsApp handoff CTA is shown cleanly
            }).finally(() => {
                discoveryForm.style.display = "none";
                document.querySelector(".form-progress").style.display = "none";
                formSuccessMessage.style.display = "block";
                nextStepBtn.textContent = "إرسال طلب الاستشارة المجانية";
                nextStepBtn.disabled = false;
            });
        }
    });

    prevStepBtn.addEventListener("click", () => {
        if (currentStep > 1) {
            currentStep--;
            updateFormSteps();
        }
    });

    // ==========================================================================
    // HIRE ME DIRECT ADVISORY MODAL
    // ==========================================================================
    const hireMeModal = document.getElementById("hireMeModal");
    const hireMeTriggers = [
        document.getElementById("hireMeTrigger"),
        document.getElementById("heroHireMeTrigger")
    ];
    const closeHireModal = document.getElementById("closeHireModal");
    const hireMeForm = document.getElementById("hireMeForm");
    const modalSuccessMessage = document.getElementById("modalSuccessMessage");

    function openModal() {
        hireMeModal.classList.add("active");
        document.body.style.overflow = "hidden";
        // Reset form and messaging
        hireMeForm.reset();
        hireMeForm.style.display = "block";
        modalSuccessMessage.style.display = "none";
        // Clear errors
        hireMeForm.querySelectorAll(".error").forEach(el => el.classList.remove("error"));
    }

    function closeModal() {
        hireMeModal.classList.remove("active");
        document.body.style.overflow = "";
    }

    hireMeTriggers.forEach(trigger => {
        if (trigger) {
            trigger.addEventListener("click", (e) => {
                e.preventDefault();
                openModal();
            });
        }
    });

    if (closeHireModal) {
        closeHireModal.addEventListener("click", closeModal);
    }

    hireMeModal.addEventListener("click", (e) => {
        if (e.target === hireMeModal) {
            closeModal();
        }
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && hireMeModal.classList.contains("active")) {
            closeModal();
        }
    });

    hireMeForm.addEventListener("submit", (e) => {
        e.preventDefault();
        
        // Validate modal form
        let valid = true;
        const inputs = hireMeForm.querySelectorAll("input[required], select[required]");
        inputs.forEach(input => {
            input.classList.remove("error");
            if (!input.value.trim()) {
                input.classList.add("error");
                valid = false;
            }
            if (input.type === "email" && input.value) {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(input.value)) {
                    input.classList.add("error");
                    valid = false;
                }
            }
        });

        if (!valid) return;

        const btn = hireMeForm.querySelector("button[type='submit']");
        const originalText = btn.textContent;
        btn.textContent = "جاري الإرسال...";
        btn.disabled = true;

        const hireName = document.getElementById('hireName').value.trim();
        const hireWebsite = document.getElementById('hireWebsite').value.trim();
        const hireBudgetSel = document.getElementById('hireBudget');
        const hireServiceSel = document.getElementById('hireService');
        const hireEmail = document.getElementById('hireEmail').value.trim();
        const hireWhatsApp = document.getElementById('hireWhatsApp').value.trim();

        const budgetLabel = hireBudgetSel.options[hireBudgetSel.selectedIndex]?.text || hireBudgetSel.value;
        const serviceLabel = hireServiceSel.options[hireServiceSel.selectedIndex]?.text || hireServiceSel.value;

        const waMsg = [
            "السلام عليكم فريق SYS For Marketing، أرغب بالتعاقد معكم:",
            `- الاسم: ${hireName}`,
            `- رابط المتجر: ${hireWebsite}`,
            `- نوع الشراكة: ${serviceLabel}`,
            `- الميزانية المستهدفة: ${budgetLabel}`,
            `- البريد: ${hireEmail}`,
            `- الجوال: ${hireWhatsApp}`
        ].join("\n");

        const modalWaLink = document.getElementById("modalWhatsAppLink");
        if (modalWaLink) {
            modalWaLink.href = `https://wa.me/9660591414070?text=${encodeURIComponent(waMsg)}`;
        }

        const formData = new FormData();
        formData.append("_subject", "New Hire Us Application (thesys.sa)");
        formData.append("Name", hireName);
        formData.append("Website", hireWebsite);
        formData.append("Monthly Budget", budgetLabel);
        formData.append("Service", serviceLabel);
        formData.append("Email", hireEmail);
        formData.append("WhatsApp", hireWhatsApp);

        fetch('/api/submit-form', {
            method: 'POST',
            body: formData,
            headers: { 'Accept': 'application/json' }
        }).catch(() => {
            // Static hosting fallback: WhatsApp handoff CTA is shown cleanly
        }).finally(() => {
            hireMeForm.style.display = "none";
            modalSuccessMessage.style.display = "block";
            btn.textContent = originalText;
            btn.disabled = false;
        });
    });

    // ==========================================================================
    // CONVERSION UX: SCROLL PROGRESS, STICKY MOBILE CTA, ROI CALCULATOR, PACKAGES & FAQ
    // ==========================================================================
    const scrollProgressBar = document.getElementById("scrollProgressBar");
    const mobileStickyCta = document.getElementById("mobileStickyCta");

    window.addEventListener("scroll", () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        if (scrollProgressBar && docHeight > 0) {
            const pct = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
            scrollProgressBar.style.width = `${pct}%`;
        }
        if (mobileStickyCta) {
            if (scrollTop > 320) {
                mobileStickyCta.classList.add("visible");
            } else {
                mobileStickyCta.classList.remove("visible");
            }
        }
    }, { passive: true });

    // Package CTA buttons -> open Hire Modal with matching service pre-selected
    document.querySelectorAll(".pkg-cta-btn").forEach(pkgBtn => {
        pkgBtn.addEventListener("click", () => {
            const serviceVal = pkgBtn.getAttribute("data-pkg-service");
            openModal();
            const serviceSelect = document.getElementById("hireService");
            if (serviceSelect && serviceVal) {
                serviceSelect.value = serviceVal;
            }
        });
    });

    // FAQ Accordion
    document.querySelectorAll(".faq-question").forEach(btn => {
        btn.addEventListener("click", () => {
            const item = btn.closest(".faq-item");
            const wasActive = item.classList.contains("active");
            document.querySelectorAll(".faq-item").forEach(el => el.classList.remove("active"));
            if (!wasActive) {
                item.classList.add("active");
            }
        });
    });

    // Interactive Saudi ROI Calculator
    const roiSlider = document.getElementById("roiBudgetSlider");
    const roiReadout = document.getElementById("roiBudgetReadout");
    const roiEstRevenue = document.getElementById("roiEstRevenue");
    const roiEstRoas = document.getElementById("roiEstRoas");
    const roiChannels = document.getElementById("roiChannels");
    const roiApplyBtn = document.getElementById("roiApplyBtn");

    if (roiSlider) {
        let roiPlatform = "salla";
        let roiStage = "growth";

        const channelMap = {
            salla: "سناب شات + تيك توك + جوجل PMax",
            zid: "سناب شات + كتالوج زد + ميتا",
            shopify: "ميتا + جوجل PMax + تيك توك"
        };

        const roasBenchmarks = {
            launch: [3.2, 4.8],
            growth: [4.2, 6.4],
            scale: [5.0, 7.8]
        };

        function updateRoiCalculator() {
            const budget = Number(roiSlider.value);
            roiReadout.textContent = `${budget.toLocaleString("en-US")} ريال`;

            const [minRoas, maxRoas] = roasBenchmarks[roiStage] || [4.0, 6.0];
            const minRev = Math.round(budget * minRoas);
            const maxRev = Math.round(budget * maxRoas);
            const midRev = Math.round((minRev + maxRev) / 2);

            roiEstRevenue.textContent = `${minRev.toLocaleString("en-US")} - ${maxRev.toLocaleString("en-US")} ريال`;
            roiEstRoas.textContent = `${minRoas.toFixed(1)}x - ${maxRoas.toFixed(1)}x`;
            roiChannels.textContent = channelMap[roiPlatform] || channelMap.salla;

            const spendBar = document.getElementById("roiSpendBar");
            const revBar = document.getElementById("roiRevBar");
            const barSpendLbl = document.getElementById("roiBarSpendLbl");
            const barRevLbl = document.getElementById("roiBarRevLbl");
            if (spendBar && revBar && barSpendLbl && barRevLbl) {
                barSpendLbl.textContent = `${budget.toLocaleString("en-US")} ريال`;
                barRevLbl.textContent = `${midRev.toLocaleString("en-US")} ريال`;
                const spendPct = Math.max(12, Math.min(35, Math.round((budget / midRev) * 100)));
                spendBar.style.width = `${spendPct}%`;
                revBar.style.width = `${Math.min(100, Math.round(68 + maxRoas * 4))}%`;
            }

            document.querySelectorAll(".roi-preset-btn").forEach(b => {
                b.classList.toggle("active", Number(b.getAttribute("data-budget")) === budget);
            });
        }

        document.querySelectorAll("#roiPlatformGroup .roi-pill").forEach(pill => {
            pill.addEventListener("click", () => {
                document.querySelectorAll("#roiPlatformGroup .roi-pill").forEach(p => p.classList.remove("active"));
                pill.classList.add("active");
                roiPlatform = pill.getAttribute("data-platform");
                updateRoiCalculator();
            });
        });

        document.querySelectorAll("#roiStageGroup .roi-pill").forEach(pill => {
            pill.addEventListener("click", () => {
                document.querySelectorAll("#roiStageGroup .roi-pill").forEach(p => p.classList.remove("active"));
                pill.classList.add("active");
                roiStage = pill.getAttribute("data-stage");
                updateRoiCalculator();
            });
        });

        document.querySelectorAll(".roi-preset-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                roiSlider.value = btn.getAttribute("data-budget");
                updateRoiCalculator();
            });
        });

        roiSlider.addEventListener("input", updateRoiCalculator);

        if (roiApplyBtn) {
            roiApplyBtn.addEventListener("click", () => {
                const budget = Number(roiSlider.value);
                const spendSelect = document.getElementById("brandSpend");
                if (spendSelect) {
                    if (budget < 7500) spendSelect.value = "under-7.5k";
                    else if (budget <= 35000) spendSelect.value = "7.5k-35k";
                    else if (budget <= 110000) spendSelect.value = "35k-110k";
                    else spendSelect.value = "over-110k";
                }
                const bottleneckBox = document.getElementById("brandBottleneck");
                if (bottleneckBox && !bottleneckBox.value.trim()) {
                    const platformNames = { salla: "سلة", zid: "زد", shopify: "شوبيفاي" };
                    bottleneckBox.value = `أرغب في خطة نمو لمتجري على منصة ${platformNames[roiPlatform]} بميزانية شهرية تقريبية ${budget.toLocaleString("en-US")} ريال.`;
                }
            });
        }

        updateRoiCalculator();
    }

    // Subtle mouse spotlight tracking on desktop cards
    if (window.matchMedia("(pointer: fine)").matches) {
        document.querySelectorAll(".glass-card, .platform-card, .package-card").forEach(card => {
            card.addEventListener("mousemove", (e) => {
                const rect = card.getBoundingClientRect();
                card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
                card.style.setProperty("--my", `${e.clientY - rect.top}px`);
            });
        });
    }
});
