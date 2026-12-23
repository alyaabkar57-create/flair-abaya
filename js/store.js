/**
 * دوال مشتركة لمتجر FLAIR ABAYA
 */
(function () {
  'use strict';

  var config = window.STORE_CONFIG || {};
  var UNIFIED_SIZES = Array.isArray(config.defaultSizes) && config.defaultSizes.length
    ? config.defaultSizes.map(String)
    : ['52', '54', '56', '58'];

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getProducts() {
    return Array.isArray(window.PRODUCTS) ? window.PRODUCTS : [];
  }

  /** توحيد بيانات المنتج وضمان المقاسات الموحدة */
  function normalizeProduct(raw) {
    if (!raw || typeof raw !== 'object') return null;

    var id = String(raw.id || '').trim();
    if (!id) return null;

    var images = [];
    if (Array.isArray(raw.images)) {
      raw.images.forEach(function (src) {
        if (typeof src === 'string' && src.trim() && images.indexOf(src.trim()) === -1) {
          images.push(src.trim());
        }
      });
    }
    var mainImage = typeof raw.mainImage === 'string' && raw.mainImage.trim()
      ? raw.mainImage.trim()
      : (images[0] || '');
    if (mainImage && images.indexOf(mainImage) === -1) {
      images.unshift(mainImage);
    }

    var colors = [];
    if (Array.isArray(raw.colors)) {
      raw.colors.forEach(function (color) {
        if (!color || typeof color !== 'object') return;
        var name = String(color.name || '').trim();
        var value = String(color.value || '').trim();
        if (name && value) colors.push({ name: name, value: value });
      });
    }

    // المقاسات الموحدة فقط، مع إمكانية إخفاء مقاس غير متوفر لمنتج محدد
    var requestedSizes = Array.isArray(raw.sizes) ? raw.sizes.map(String) : UNIFIED_SIZES;
    var sizes = UNIFIED_SIZES.filter(function (size) {
      return requestedSizes.indexOf(size) !== -1;
    });

    var price = Number(raw.price);
    if (!isFinite(price) || price < 0) price = 0;

    return {
      id: id,
      name: String(raw.name || '').trim(),
      price: price,
      currency: String(raw.currency || config.currency || 'ر.س').trim(),
      shortDescription: String(raw.shortDescription || '').trim(),
      description: String(raw.description || '').trim(),
      mainImage: mainImage,
      images: images,
      colors: colors,
      sizes: sizes,
      inStock: raw.inStock !== false
    };
  }

  function getAvailableProducts() {
    return getProducts().map(normalizeProduct).filter(Boolean);
  }

  function getProductById(id) {
    if (!id) return null;
    var found = getProducts().find(function (raw) {
      return String(raw && raw.id) === String(id);
    });
    return found ? normalizeProduct(found) : null;
  }

  function formatPrice(price, currency) {
    var formatted = Number(price || 0).toLocaleString('en-US');
    return currency ? formatted + ' ' + currency : formatted;
  }

  function productUrl(id) {
    return 'product.html?id=' + encodeURIComponent(id);
  }

  /** تجهيز نص الطلب بالتفاصيل المختارة */
  function buildOrderMessage(product, selection) {
    var lines = [
      'مرحبًا، أرغب بإتمام طلب من FLAIR ABAYA:',
      '',
      'اسم العباية: ' + product.name,
      'السعر: ' + formatPrice(product.price, product.currency),
      'اللون: ' + selection.color,
      'المقاس: ' + selection.size,
      'الكمية: ' + selection.quantity
    ];
    return lines.join('\n');
  }

  /** فتح محادثة الطلب باستخدام الرقم المضبوط في إعدادات المتجر */
  function submitOrder(product, selection) {
    var rawNumber = String(config.whatsappNumber || '').replace(/\D/g, '');
    if (rawNumber.indexOf('00') === 0) rawNumber = rawNumber.slice(2);
    if (!rawNumber) return false;

    var message = buildOrderMessage(product, selection);
    var url = 'https://wa.me/' + rawNumber + '?text=' + encodeURIComponent(message);
    window.open(url, '_blank', 'noopener,noreferrer');
    return true;
  }

  /** تهيئة عناصر مشتركة في كل الصفحات */
  function initSharedUI() {
    if (config.displayFont === 'Bodoni Moda') {
      document.documentElement.setAttribute('data-display-font', 'Bodoni Moda');
    }

    var yearEl = document.getElementById('currentYear');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    // قائمة الجوال
    var toggle = document.querySelector('.menu-toggle');
    var mobileNav = document.getElementById('mobileNav');
    if (toggle && mobileNav) {
      function closeMenu() {
        mobileNav.classList.remove('is-open');
        toggle.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
      toggle.addEventListener('click', function () {
        var isOpen = mobileNav.classList.toggle('is-open');
        toggle.classList.toggle('is-open', isOpen);
        toggle.setAttribute('aria-expanded', String(isOpen));
      });
      mobileNav.addEventListener('click', function (event) {
        if (event.target.closest('a')) closeMenu();
      });
      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') closeMenu();
      });
    }

    // روابط التواصل في التذييل (بدون أي مظهر لواتساب)
    var contactLinks = document.getElementById('footerContactLinks');
    if (contactLinks) {
      var items = [];
      if (config.instagramUrl) {
        items.push('<li><a href="' + escapeHtml(config.instagramUrl) + '" target="_blank" rel="noopener noreferrer">Instagram</a></li>');
      }
      if (config.snapchatUrl) {
        items.push('<li><a href="' + escapeHtml(config.snapchatUrl) + '" target="_blank" rel="noopener noreferrer">Snapchat</a></li>');
      }
      if (config.tiktokUrl) {
        items.push('<li><a href="' + escapeHtml(config.tiktokUrl) + '" target="_blank" rel="noopener noreferrer">TikTok</a></li>');
      }
      if (items.length) {
        contactLinks.innerHTML = items.join('');
      }
    }
  }

  window.FlairStore = {
    config: config,
    unifiedSizes: UNIFIED_SIZES,
    escapeHtml: escapeHtml,
    getProducts: getProducts,
    getAvailableProducts: getAvailableProducts,
    getProductById: getProductById,
    normalizeProduct: normalizeProduct,
    formatPrice: formatPrice,
    productUrl: productUrl,
    buildOrderMessage: buildOrderMessage,
    submitOrder: submitOrder,
    initSharedUI: initSharedUI
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSharedUI);
  } else {
    initSharedUI();
  }
})();
