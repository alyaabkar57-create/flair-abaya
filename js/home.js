/**
 * عرض تشكيلة العبايات في الصفحة الرئيسية
 */
(function () {
  'use strict';

  function renderHome() {
    var grid = document.getElementById('productsGrid');
    if (!grid || !window.FlairStore) return;

    var store = window.FlairStore;
    var products = store.getAvailableProducts();

    if (!products.length) {
      grid.innerHTML =
        '<div class="empty-state">' +
          '<div class="empty-state-icon" aria-hidden="true"></div>' +
          '<h3>تشكيلة العبايات قيد التحضير</h3>' +
          '<p>ستظهر العبايات هنا فور إضافتها إلى المتجر. شكرًا لزيارتكِ، ونأمل أن تروقكِ تشكيلتنا قريبًا.</p>' +
        '</div>';
      return;
    }

    grid.innerHTML = products.map(function (product) {
      var href = store.productUrl(product.id);
      var name = store.escapeHtml(product.name || 'عباية');
      var price = store.escapeHtml(store.formatPrice(product.price, product.currency));
      var shortDesc = store.escapeHtml(product.shortDescription || '');
      var image = product.mainImage
        ? '<img src="' + store.escapeHtml(product.mainImage) + '" alt="' + name + '" loading="lazy" decoding="async" width="600" height="800">'
        : '<div class="gallery-placeholder" style="height:100%"><span class="gallery-placeholder-mark">FLAIR</span><span>صورة العباية</span></div>';
      var badge = !product.inStock
        ? '<span class="product-badge">غير متوفرة حاليًا</span>'
        : '';

      return (
        '<article class="product-card">' +
          '<a class="product-card-link" href="' + href + '">' +
            '<div class="product-media">' + badge + image + '</div>' +
            '<div class="product-info">' +
              '<h3 class="product-name">' + name + '</h3>' +
              '<p class="product-price" dir="ltr">' + price + '</p>' +
              (shortDesc ? '<p class="product-short-desc">' + shortDesc + '</p>' : '') +
            '</div>' +
          '</a>' +
        '</article>'
      );
    }).join('');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderHome);
  } else {
    renderHome();
  }
})();
