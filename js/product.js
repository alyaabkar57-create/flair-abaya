/**
 * صفحة تفاصيل العباية ونظام إتمام الطلب
 */
(function () {
  'use strict';

  function renderProductPage() {
    var layout = document.getElementById('productLayout');
    var notFound = document.getElementById('productNotFound');
    if (!layout || !window.FlairStore) return;

    var store = window.FlairStore;
    var params = new URLSearchParams(window.location.search);
    var product = store.getProductById(params.get('id'));

    if (!product) {
      layout.hidden = true;
      if (notFound) notFound.hidden = false;
      document.title = 'العباية غير متوفرة | FLAIR ABAYA';
      return;
    }

    var name = store.escapeHtml(product.name || 'عباية');
    var price = store.escapeHtml(store.formatPrice(product.price, product.currency));
    var description = store.escapeHtml(product.description || '');
    var breadcrumb = document.getElementById('breadcrumbProduct');
    if (breadcrumb) breadcrumb.textContent = product.name || 'تفاصيل العباية';

    document.title = (product.name || 'عباية') + ' | FLAIR ABAYA';
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.content = (product.shortDescription || product.description || product.name || 'عباية').slice(0, 155);
    }
    var ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.content = document.title;

    var galleryImages = product.images.length ? product.images : (product.mainImage ? [product.mainImage] : []);
    var mainImageHtml = galleryImages.length
      ? '<img id="galleryMainImage" src="' + store.escapeHtml(galleryImages[0]) + '" alt="' + name + '" width="900" height="1200" decoding="async">'
      : '<div class="gallery-placeholder"><span class="gallery-placeholder-mark">FLAIR</span><span>صورة العباية</span></div>';

    var thumbsHtml = galleryImages.length > 1
      ? '<div class="gallery-thumbs" role="group" aria-label="صور العباية">' +
          galleryImages.map(function (src, index) {
            return '<button type="button" class="gallery-thumb' + (index === 0 ? ' active' : '') + '" data-index="' + index + '" aria-label="عرض الصورة ' + (index + 1) + '">' +
              '<img src="' + store.escapeHtml(src) + '" alt="" loading="lazy" decoding="async" width="180" height="240">' +
            '</button>';
          }).join('') +
        '</div>'
      : '';

    // خيارات الألوان
    var colorsHtml = product.colors.length
      ? '<div class="color-options" role="radiogroup" aria-label="اختيار اللون">' +
          product.colors.map(function (color, index) {
            var isLight = isLightHex(color.value);
            var isGradient = /gradient\s*\(/i.test(color.value);
            var bgProp = isGradient ? 'background' : 'background-color';
            return '<button type="button" class="color-swatch' + (isLight ? ' light-color' : '') + '" ' +
              'role="radio" aria-checked="false" aria-label="' + store.escapeHtml(color.name) + '" ' +
              'data-color="' + store.escapeHtml(color.name) + '" style="' + bgProp + ':' + store.escapeHtml(color.value) + ';">' +
              '<span class="color-swatch-name">' + store.escapeHtml(color.name) + '</span>' +
            '</button>';
          }).join('') +
        '</div>'
      : '<p class="meta-value">لا توجد ألوان محددة لهذه القطعة حاليًا.</p>';

    // خيارات المقاسات (المقاسات الموحدة مع إخفاء غير المتوفر)
    var sizesHtml = store.unifiedSizes.map(function (size) {
      var available = product.sizes.indexOf(size) !== -1;
      return '<button type="button" class="size-btn' + (available ? '' : '') + '" ' +
        'data-size="' + store.escapeHtml(size) + '" ' +
        (available ? '' : 'disabled aria-disabled="true" ') +
        'aria-label="المقاس ' + store.escapeHtml(size) + (available ? '' : ' غير متوفر') + '">' +
        store.escapeHtml(size) +
      '</button>';
    }).join('');

    var descriptionHtml = description
      ? '<p class="product-details-desc">' + description + '</p>'
      : '<p class="product-details-desc placeholder-text">سيُضاف الوصف التفصيلي لهذه العباية قريبًا.</p>';

    layout.innerHTML =
      '<div class="product-gallery">' +
        '<div class="gallery-main">' + mainImageHtml + '</div>' +
        thumbsHtml +
      '</div>' +

      '<div class="product-details">' +
        '<h1 class="product-details-name">' + name + '</h1>' +
        '<p class="product-details-price" dir="ltr">' + price + '</p>' +
        '<div class="product-details-divider"></div>' +
        descriptionHtml +
        '<div class="product-details-divider"></div>' +

        '<div class="option-group" id="colorGroup">' +
          '<div class="option-label"><span>اللون</span><span class="option-selected" id="selectedColorLabel"></span></div>' +
          colorsHtml +
          '<p class="option-error" id="colorError" role="alert">يرجى اختيار اللون أولًا.</p>' +
        '</div>' +

        '<div class="option-group" id="sizeGroup">' +
          '<div class="option-label"><span>المقاس</span><span class="option-selected" id="selectedSizeLabel"></span></div>' +
          '<div class="size-options" role="group" aria-label="اختيار المقاس">' + sizesHtml + '</div>' +
          '<p class="option-error" id="sizeError" role="alert">يرجى اختيار المقاس أولًا.</p>' +
        '</div>' +

        '<div class="option-group">' +
          '<div class="option-label"><span>الكمية</span></div>' +
          '<div class="quantity-control" aria-label="اختيار الكمية">' +
            '<button type="button" class="qty-btn" id="qtyDecrease" aria-label="تقليل الكمية">−</button>' +
            '<span class="qty-value" id="qtyValue" aria-live="polite">1</span>' +
            '<button type="button" class="qty-btn" id="qtyIncrease" aria-label="زيادة الكمية">+</button>' +
          '</div>' +
        '</div>' +

        '<div class="order-actions">' +
          '<button type="button" class="btn-order" id="orderButton"' + (product.inStock ? '' : ' disabled') + '>' +
            (product.inStock ? 'إتمام الطلب' : 'غير متوفرة حاليًا') +
          '</button>' +
          '<p class="order-note" id="orderNote">' +
            (product.inStock ? 'اختاري اللون والمقاس والكمية، ثم اضغطي على إتمام الطلب.' : 'هذه القطعة غير متوفرة حاليًا.') +
          '</p>' +
          '<div class="order-feedback" id="orderFeedback" role="status" aria-live="polite"></div>' +
        '</div>' +

        '<div class="product-meta">' +
          '<div class="meta-row"><span class="meta-label">المقاسات</span><span class="meta-value">' +
            (product.sizes.length ? store.escapeHtml(product.sizes.join(' – ')) : '—') +
          '</span></div>' +
          '<div class="meta-row"><span class="meta-label">الحالة</span><span class="meta-value">' +
            (product.inStock ? 'متوفرة' : 'غير متوفرة حاليًا') +
          '</span></div>' +
        '</div>' +
      '</div>';

    bindInteractions(product);
  }

  function isLightHex(hex) {
    var clean = String(hex || '').replace('#', '');
    if (clean.length === 3) clean = clean.split('').map(function (c) { return c + c; }).join('');
    if (clean.length !== 6 || !/^[0-9a-fA-F]+$/.test(clean)) return false;
    var r = parseInt(clean.slice(0, 2), 16);
    var g = parseInt(clean.slice(2, 4), 16);
    var b = parseInt(clean.slice(4, 6), 16);
    return (r * 299 + g * 587 + b * 114) / 1000 > 200;
  }

  function bindInteractions(product) {
    var state = { color: '', size: '', quantity: 1 };

    // معرض الصور
    var mainImage = document.getElementById('galleryMainImage');
    var thumbs = Array.prototype.slice.call(document.querySelectorAll('.gallery-thumb'));
    thumbs.forEach(function (thumb) {
      thumb.addEventListener('click', function () {
        var src = product.images[Number(thumb.dataset.index)];
        if (!src || !mainImage) return;
        mainImage.classList.add('is-changing');
        thumbs.forEach(function (t) { t.classList.remove('active'); });
        thumb.classList.add('active');
        setTimeout(function () {
          mainImage.src = src;
          mainImage.alt = product.name || 'عباية';
          mainImage.classList.remove('is-changing');
        }, 120);
      });
    });

    // اختيار اللون
    var swatches = Array.prototype.slice.call(document.querySelectorAll('.color-swatch'));
    var colorLabel = document.getElementById('selectedColorLabel');
    var colorError = document.getElementById('colorError');
    swatches.forEach(function (swatch) {
      swatch.addEventListener('click', function () {
        state.color = swatch.dataset.color || '';
        swatches.forEach(function (s) {
          var selected = s === swatch;
          s.classList.toggle('selected', selected);
          s.setAttribute('aria-checked', String(selected));
        });
        if (colorLabel) colorLabel.textContent = state.color;
        if (colorError) colorError.classList.remove('visible');
        clearFeedback();
      });
    });

    // اختيار المقاس
    var sizeButtons = Array.prototype.slice.call(document.querySelectorAll('.size-btn:not(:disabled)'));
    var sizeLabel = document.getElementById('selectedSizeLabel');
    var sizeError = document.getElementById('sizeError');
    sizeButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.size = btn.dataset.size || '';
        sizeButtons.forEach(function (b) { b.classList.toggle('selected', b === btn); });
        if (sizeLabel) sizeLabel.textContent = state.size;
        if (sizeError) sizeError.classList.remove('visible');
        clearFeedback();
      });
    });

    // الكمية
    var qtyValue = document.getElementById('qtyValue');
    var decrease = document.getElementById('qtyDecrease');
    var increase = document.getElementById('qtyIncrease');
    function updateQuantity() {
      if (qtyValue) qtyValue.textContent = String(state.quantity);
      if (decrease) decrease.disabled = state.quantity <= 1;
      clearFeedback();
    }
    if (decrease) decrease.addEventListener('click', function () {
      if (state.quantity > 1) { state.quantity -= 1; updateQuantity(); }
    });
    if (increase) increase.addEventListener('click', function () {
      if (state.quantity < 20) { state.quantity += 1; updateQuantity(); }
    });
    updateQuantity();

    // إتمام الطلب
    var orderButton = document.getElementById('orderButton');
    var feedback = document.getElementById('orderFeedback');

    function showFeedback(type, text) {
      if (!feedback) return;
      feedback.className = 'order-feedback visible ' + type;
      feedback.textContent = text;
    }

    function clearFeedback() {
      if (!feedback) return;
      feedback.className = 'order-feedback';
      feedback.textContent = '';
    }

    if (orderButton) {
      orderButton.addEventListener('click', function () {
        var missingColor = !state.color && product.colors.length > 0;
        var missingSize = !state.size && product.sizes.length > 0;

        if (missingColor && colorError) colorError.classList.add('visible');
        if (missingSize && sizeError) sizeError.classList.add('visible');

        if (missingColor || missingSize) {
          var firstError = document.querySelector('.option-error.visible');
          if (firstError) {
            firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
          return;
        }

        var selection = {
          color: state.color || 'غير محدد',
          size: state.size || 'غير محدد',
          quantity: state.quantity
        };

        var sent = window.FlairStore.submitOrder(product, selection);
        if (!sent) {
          showFeedback('info', 'خدمة إتمام الطلب غير مفعّلة حاليًا. يرجى التواصل مع المتجر مباشرةً لإتمام طلبكِ.');
        } else {
          showFeedback('info', 'جارٍ فتح صفحة إتمام الطلب بتفاصيل اختياركِ.');
        }
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderProductPage);
  } else {
    renderProductPage();
  }
})();
