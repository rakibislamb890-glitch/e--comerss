(function ($) {
    'use strict';

    var CART_KEY = 'amado_cart_v1';

    function loadCart() {
        try {
            var raw = localStorage.getItem(CART_KEY);
            if (raw) {
                var parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) return parsed;
            }
        } catch (e) { /* ignore storage errors */ }
        return null;
    }

    function saveCart(items) {
        try {
            localStorage.setItem(CART_KEY, JSON.stringify(items));
        } catch (e) { /* ignore storage errors */ }
    }

    function getDefaultCart() {
        return [
            { id: 'white-modern-chair', name: 'White Modern Chair', price: 130, qty: 1, img: 'img/bg-img/cart1.jpg' },
            { id: 'minimal-plant-pot-1', name: 'Minimal Plant Pot', price: 10, qty: 1, img: 'img/bg-img/cart2.jpg' },
            { id: 'minimal-plant-pot-2', name: 'Minimal Plant Pot', price: 10, qty: 1, img: 'img/bg-img/cart3.jpg' }
        ];
    }

    function getCart() {
        var cart = loadCart();
        if (!cart) {
            cart = getDefaultCart();
            saveCart(cart);
        }
        return cart;
    }

    function updateCartBadge() {
        var cart = getCart();
        var count = cart.reduce(function (sum, item) { return sum + (parseInt(item.qty, 10) || 0); }, 0);
        $('.cart-nav span').text('(' + count + ')');
    }

    function showToast(message) {
        var existing = document.getElementById('amado-toast');
        if (existing) existing.remove();
        var toast = document.createElement('div');
        toast.id = 'amado-toast';
        toast.className = 'amado-toast';
        toast.textContent = message;
        document.body.appendChild(toast);
        setTimeout(function () { toast.classList.add('show'); }, 10);
        setTimeout(function () {
            toast.classList.remove('show');
            setTimeout(function () { if (toast.parentNode) toast.remove(); }, 300);
        }, 2400);
    }

    function addToCart(item) {
        var cart = getCart();
        var existing = cart.find(function (p) { return p.name === item.name && p.price === item.price; });
        if (existing) {
            existing.qty += item.qty;
        } else {
            cart.push(item);
        }
        saveCart(cart);
        updateCartBadge();
        showToast(item.name + ' added to cart');
    }

    // 1. Mobile Nav & Search Wrapper
    var $body = $('body');
    $('.amado-navbar-toggler').on('click', function () {
        $('.header-area').toggleClass('bp-xs-on');
    });
    $('.nav-close').on('click', function () {
        $('.header-area').removeClass('bp-xs-on');
    });

    $('.search-nav').on('click', function (e) {
        e.preventDefault();
        $body.toggleClass('search-wrapper-on');
        if ($body.hasClass('search-wrapper-on')) {
            setTimeout(function () { $('#search').focus(); }, 150);
        }
    });
    $('.search-close').on('click', function () {
        $body.removeClass('search-wrapper-on');
    });

    // Search form redirects to shop.html with query
    $('.search-content form').on('submit', function (e) {
        e.preventDefault();
        var q = $.trim($('#search').val());
        $body.removeClass('search-wrapper-on');
        if (q) {
            window.location.href = 'shop.html?search=' + encodeURIComponent(q);
        }
    });

    // 2. Masonry Grid on Home
    var $grid = $('.amado-pro-catagory');
    if ($grid.length && $.fn.masonry) {
        var initMasonry = function () {
            $grid.masonry({
                itemSelector: '.single-products-catagory',
                percentPosition: true,
                masonry: {
                    columnWidth: '.single-products-catagory'
                }
            });
        };
        if ($.fn.imagesLoaded) {
            $grid.imagesLoaded(initMasonry);
        } else {
            $(window).on('load', initMasonry);
        }
    }

    // 3. Nice Select
    if ($.fn.niceSelect) {
        $('select').niceSelect();
    }

    // 4. Magnific Popup
    if ($.fn.magnificPopup) {
        $('.gallery_img').magnificPopup({
            type: 'image',
            gallery: { enabled: true }
        });
    }

    // 5. Tooltips
    if ($.fn.tooltip) {
        $('[data-toggle="tooltip"]').tooltip();
    }

    // 6. ScrollUp
    if ($.fn.scrollUp) {
        $.scrollUp({
            scrollSpeed: 900,
            easingType: 'easeInOutQuart',
            scrollText: '<i class="fa fa-angle-up" aria-hidden="true"></i>'
        });
    }

    // 7. Price Range Slider & Shop Search Filter
    if ($('.slider-range-price').length && $.fn.slider) {
        $('.slider-range-price').each(function () {
            var $this = $(this);
            var min = parseInt($this.data('min'), 10) || 10;
            var max = parseInt($this.data('max'), 10) || 1000;
            var valMin = parseInt($this.data('value-min'), 10) || min;
            var valMax = parseInt($this.data('value-max'), 10) || max;
            var unit = $this.data('unit') || '$';
            var labelPrefix = $this.data('label-result') || 'Price:';

            $this.slider({
                range: true,
                min: min,
                max: max,
                values: [valMin, valMax],
                slide: function (event, ui) {
                    $this.closest('.slider-range').find('.range-price').text(
                        labelPrefix + ' ' + unit + ui.values[0] + ' - ' + unit + ui.values[1]
                    );
                }
            });
        });
    }

    // Apply search query filter on shop.html if present
    var params = new URLSearchParams(window.location.search);
    var searchQuery = params.get('search');
    if (searchQuery && $('.amado_product_area').length) {
        var qLower = searchQuery.toLowerCase();
        var matched = 0;
        $('.single-product-wrapper').each(function () {
            var title = $(this).find('h6').text().toLowerCase();
            var $col = $(this).closest('[class*="col-"]');
            if (title.indexOf(qLower) !== -1) {
                $col.show();
                matched++;
            } else {
                $col.hide();
            }
        });
        $('.total-products p').text('Showing ' + matched + ' result(s) for "' + searchQuery + '"');
    }

    // 8. Shop page: Add to Cart buttons
    $('.single-product-wrapper .cart a').on('click', function (e) {
        e.preventDefault();
        var $card = $(this).closest('.single-product-wrapper');
        var name = $.trim($card.find('.product-meta-data h6').text()) || 'Modern Chair';
        var priceText = $card.find('.product-price').text().replace(/[^0-9.]/g, '');
        var price = parseFloat(priceText) || 180;
        var img = $card.find('.product-img img').first().attr('src') || 'img/bg-img/cart1.jpg';
        addToCart({ id: name.toLowerCase().replace(/\s+/g, '-'), name: name, price: price, qty: 1, img: img });
    });

    // 9. Product Details page: Add to Cart form
    $('.single_product_desc form.cart').on('submit', function (e) {
        e.preventDefault();
        var name = $.trim($('.single_product_desc h6').text()) || 'White Modern Chair';
        var priceText = $('.single_product_desc .product-price').text().replace(/[^0-9.]/g, '');
        var price = parseFloat(priceText) || 180;
        var qty = parseInt($('#qty').val(), 10) || 1;
        var img = $('.carousel-item.active img').attr('src') || 'img/bg-img/cart1.jpg';
        addToCart({ id: name.toLowerCase().replace(/\s+/g, '-'), name: name, price: price, qty: qty, img: img });
    });

    // 10. Cart page: Render & Update Totals
    function renderCartPage() {
        var $tbody = $('.cart-table tbody');
        if (!$tbody.length) return;
        var cart = getCart();
        $tbody.empty();

        if (cart.length === 0) {
            $tbody.append('<tr><td colspan="4" class="text-center py-5">Your cart is empty. <a href="shop.html" style="color:#fbb710;font-weight:600;">Continue shopping</a></td></tr>');
        } else {
            cart.forEach(function (item, idx) {
                var row = [
                    '<tr data-idx="' + idx + '">',
                    '  <td class="cart_product_img"><a href="product-details.html"><img src="' + item.img + '" alt="' + item.name + '"></a></td>',
                    '  <td class="cart_product_desc"><h5>' + item.name + '</h5><button type="button" class="btn btn-link btn-sm p-0 text-danger cart-remove" data-idx="' + idx + '">Remove</button></td>',
                    '  <td class="price"><span>$' + item.price + '</span></td>',
                    '  <td class="qty"><div class="qty-btn d-flex"><p>Qty</p><div class="quantity">',
                    '    <span class="qty-minus" data-idx="' + idx + '"><i class="fa fa-minus" aria-hidden="true"></i></span>',
                    '    <input type="number" class="qty-text" step="1" min="1" max="300" value="' + item.qty + '" data-idx="' + idx + '">',
                    '    <span class="qty-plus" data-idx="' + idx + '"><i class="fa fa-plus" aria-hidden="true"></i></span>',
                    '  </div></div></td>',
                    '</tr>'
                ].join('\n');
                $tbody.append(row);
            });
        }

        updateSummaryTotals(cart);
    }

    function updateSummaryTotals(cart) {
        var subtotal = cart.reduce(function (sum, item) {
            return sum + (parseFloat(item.price) || 0) * (parseInt(item.qty, 10) || 0);
        }, 0);
        var formatted = '$' + subtotal.toFixed(2);
        $('.summary-table li').eq(0).find('span').eq(1).text(formatted);
        $('.summary-table li').eq(2).find('span').eq(1).text(formatted);
    }

    if ($('.cart-table tbody').length) {
        renderCartPage();

        $('.cart-table').on('click', '.qty-minus', function () {
            var idx = parseInt($(this).data('idx'), 10);
            var cart = getCart();
            if (cart[idx] && cart[idx].qty > 1) {
                cart[idx].qty--;
                saveCart(cart);
                renderCartPage();
                updateCartBadge();
            }
        });

        $('.cart-table').on('click', '.qty-plus', function () {
            var idx = parseInt($(this).data('idx'), 10);
            var cart = getCart();
            if (cart[idx] && cart[idx].qty < 300) {
                cart[idx].qty++;
                saveCart(cart);
                renderCartPage();
                updateCartBadge();
            }
        });

        $('.cart-table').on('change', '.qty-text', function () {
            var idx = parseInt($(this).data('idx'), 10);
            var val = Math.max(1, Math.min(300, parseInt($(this).val(), 10) || 1));
            var cart = getCart();
            if (cart[idx]) {
                cart[idx].qty = val;
                saveCart(cart);
                renderCartPage();
                updateCartBadge();
            }
        });

        $('.cart-table').on('click', '.cart-remove', function () {
            var idx = parseInt($(this).data('idx'), 10);
            var cart = getCart();
            cart.splice(idx, 1);
            saveCart(cart);
            renderCartPage();
            updateCartBadge();
        });
    } else if ($('.checkout_details_area').length) {
        updateSummaryTotals(getCart());
    }

    // 11. Checkout page: Place Order feedback
    $('.checkout_details_area').closest('.row').find('.cart-btn a').on('click', function (e) {
        e.preventDefault();
        var $form = $('.checkout_details_area form')[0];
        if ($form && !$form.checkValidity()) {
            $form.reportValidity();
            return;
        }
        saveCart([]);
        updateCartBadge();
        showToast('Order placed successfully! Thank you for shopping with Amado.');
        setTimeout(function () { window.location.href = 'index.html'; }, 1500);
    });

    // 12. Newsletter form feedback
    $('.newsletter-form form').on('submit', function (e) {
        e.preventDefault();
        var email = $.trim($(this).find('.nl-email').val());
        if (!email) {
            showToast('Please enter your email address.');
            return;
        }
        $(this).find('.nl-email').val('');
        showToast('Subscribed! Your 25% discount code is on its way.');
    });

    // Initialize badge on every page load
    updateCartBadge();

})(jQuery);
