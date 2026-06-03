/* =========================================
   WYLL Theme JS v2 — Complete
   ========================================= */
(function(){
  'use strict';

  /* ---- HEADER OFFSET ---- */
  function setHeaderOffset(){
    var ann = document.querySelector('.ann-bar');
    var hdr = document.querySelector('.site-header');
    if(!hdr) return;
    if(ann){
      hdr.style.top = ann.offsetHeight + 'px';
    }
  }
  setHeaderOffset();
  window.addEventListener('resize', setHeaderOffset);

  /* ---- SCROLL HEADER ---- */
  var header = document.querySelector('.site-header');
  window.addEventListener('scroll', function(){
    if(!header) return;
    header.classList.toggle('scrolled', window.scrollY > 40);
  }, {passive:true});

  document.querySelectorAll('.header-nav__item').forEach(function(item){
    var dropdown = item.querySelector('.header-dropdown');
    if(!dropdown) return;
    var timer;
    function keepOpen(){
      clearTimeout(timer);
      item.classList.add('dropdown-open');
    }
    function delayedClose(){
      clearTimeout(timer);
      timer = setTimeout(function(){ item.classList.remove('dropdown-open'); }, 3500);
    }
    item.addEventListener('mouseenter', keepOpen);
    item.addEventListener('focusin', keepOpen);
    item.addEventListener('mouseleave', delayedClose);
    item.addEventListener('focusout', delayedClose);
  });

  /* ---- SEARCH OVERLAY ---- */
  var searchOverlay = document.querySelector('.search-overlay');
  var searchInput   = document.querySelector('.search-overlay__input');
  var searchResults = document.querySelector('[data-search-results]');
  var searchTimer;
  document.querySelectorAll('[data-open-search]').forEach(function(btn){
    btn.addEventListener('click', function(e){
      e.preventDefault();
      if(searchOverlay){ searchOverlay.classList.add('open'); searchOverlay.setAttribute('aria-hidden', 'false'); if(searchInput) searchInput.focus(); }
    });
  });
  document.querySelectorAll('[data-close-search]').forEach(function(btn){
    btn.addEventListener('click', function(){ if(searchOverlay){ searchOverlay.classList.remove('open'); searchOverlay.setAttribute('aria-hidden', 'true'); } });
  });
  function renderSearchResults(products, query){
    if(!searchResults) return;
    if(!query){
      searchResults.innerHTML = '<p class="search-results__hint">Type a product name, style, colour, or mirror size.</p>';
      return;
    }
    if(!products.length){
      searchResults.innerHTML = '<p class="search-results__hint">No products found. Try another keyword.</p>';
      return;
    }
    searchResults.innerHTML = products.map(function(product){
      var image = product.image ? '<img src="' + escapeHTML(product.image) + '" alt="' + escapeHTML(product.title) + '">' : '<span></span>';
      return '<a class="search-result" href="' + escapeHTML(product.url) + '">' + image + '<div><strong>' + escapeHTML(product.title) + '</strong><small>' + escapeHTML(product.price || '') + '</small></div></a>';
    }).join('') + '<a class="search-results__all" href="/search?type=product&q=' + encodeURIComponent(query) + '">View all results</a>';
  }
  function fetchSearchResults(query){
    if(!query || query.length < 2){ renderSearchResults([], query); return; }
    fetch('/search/suggest.json?q=' + encodeURIComponent(query) + '&resources[type]=product&resources[limit]=6')
      .then(function(r){ return r.json(); })
      .then(function(data){
        var products = (((data || {}).resources || {}).results || {}).products || [];
        renderSearchResults(products.map(function(product){
          return {
            title: product.title,
            url: product.url,
            image: product.image && (product.image.url || product.image),
            price: product.price
          };
        }), query);
      })
      .catch(function(){ renderSearchResults([], query); });
  }
  if(searchInput){
    searchInput.addEventListener('input', function(){
      var query = this.value.trim();
      clearTimeout(searchTimer);
      searchTimer = setTimeout(function(){ fetchSearchResults(query); }, 180);
    });
  }
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape'){
      if(searchOverlay){ searchOverlay.classList.remove('open'); searchOverlay.setAttribute('aria-hidden', 'true'); }
      closeMobileDrawer();
      closeCart();
      closeWishlist();
      closeZoom();
      closeAuthModal();
    }
  });

  /* ---- MOBILE DRAWER ---- */
  var mobileDrawer = document.querySelector('.mobile-drawer');
  var menuToggle   = document.querySelector('.menu-toggle');
  function openMobileDrawer(){
    if(mobileDrawer){ mobileDrawer.classList.add('open'); document.body.style.overflow='hidden'; }
    if(menuToggle) menuToggle.classList.add('open');
  }
  function closeMobileDrawer(){
    if(mobileDrawer){ mobileDrawer.classList.remove('open'); document.body.style.overflow=''; }
    if(menuToggle) menuToggle.classList.remove('open');
  }
  if(menuToggle) menuToggle.addEventListener('click', function(){
    mobileDrawer && mobileDrawer.classList.contains('open') ? closeMobileDrawer() : openMobileDrawer();
  });
  var drawerOverlay = document.querySelector('.mobile-drawer__overlay');
  if(drawerOverlay) drawerOverlay.addEventListener('click', closeMobileDrawer);
  document.querySelectorAll('[data-close-drawer]').forEach(function(el){
    el.addEventListener('click', closeMobileDrawer);
  });

  /* Mobile sub-nav accordion */
  document.querySelectorAll('.mobile-nav__toggle').forEach(function(btn){
    btn.addEventListener('click', function(){
      var sub = this.closest('.mobile-nav__item').querySelector('.mobile-nav__sub');
      if(sub) sub.classList.toggle('open');
    });
  });

  /* ---- CART DRAWER ---- */
  var cartOverlay = document.querySelector('.cart-overlay');
  var cartDrawer  = document.querySelector('.cart-drawer');
  function openCart(){
    if(cartOverlay) cartOverlay.classList.add('open');
    if(cartDrawer)  cartDrawer.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeCart(){
    if(cartOverlay) cartOverlay.classList.remove('open');
    if(cartDrawer)  cartDrawer.classList.remove('open');
    if(!wishlistDrawer || !wishlistDrawer.classList.contains('open')) document.body.style.overflow = '';
  }
  document.querySelectorAll('[data-open-cart]').forEach(function(btn){
    btn.addEventListener('click', function(e){ e.preventDefault(); openCart(); });
  });
  if(cartOverlay) cartOverlay.addEventListener('click', closeCart);
  document.querySelectorAll('[data-close-cart]').forEach(function(el){
    el.addEventListener('click', closeCart);
  });

  /* ---- WISHLIST DRAWER ---- */
  var wishlistOverlay = document.querySelector('.wishlist-overlay');
  var wishlistDrawer  = document.querySelector('.wishlist-drawer');
  function openWishlist(){
    renderWishlistDrawer();
    if(wishlistOverlay) wishlistOverlay.classList.add('open');
    if(wishlistDrawer)  wishlistDrawer.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeWishlist(){
    if(wishlistOverlay) wishlistOverlay.classList.remove('open');
    if(wishlistDrawer)  wishlistDrawer.classList.remove('open');
    if(!cartDrawer || !cartDrawer.classList.contains('open')) document.body.style.overflow = '';
  }
  document.querySelectorAll('[data-open-wishlist]').forEach(function(btn){
    btn.addEventListener('click', function(e){ e.preventDefault(); openWishlist(); });
  });
  if(wishlistOverlay) wishlistOverlay.addEventListener('click', closeWishlist);
  document.querySelectorAll('[data-close-wishlist]').forEach(function(el){
    el.addEventListener('click', closeWishlist);
  });

  /* ---- HERO SLIDESHOW ---- */
  var slides = document.querySelectorAll('.hero__slide');
  var dots   = document.querySelectorAll('.hero__dot');
  var heroIdx = 0;
  var heroTimer;
  function goToSlide(n){
    slides.forEach(function(s){ s.classList.remove('active'); });
    dots.forEach(function(d){ d.classList.remove('active'); });
    heroIdx = (n + slides.length) % slides.length;
    if(slides[heroIdx]) slides[heroIdx].classList.add('active');
    if(dots[heroIdx])   dots[heroIdx].classList.add('active');
  }
  function nextSlide(){ goToSlide(heroIdx + 1); }
  function prevSlide(){ goToSlide(heroIdx - 1); }
  function startHeroAuto(){
    clearInterval(heroTimer);
    if(slides.length > 1) heroTimer = setInterval(nextSlide, 5000);
  }
  if(slides.length > 0){
    goToSlide(0);
    startHeroAuto();
    dots.forEach(function(dot, i){
      dot.addEventListener('click', function(){ goToSlide(i); startHeroAuto(); });
    });
    var prevBtn = document.querySelector('.hero__arrow--prev');
    var nextBtn = document.querySelector('.hero__arrow--next');
    if(prevBtn) prevBtn.addEventListener('click', function(){ prevSlide(); startHeroAuto(); });
    if(nextBtn) nextBtn.addEventListener('click', function(){ nextSlide(); startHeroAuto(); });
    /* Touch swipe */
    var heroEl = document.querySelector('.hero');
    if(heroEl){
      var tsX = 0;
      heroEl.addEventListener('touchstart', function(e){ tsX = e.touches[0].clientX; }, {passive:true});
      heroEl.addEventListener('touchend', function(e){
        var diff = tsX - e.changedTouches[0].clientX;
        if(Math.abs(diff) > 40){ diff > 0 ? nextSlide() : prevSlide(); startHeroAuto(); }
      }, {passive:true});
    }
  }

  /* ---- FAQ ACCORDION ---- */
  document.querySelectorAll('.faq-q').forEach(function(btn){
    btn.addEventListener('click', function(){
      var item = this.closest('.faq-item');
      var isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(function(el){ el.classList.remove('open'); });
      if(!isOpen) item.classList.add('open');
    });
  });

  var productVariants = [];
  var variantsJson = document.getElementById('ProductVariantsJson');
  if(variantsJson){
    try { productVariants = JSON.parse(variantsJson.textContent || '[]'); }
    catch(e){ productVariants = []; }
  }

  function selectedProductOptions(){
    var opts = [];
    document.querySelectorAll('.pdp-option').forEach(function(optionEl){
      var active = optionEl.querySelector('.opt-btn.active, .color-swatch.active');
      if(!active) return;
      var pos = parseInt(active.dataset.optionPosition, 10) || (opts.length + 1);
      opts[pos - 1] = active.dataset.value || active.textContent.trim();
    });
    return opts;
  }

  function findSelectedVariant(){
    if(!productVariants.length) return null;
    var selected = selectedProductOptions();
    return productVariants.find(function(variant){
      return variant.options.every(function(value, index){ return selected[index] === value; });
    }) || null;
  }

  function setButtonState(button, enabled){
    if(!button) return;
    button.disabled = !enabled;
    button.classList.toggle('unavailable', !enabled);
  }

  function updateVariantId(){
    var variant = findSelectedVariant();
    var hiddenId = document.getElementById('ProductVariantId');
    var atc = document.querySelector('form[action*="/cart/add"] .pdp-atc');
    var buyNow = document.querySelector('[data-buy-now]');
    if(!variant){
      setButtonState(atc, false);
      setButtonState(buyNow, false);
      return;
    }
    if(hiddenId) hiddenId.value = variant.id;
    if(atc) atc.dataset.variantId = variant.id;
    if(buyNow) buyNow.dataset.variantId = variant.id;

    var price = document.getElementById('ProductPrice');
    if(price) price.textContent = formatMoney(variant.price);
    if(buyNow) buyNow.textContent = 'Buy Now — ' + formatMoney(variant.price);

    var mainImg = document.getElementById('MainProductImage');
    if(mainImg && variant.featured_image && variant.featured_image.src){
      mainImg.src = variant.featured_image.src;
      mainImg.alt = variant.featured_image.alt || mainImg.alt;
    }

    setButtonState(atc, variant.available);
    setButtonState(buyNow, variant.available);
    var atcText = atc && atc.querySelector('span');
    if(atcText) atcText.textContent = variant.available ? 'Add to Cart' : 'Sold Out';
  }

  function addVariantToCart(variantId, qty){
    return fetch('/cart/add.js', {
      method:'POST',
      headers:{'Content-Type':'application/json','Accept':'application/json'},
      body: JSON.stringify({id: variantId, quantity: qty || 1})
    }).then(function(r){
      if(!r.ok) throw new Error('Cart add failed');
      return r.json();
    });
  }

  /* ---- VARIANT / OPTION SELECTOR ---- */
  document.querySelectorAll('.opt-btn, .color-swatch').forEach(function(btn){
    btn.addEventListener('click', function(){
      var group = this.closest('.pdp-option__values') || this.closest('.variant-options');
      if(group){ group.querySelectorAll('.opt-btn,.color-swatch').forEach(function(b){ b.classList.remove('active'); }); }
      this.classList.add('active');
      var label = this.closest('.pdp-option') && this.closest('.pdp-option').querySelector('.pdp-option__label strong');
      if(label) label.textContent = this.dataset.value || this.textContent.trim();
      updateVariantId();
    });
  });
  updateVariantId();

  /* ---- QUANTITY BUTTONS ---- */
  document.querySelectorAll('.qty-btn, .quantity-btn').forEach(function(btn){
    btn.addEventListener('click', function(){
      var wrap = this.closest('.qty-wrap') || this.closest('.quantity-wrap') || this.closest('.cart-item__qty');
      if(!wrap) return;
      var inp = wrap.querySelector('input, .cart-item__qty-num');
      if(!inp) return;
      var v = parseInt(inp.value || inp.textContent) || 1;
      var action = this.dataset.action || (this.textContent.trim() === '+' ? 'plus' : 'minus');
      if(action === 'plus') v++;
      else if(action === 'minus' && v > 1) v--;
      inp.tagName === 'INPUT' ? (inp.value = v) : (inp.textContent = v);
    });
  });

  /* ---- PRODUCT GALLERY / ZOOM ---- */
  var productGallery = document.querySelector('.pdp-gallery');
  var galleryIndex = 0;
  function galleryThumbs(){
    return Array.prototype.slice.call(document.querySelectorAll('.pdp-gallery__thumb'));
  }
  function setGalleryImage(index){
    var thumbs = galleryThumbs();
    var mainImg = document.getElementById('MainProductImage');
    if(!mainImg || !thumbs.length) return;
    galleryIndex = (index + thumbs.length) % thumbs.length;
    thumbs.forEach(function(t){ t.classList.remove('active'); });
    var active = thumbs[galleryIndex];
    active.classList.add('active');
    var thumbImg = active.querySelector('img');
    mainImg.src = active.dataset.fullImage || (thumbImg ? thumbImg.src : mainImg.src);
    mainImg.alt = active.dataset.imageAlt || (thumbImg ? thumbImg.alt : mainImg.alt);
    if(zoomModal && zoomModal.classList.contains('open')) setZoomImage(mainImg.src, mainImg.alt);
  }
  document.querySelectorAll('.pdp-gallery__thumb, .product-gallery__thumb').forEach(function(thumb, index){
    thumb.addEventListener('click', function(){ setGalleryImage(index); });
    thumb.addEventListener('keydown', function(e){ if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setGalleryImage(index); } });
  });
  document.querySelectorAll('[data-gallery-prev]').forEach(function(btn){ btn.addEventListener('click', function(){ setGalleryImage(galleryIndex - 1); }); });
  document.querySelectorAll('[data-gallery-next]').forEach(function(btn){ btn.addEventListener('click', function(){ setGalleryImage(galleryIndex + 1); }); });
  if(productGallery){
    var galleryTouchX = 0;
    productGallery.addEventListener('touchstart', function(e){ galleryTouchX = e.touches[0].clientX; }, {passive:true});
    productGallery.addEventListener('touchend', function(e){
      var diff = galleryTouchX - e.changedTouches[0].clientX;
      if(Math.abs(diff) > 45) setGalleryImage(galleryIndex + (diff > 0 ? 1 : -1));
    }, {passive:true});
  }

  var zoomModal = document.querySelector('.pdp-zoom-modal');
  var zoomImg = document.querySelector('.pdp-zoom-modal__img');
  var zoomClose = document.querySelector('.pdp-zoom-modal__close');
  var zoomScale = 1;
  function applyZoomScale(){
    if(zoomImg) zoomImg.style.transform = 'scale(' + zoomScale + ')';
  }
  function setZoomImage(src, alt){
    if(!zoomImg) return;
    zoomImg.src = src;
    zoomImg.alt = alt || '';
    zoomScale = 1;
    applyZoomScale();
  }
  function closeZoom(){
    if(!zoomModal) return;
    zoomModal.classList.remove('open');
    zoomModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  document.querySelectorAll('.pdp-gallery__zoom, .pdp-gallery__main-img').forEach(function(el){
    el.addEventListener('click', function(){
      var mainImg = document.getElementById('MainProductImage');
      if(!zoomModal || !zoomImg || !mainImg) return;
      setZoomImage(mainImg.src, mainImg.alt);
      zoomModal.classList.add('open');
      zoomModal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    });
  });
  if(zoomClose) zoomClose.addEventListener('click', closeZoom);
  if(zoomModal) zoomModal.addEventListener('click', function(e){ if(e.target === zoomModal) closeZoom(); });
  document.querySelectorAll('[data-zoom-prev]').forEach(function(btn){ btn.addEventListener('click', function(){ setGalleryImage(galleryIndex - 1); }); });
  document.querySelectorAll('[data-zoom-next]').forEach(function(btn){ btn.addEventListener('click', function(){ setGalleryImage(galleryIndex + 1); }); });
  document.querySelectorAll('[data-zoom-in]').forEach(function(btn){ btn.addEventListener('click', function(){ zoomScale = Math.min(3, zoomScale + .25); applyZoomScale(); }); });
  document.querySelectorAll('[data-zoom-out]').forEach(function(btn){ btn.addEventListener('click', function(){ zoomScale = Math.max(1, zoomScale - .25); applyZoomScale(); }); });
  document.querySelectorAll('[data-zoom-reset]').forEach(function(btn){ btn.addEventListener('click', function(){ zoomScale = 1; applyZoomScale(); }); });

  document.querySelectorAll('.spotlight__colors .swatch').forEach(function(swatch){
    swatch.addEventListener('click', function(){
      var wrap = this.closest('.spotlight__colors');
      if(!wrap) return;
      wrap.querySelectorAll('.swatch').forEach(function(el){ el.classList.remove('active'); });
      this.classList.add('active');
      var label = wrap.querySelector('.spotlight__color-label');
      if(label) label.textContent = 'Colour: ' + (this.dataset.color || this.title || '');
      var section = this.closest('.spotlight');
      var img = section && section.querySelector('.spotlight__img-main');
      if(img && this.dataset.image){
        img.src = this.dataset.image;
        img.alt = (this.dataset.color || this.title || 'Selected colour') + ' mirror';
      }
    });
  });

  document.querySelectorAll('.pcard').forEach(function(card){
    var productLink = card.querySelector('.pcard__atc[href]');
    if(!productLink) return;
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'link');
    card.addEventListener('click', function(e){
      if(e.target.closest('a,button,input,select,textarea,label')) return;
      window.location.href = productLink.href;
    });
    card.addEventListener('keydown', function(e){
      if(e.key !== 'Enter') return;
      if(e.target.closest('a,button,input,select,textarea,label')) return;
      window.location.href = productLink.href;
    });
  });

  document.querySelectorAll('.pcard__img[data-hover-image]').forEach(function(img){
    var original = img.currentSrc || img.src;
    var hover = img.dataset.hoverImage;
    if(!hover) return;
    var preload = new Image();
    preload.src = hover;
    var card = img.closest('.pcard');
    if(!card) return;
    card.addEventListener('mouseenter', function(){ img.src = hover; });
    card.addEventListener('mouseleave', function(){ img.src = original; });
    card.addEventListener('focusin', function(){ img.src = hover; });
    card.addEventListener('focusout', function(){ img.src = original; });
  });

  /* ---- PRODUCT TABS ---- */
  document.querySelectorAll('.pdp-tab-btn').forEach(function(btn){
    btn.addEventListener('click', function(){
      var container = this.closest('.pdp-tabs');
      container.querySelectorAll('.pdp-tab-btn').forEach(function(b){ b.classList.remove('active'); });
      container.querySelectorAll('.pdp-tab-panel').forEach(function(p){ p.classList.remove('active'); });
      this.classList.add('active');
      var panel = document.getElementById(this.dataset.panel);
      if(panel) panel.classList.add('active');
    });
  });

  /* ---- ADD TO CART (AJAX) ---- */
  document.querySelectorAll('form[action*="/cart/add"] .pdp-atc, .pcard__quick-add').forEach(function(btn){
    btn.addEventListener('click', function(e){
      var form = this.closest('form');
      if (form && form.action && !form.action.includes('/cart/add')) {
        return; // Allow login, register, and contact forms to submit normally
      }
      e.preventDefault();
      var variantId = this.dataset.variantId ||
        (document.getElementById('ProductVariantId') && document.getElementById('ProductVariantId').value) ||
        this.closest('[data-variant-id]') && this.closest('[data-variant-id]').dataset.variantId;
      var qty = 1;
      if(!this.classList.contains('pcard__quick-add')){
        var qInp = document.querySelector('.qty-inp, .quantity-input');
        if(qInp) qty = parseInt(qInp.value) || 1;
      }
      if(!variantId){ openCart(); return; }
      var origText = this.querySelector('span') ? this.querySelector('span').textContent : this.textContent;
      var spanEl = this.querySelector('span') || this;
      this.classList.add('is-loading');
      spanEl.textContent = 'Adding...';
      var clickedButton = this;
      addVariantToCart(variantId, qty).then(function(data){
        clickedButton.classList.remove('is-loading');
        spanEl.textContent = '✓ Added!';
        refreshCart().then(function(){
          setTimeout(function(){ spanEl.textContent = origText; openCart(); }, 800);
        });
      }).catch(function(){
        clickedButton.classList.remove('is-loading');
        spanEl.textContent = 'Error — Retry';
        setTimeout(function(){ spanEl.textContent = origText; }, 1500);
      });
    });
  });

  document.querySelectorAll('[data-buy-now]').forEach(function(btn){
    btn.addEventListener('click', function(e){
      e.preventDefault();
      var variantId = this.dataset.variantId ||
        (document.getElementById('ProductVariantId') && document.getElementById('ProductVariantId').value);
      var qInp = document.querySelector('.qty-inp, .quantity-input');
      var qty = qInp ? (parseInt(qInp.value, 10) || 1) : 1;
      if(!variantId || this.disabled) return;
      var origText = this.textContent;
      this.textContent = 'Processing...';
      this.classList.add('is-loading');
      addVariantToCart(variantId, qty).then(function(){
        window.location.href = '/checkout';
      }).catch(function(){
        btn.classList.remove('is-loading');
        btn.textContent = 'Retry Buy Now';
        setTimeout(function(){ btn.textContent = origText; }, 1500);
      });
    });
  });

  function escapeHTML(str){
    return String(str || '').replace(/[&<>"']/g, function(ch){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[ch];
    });
  }

  function formatMoney(cents){
    if(window.Shopify && typeof window.Shopify.formatMoney === 'function'){
      return window.Shopify.formatMoney(cents);
    }
    return 'Rs. ' + (Number(cents || 0) / 100).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  function renderCartDrawer(cart){
    var countEl = document.querySelector('.cart-head__count');
    var bodyEl = document.querySelector('.cart-body');
    var subtotalEl = document.querySelector('.cart-subtotal__val');
    if(countEl){
      countEl.textContent = '(' + cart.item_count + ' item' + (cart.item_count === 1 ? '' : 's') + ')';
    }
    if(subtotalEl) subtotalEl.textContent = formatMoney(cart.total_price);
    if(!bodyEl) return;

    if(cart.item_count === 0){
      bodyEl.innerHTML = '<div class="cart-empty"><span class="cart-empty-icon">◻</span>Your cart is empty.<br>Find your mirror below.</div>';
      return;
    }

    bodyEl.innerHTML = cart.items.map(function(item){
      var image = item.image ? '<img class="cart-item__img" src="' + escapeHTML(item.image) + '" alt="' + escapeHTML(item.title) + '" loading="lazy">' : '';
      var variant = item.variant_title && item.variant_title !== 'Default Title' ? item.variant_title : '';
      var productUrl = item.url ? item.url.split('?')[0] : '#';
      var handle = productUrl.replace('/products/', '').split('/').pop();
      return '<div class="cart-item">' +
        image +
        '<div class="cart-item__info">' +
          '<p class="cart-item__name">' + escapeHTML(item.product_title || item.title) + '</p>' +
          '<p class="cart-item__variant">' + escapeHTML(variant) + '</p>' +
          '<p class="cart-item__price">' + formatMoney(item.final_price) + '</p>' +
          '<div class="cart-item__actions">' +
            '<div class="cart-item__qty">' +
              '<button class="cart-item__qty-btn" data-action="minus" data-item-key="' + escapeHTML(item.key) + '" data-quantity="' + item.quantity + '">−</button>' +
              '<span class="cart-item__qty-num">' + item.quantity + '</span>' +
              '<button class="cart-item__qty-btn" data-action="plus" data-item-key="' + escapeHTML(item.key) + '" data-quantity="' + item.quantity + '">+</button>' +
            '</div>' +
            '<button type="button" class="cart-item__save" data-move-cart-item-to-wishlist data-product-handle="' + escapeHTML(handle) + '" data-product-title="' + escapeHTML(item.product_title || item.title) + '" data-product-url="' + escapeHTML(productUrl) + '" data-variant-id="' + item.variant_id + '" data-item-key="' + escapeHTML(item.key) + '" data-image="' + escapeHTML(item.image || '') + '" data-price="' + formatMoney(item.final_price) + '">Save for later</button>' +
            '<button type="button" class="cart-item__remove" data-cart-remove data-item-key="' + escapeHTML(item.key) + '">Remove</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  function changeCartItemQuantity(itemKey, quantity){
    return fetch('/cart/change.js', {
      method: 'POST',
      headers: {'Content-Type':'application/json','Accept':'application/json'},
      body: JSON.stringify({id: itemKey, quantity: Math.max(0, quantity)})
    }).then(function(r){
      if(!r.ok) throw new Error('Cart update failed');
      return r.json();
    }).then(function(cart){
      renderCartDrawer(cart);
      updateCartCount(cart);
      return cart;
    });
  }

  function refreshCart(){
    return fetch('/cart.js').then(function(r){ return r.json(); }).then(function(cart){
      renderCartDrawer(cart);
      updateCartCount(cart);
      return cart;
    });
  }

  function updateCartCount(){
    var cartArg = arguments[0];
    var update = function(cart){
      if(cart.item_count > 0){
        var headerCart = document.querySelector('.header-action-btn[data-open-cart]');
        if(headerCart && !headerCart.querySelector('.cart-badge')){
          var headerBadge = document.createElement('span');
          headerBadge.className = 'cart-badge';
          headerCart.appendChild(headerBadge);
        }
        var mobileCart = document.querySelector('.mbn-item[data-open-cart]');
        if(mobileCart && !mobileCart.querySelector('.mbn-cart-badge')){
          var mobileBadge = document.createElement('span');
          mobileBadge.className = 'mbn-cart-badge';
          mobileCart.appendChild(mobileBadge);
        }
      }
      document.querySelectorAll('.cart-badge, .header-cart-count, .mbn-cart-badge').forEach(function(el){
        el.textContent = cart.item_count;
        el.style.display = cart.item_count > 0 ? 'flex' : 'none';
      });
    };
    if(cartArg){
      update(cartArg);
      return Promise.resolve(cartArg);
    }
    return fetch('/cart.js').then(function(r){ return r.json(); }).then(function(cart){
      update(cart);
      return cart;
    });
  }
  updateCartCount();

  /* ---- SCROLL FADE-IN ---- */
  var observer = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if(e.isIntersecting){ e.target.classList.add('visible'); observer.unobserve(e.target); }
    });
  }, {threshold:0.08, rootMargin:'0px 0px -40px 0px'});
  document.querySelectorAll('.fade-up').forEach(function(el){ observer.observe(el); });

  /* ---- MOBILE BOTTOM NAV ACTIVE ---- */
  var currentPath = window.location.pathname;
  document.querySelectorAll('.mbn-item').forEach(function(item){
    var href = item.getAttribute('href') || '';
    if(href && currentPath.startsWith(href) && href !== '/') item.classList.add('active');
    if(href === '/' && currentPath === '/') item.classList.add('active');
  });

  /* ---- FAVOURITES ---- */
  var favKey = 'wyll_favourites';
  function readFavourites(){
    try { return JSON.parse(localStorage.getItem(favKey) || '[]'); }
    catch(e){ return []; }
  }
  function writeFavourites(items){
    localStorage.setItem(favKey, JSON.stringify(items));
    renderWishlistPage();
    renderWishlistDrawer();
    updateWishlistCount(items);
  }
  function updateWishlistCount(items){
    var count = (items || readFavourites()).length;
    document.querySelectorAll('.wishlist-badge, .mbn-wishlist-badge').forEach(function(el){
      el.textContent = count;
      el.hidden = count === 0;
      el.style.display = count > 0 ? 'flex' : 'none';
    });
    var headCount = document.querySelector('.wishlist-head__count');
    if(headCount) headCount.textContent = '(' + count + ' item' + (count === 1 ? '' : 's') + ')';
  }
  function updateFavouriteButton(btn, isWished){
    btn.classList.toggle('wished', isWished);
    btn.setAttribute('aria-pressed', isWished ? 'true' : 'false');
    btn.setAttribute('aria-label', (isWished ? 'Remove ' : 'Add ') + (btn.dataset.productTitle || 'product') + (isWished ? ' from favourites' : ' to favourites'));
    var svg = btn.querySelector('svg');
    if(svg) svg.style.fill = isWished ? 'currentColor' : 'none';
  }
  function productFromDataset(el){
    return {
      handle: el.dataset.productHandle || el.dataset.productTitle || '',
      title: el.dataset.productTitle || 'WYLL product',
      url: el.dataset.productUrl || window.location.pathname,
      variantId: el.dataset.variantId || '',
      image: el.dataset.image || '',
      price: el.dataset.price || ''
    };
  }
  function saveFavourite(product){
    if(!product.handle) return;
    var items = readFavourites().filter(function(item){ return item.handle !== product.handle; });
    items.unshift(product);
    writeFavourites(items);
  }
  function removeFavourite(handle){
    writeFavourites(readFavourites().filter(function(item){ return item.handle !== handle; }));
  }
  function initFavouriteButtons(){
    var savedFavourites = readFavourites();
    document.querySelectorAll('.pcard__wishlist').forEach(function(btn){
      var handle = btn.dataset.productHandle || btn.dataset.productTitle || '';
      updateFavouriteButton(btn, savedFavourites.some(function(item){ return item.handle === handle; }));
      if(btn.dataset.favReady) return;
      btn.dataset.favReady = 'true';
      btn.addEventListener('click', function(e){
        e.preventDefault();
        e.stopPropagation();
        var product = productFromDataset(this);
        var exists = readFavourites().some(function(item){ return item.handle === product.handle; });
        exists ? removeFavourite(product.handle) : saveFavourite(product);
        updateFavouriteButton(this, !exists);
      });
    });
  }
  function renderWishlistPage(){
    var grid = document.querySelector('[data-wishlist-grid]');
    if(!grid) return;
    var items = readFavourites();
    if(!items.length){
      grid.innerHTML = '<div class="wishlist-empty"><h2>Your wishlist is empty</h2><p>Save mirrors from product cards and come back when you are ready to order.</p><a href="/collections/all" class="btn btn-primary">Shop Mirrors</a></div>';
      return;
    }
    grid.innerHTML = items.map(function(item){
      var image = item.image ? '<img src="' + escapeHTML(item.image) + '" alt="' + escapeHTML(item.title) + '">' : '<div class="wishlist-card__placeholder">' + escapeHTML(item.title) + '</div>';
      var cartButton = item.variantId ? '<button type="button" class="btn btn-primary" data-wishlist-add-cart data-variant-id="' + escapeHTML(item.variantId) + '" data-handle="' + escapeHTML(item.handle) + '">Move to Cart</button>' : '<a class="btn btn-primary" href="' + escapeHTML(item.url) + '">View Product</a>';
      return '<article class="wishlist-card">' + image + '<div class="wishlist-card__body"><p>WYLL.</p><h2>' + escapeHTML(item.title) + '</h2><span>' + escapeHTML(item.price || '') + '</span><div class="wishlist-card__actions">' + cartButton + '<button type="button" class="btn btn-outline" data-wishlist-remove data-handle="' + escapeHTML(item.handle) + '">Remove</button></div></div></article>';
    }).join('');
  }
  function renderWishlistDrawer(){
    var body = document.querySelector('[data-wishlist-drawer-items]');
    if(!body) return;
    var items = readFavourites();
    updateWishlistCount(items);
    if(!items.length){
      body.innerHTML = '<div class="wishlist-empty">Your wishlist is empty.<br>Save mirrors you love.</div>';
      return;
    }
    body.innerHTML = items.map(function(item){
      var image = item.image ? '<img class="wishlist-drawer-item__img" src="' + escapeHTML(item.image) + '" alt="' + escapeHTML(item.title) + '" loading="lazy">' : '<div class="wishlist-drawer-item__img wishlist-drawer-item__img--empty">WYLL.</div>';
      var action = item.variantId ? '<button type="button" class="wishlist-drawer-item__cart" data-wishlist-add-cart data-variant-id="' + escapeHTML(item.variantId) + '" data-handle="' + escapeHTML(item.handle) + '">Move to Cart</button>' : '<a class="wishlist-drawer-item__cart" href="' + escapeHTML(item.url) + '">View</a>';
      return '<div class="wishlist-drawer-item">' +
        image +
        '<div class="wishlist-drawer-item__info">' +
          '<p class="wishlist-drawer-item__name">' + escapeHTML(item.title) + '</p>' +
          '<p class="wishlist-drawer-item__price">' + escapeHTML(item.price || '') + '</p>' +
          '<div class="wishlist-drawer-item__actions">' + action + '<button type="button" class="wishlist-drawer-item__remove" data-wishlist-remove data-handle="' + escapeHTML(item.handle) + '">Remove</button></div>' +
        '</div>' +
      '</div>';
    }).join('');
  }
  initFavouriteButtons();
  renderWishlistPage();
  updateWishlistCount();
  renderWishlistDrawer();
  document.addEventListener('click', function(e){
    var cartQtyBtn = e.target.closest('.cart-item__qty-btn');
    if(cartQtyBtn){
      e.preventDefault();
      var qtyWrap = cartQtyBtn.closest('.cart-item__qty');
      var qtyNum = qtyWrap ? qtyWrap.querySelector('.cart-item__qty-num') : null;
      var currentQty = parseInt(cartQtyBtn.dataset.quantity, 10) || (qtyNum ? parseInt(qtyNum.textContent, 10) : 1) || 1;
      var nextQty = cartQtyBtn.dataset.action === 'plus' ? currentQty + 1 : currentQty - 1;
      if(nextQty < 1) nextQty = 1;
      cartQtyBtn.disabled = true;
      changeCartItemQuantity(cartQtyBtn.dataset.itemKey, nextQty).catch(function(){
        cartQtyBtn.disabled = false;
      });
      return;
    }
    var cartRemoveBtn = e.target.closest('[data-cart-remove]');
    if(cartRemoveBtn){
      e.preventDefault();
      cartRemoveBtn.disabled = true;
      changeCartItemQuantity(cartRemoveBtn.dataset.itemKey, 0).catch(function(){
        cartRemoveBtn.disabled = false;
      });
      return;
    }
    var removeBtn = e.target.closest('[data-wishlist-remove]');
    if(removeBtn){
      e.preventDefault();
      removeFavourite(removeBtn.dataset.handle);
      initFavouriteButtons();
      return;
    }
    var wishlistCartBtn = e.target.closest('[data-wishlist-add-cart]');
    if(wishlistCartBtn){
      e.preventDefault();
      wishlistCartBtn.textContent = 'Moving...';
      addVariantToCart(wishlistCartBtn.dataset.variantId, 1).then(function(){
        removeFavourite(wishlistCartBtn.dataset.handle);
        refreshCart().then(function(){
          closeWishlist();
          openCart();
        });
      }).catch(function(){ wishlistCartBtn.textContent = 'Retry'; });
    }
    var moveCartBtn = e.target.closest('[data-move-cart-item-to-wishlist]');
    if(moveCartBtn){
      e.preventDefault();
      saveFavourite(productFromDataset(moveCartBtn));
      fetch('/cart/change.js', {
        method: 'POST',
        headers: {'Content-Type':'application/json','Accept':'application/json'},
        body: JSON.stringify({id: moveCartBtn.dataset.itemKey, quantity: 0})
      }).then(function(){ return refreshCart(); });
    }
  });

  document.querySelectorAll('.customer-reel').forEach(function(card){
    var video = card.querySelector('video');
    if(!video) return;
    card.addEventListener('mouseenter', function(){ video.muted = false; video.play(); });
    card.addEventListener('mouseleave', function(){ video.muted = true; });
    card.addEventListener('click', function(e){
      if(e.target.closest('a')) return;
      video.muted = !video.muted;
      video.play();
    });
  });

  document.querySelectorAll('.testi-track-wrap').forEach(function(wrap){
    var track = wrap.querySelector('.testi-track');
    if(!track) return;
    var offset = 0;
    function move(dir){
      var card = track.querySelector('.tcard');
      var step = card ? card.getBoundingClientRect().width + 20 : 320;
      offset += dir * step;
      var max = track.scrollWidth / 2;
      if(offset < 0) offset = Math.max(max - step, 0);
      if(offset >= max) offset = 0;
      track.style.animation = 'none';
      track.style.transform = 'translateX(' + (-offset) + 'px)';
    }
    var section = wrap.closest('.testi-section');
    if(!section) return;
    var prev = section.querySelector('[data-testi-prev]');
    var next = section.querySelector('[data-testi-next]');
    if(prev) prev.addEventListener('click', function(){ move(-1); });
    if(next) next.addEventListener('click', function(){ move(1); });
  });

  /* ---- AUTH MODAL ---- */
  var authOverlay = document.getElementById('AuthOverlay');
  var authModal   = document.getElementById('AuthModal');
  var closeAuth   = document.getElementById('CloseAuthModal');
  var switchSignup = document.getElementById('SwitchToSignup');
  var switchLogin  = document.getElementById('SwitchToLogin');
  var tabLogin    = document.getElementById('AuthTabLogin');
  var tabSignup   = document.getElementById('AuthTabSignup');
  var modalTitle  = document.getElementById('AuthModalTitle');

  function openAuthModal(){
    closeMobileDrawer();
    closeCart();
    closeWishlist();
    if(authOverlay) authOverlay.classList.add('open');
    if(authModal) {
      authModal.classList.add('open');
      authModal.setAttribute('aria-hidden', 'false');
    }
    document.body.style.overflow = 'hidden';
  }

  function closeAuthModal(){
    if(authOverlay) authOverlay.classList.remove('open');
    if(authModal) {
      authModal.classList.remove('open');
      authModal.setAttribute('aria-hidden', 'true');
    }
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-open-auth]').forEach(function(btn){
    btn.addEventListener('click', function(e){
      e.preventDefault();
      openAuthModal();
    });
  });

  if(closeAuth) closeAuth.addEventListener('click', closeAuthModal);
  if(authOverlay) authOverlay.addEventListener('click', closeAuthModal);

  if(switchSignup && tabLogin && tabSignup && modalTitle && authModal){
    switchSignup.addEventListener('click', function(e){
      e.preventDefault();
      tabLogin.style.display = 'none';
      tabSignup.style.display = 'block';
      modalTitle.textContent = authModal.dataset.signupTitle || 'JOIN WYLL';
    });
  }

  if(switchLogin && tabLogin && tabSignup && modalTitle && authModal){
    switchLogin.addEventListener('click', function(e){
      e.preventDefault();
      tabSignup.style.display = 'none';
      tabLogin.style.display = 'block';
      modalTitle.textContent = authModal.dataset.loginTitle || 'WELCOME';
    });
  }

})();
