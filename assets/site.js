/* CUPS BLACK EG — بيانات المنتجات والسلة المشتركة بين كل الصفحات */
(function () {
  var ROOT = new URL('../', document.currentScript.src).href;
  var CART_KEY = 'cbe-cart';
  var ORDERS_KEY = 'cbe-orders';
  var SHIPPING = 85;

  // tiers: [الكمية، السعر الإجمالي بالجنيه]
  var PRODUCTS = {
    cups: {
      name: 'أكواب ورقية دبل وول مخصصة', category: 'أكواب ورقية', cat: 'cups', unit: 'كوب',
      desc: 'ورق غذائي بطبقتين يعزل الحرارة دون الحاجة إلى سليف خارجي، مناسب للقهوة والمشروبات الساخنة.',
      image: 'assets/images/cups.png', sku: 'CB-CUP-DW8', quote: 0,
      groups: [
        { label: 'اختر السعة (المقاس)', values: ['4 أونز', '8 أونز', '12 أونز', '16 أونز'], selected: 1 },
        { label: 'نوع التشطيب', values: ['سلوفان مطفي', 'سلوفان لامع', 'ورق كرافت'], selected: 0 }
      ],
      tiers: [[500, 1850], [1000, 3100], [2500, 6625], [5000, 11000]]
    },
    stickers: {
      name: 'رول ستيكر لاصق قص ليزر', category: 'رول ستيكر وملصقات', cat: 'stickers', unit: 'ملصق',
      desc: 'ملصقات رول بلاصق قوي لعبوات الطعام والمشروبات، جاهزة للتغليف السريع.',
      image: 'products/images/image_1.png', quote: 1,
      groups: [
        { label: 'اختر الشكل', values: ['دائري', 'مربع'], selected: 0 },
        { label: 'اختر الخامة', values: ['فينيل مقاوم للماء', 'كوشيه'], selected: 0 }
      ],
      tiers: [[1000, 480]]
    },
    tags: {
      name: 'تاجات ورقية للملابس والهدايا', category: 'تاجات ورقية', cat: 'tags', unit: 'تاج',
      desc: 'ورق كوشيه 350 جم مطفي، مع تخريم وخيط تثبيت أسود.',
      image: 'assets/images/tags.png', quote: 2,
      groups: [{ label: 'الخامة', values: ['كوشيه 350 جم مطفي'], selected: 0 }],
      tiers: [[500, 620], [1000, 1150]]
    },
    packaging: {
      name: 'علب تغليف وأكياس كرافت', category: 'علب وأكياس تغليف', cat: 'packaging', unit: 'علبة',
      desc: 'علب كرتون مقوى وأكياس تيك أواي بمقاسات مخصصة ومطبوعة بشعارك.',
      image: 'products/images/image_2.png', quote: 3,
      groups: [{ label: 'اختر النوع', values: ['علب كرتون مقوى', 'أكياس كرافت'], selected: 0 }],
      tiers: [[250, 2400]]
    },
    sleeves: {
      name: 'سليف أكواب وكوسترات مطبوعة', category: 'أكواب ورقية', cat: 'cups', unit: 'قطعة',
      desc: 'سليف عازل للحرارة وكوسترات ورقية ماصة مطبوعة بشعار الكافيه.',
      image: 'products/images/image_3.png',
      groups: [{ label: 'اختر النوع', values: ['سليف أكواب', 'كوسترات'], selected: 0 }],
      tiers: [[1000, 750]]
    },
    gifts: {
      name: 'طقم هدايا دعائية للشركات', category: 'هدايا دعائية', cat: 'gifts', unit: 'طقم',
      desc: 'مج حراري أسود مطفي ونوت بوك بغلاف صلب وقلم معدني، بشعار شركتك.',
      image: 'products/images/image_4.png', quote: 4,
      groups: [{ label: 'طريقة تنفيذ الشعار', values: ['مطبوع', 'محفور بالليزر'], selected: 0 }],
      tiers: [[50, 9500]]
    }
  };

  var $ = function (id) { return document.getElementById(id); };
  var params = new URLSearchParams(location.search);
  function num(n) { return n.toLocaleString('en-US'); }
  function egp(n) { return num(n) + ' ج.م'; }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function load(key) {
    try {
      var v = JSON.parse(localStorage.getItem(key));
      return Array.isArray(v) ? v : [];
    } catch (e) { return []; }
  }
  function save(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} }
  function getCart() { return load(CART_KEY).filter(function (i) { return PRODUCTS[i.id]; }); }
  function setCart(c) { save(CART_KEY, c); updateBadge(); }
  function subtotal(c) { return c.reduce(function (s, i) { return s + i.price * i.count; }, 0); }
  function lineLabel(i) { return PRODUCTS[i.id].name + ' (' + num(i.qty * i.count) + ' ' + PRODUCTS[i.id].unit + ')'; }

  function updateBadge() {
    var n = getCart().reduce(function (s, i) { return s + i.count; }, 0);
    document.querySelectorAll('[data-cart-badge]').forEach(function (b) {
      b.textContent = n;
      b.hidden = n === 0;
    });
  }

  function initSearch() {
    document.querySelectorAll('input[type="search"]:not(#catalog-search)').forEach(function (input) {
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && input.value.trim()) {
          location.href = ROOT + 'products/code.html?q=' + encodeURIComponent(input.value.trim());
        }
      });
    });
  }

  function initQuote() {
    var form = $('quote-form');
    if (!form) return;
    var p = PRODUCTS[params.get('product')];
    if (p && p.quote != null) form.elements.product.selectedIndex = p.quote;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements;
      var body = 'الشركة: ' + f.company.value + '\nالهاتف: ' + f.phone.value +
        '\nالمنتج: ' + f.product.value + '\nالكمية: ' + f.qty.value;
      location.href = 'mailto:orders@cupsblack-eg.com?subject=' +
        encodeURIComponent('طلب عرض سعر — ' + f.company.value) + '&body=' + encodeURIComponent(body);
      $('quote-note').hidden = false;
    });
  }

  var OPT = 'py-2.5 px-gutter-sm rounded font-label text-label-md ';
  var ON = 'border-2 border-light-primary bg-light-surface-container-low text-light-primary';
  var OFF = 'border border-light-outline-variant bg-light-surface text-light-on-surface hover:border-light-primary';

  // أزرار اختيار: تعيد دالة لمعرفة الخيار الحالي
  function choices(box, count, base, selected, fill, onChange) {
    var btns = [];
    function paint() {
      btns.forEach(function (b, i) {
        b.className = base + (i === selected ? ON : OFF);
        b.setAttribute('aria-pressed', i === selected);
      });
    }
    for (var i = 0; i < count; i++) (function (i) {
      var b = el('button');
      b.type = 'button';
      fill(b, i);
      b.addEventListener('click', function () { selected = i; paint(); if (onChange) onChange(); });
      btns.push(b);
      box.appendChild(b);
    })(i);
    paint();
    return function () { return selected; };
  }

  function initProduct() {
    if (!$('product-options')) return;
    var id = Object.prototype.hasOwnProperty.call(PRODUCTS, params.get('id')) ? params.get('id') : 'cups';
    var p = PRODUCTS[id];
    document.title = p.name + ' — CUPS BLACK EG';
    $('p-name').textContent = $('crumb-name').textContent = p.name;
    $('p-desc').textContent = p.desc;
    $('crumb-cat').textContent = p.category;
    $('crumb-cat').href = ROOT + 'products/code.html?cat=' + p.cat;
    $('p-sku').textContent = p.sku ? 'SKU: ' + p.sku : p.category;
    $('p-days').textContent = id === 'cups' ? '4 أيام عمل' : '3 إلى 5 أيام عمل';
    $('p-quote').href = ROOT + 'index.html?product=' + id + '#bulk-quote';

    var main = $('main-preview');
    main.src = ROOT + p.image;
    main.alt = p.name;
    var thumbs = document.querySelectorAll('.thumb-btn');
    $('p-thumbs').hidden = id !== 'cups';
    thumbs.forEach(function (t) {
      t.addEventListener('click', function () {
        main.src = t.querySelector('img').src;
        thumbs.forEach(function (x) {
          x.classList.toggle('border-2', x === t);
          x.classList.toggle('border-light-primary', x === t);
          x.classList.toggle('border', x !== t);
          x.classList.toggle('border-light-outline-variant', x !== t);
        });
      });
    });

    var box = $('product-options');
    var step = 0;
    function section(label, gridCls) {
      var s = el('div', 'flex flex-col gap-gutter-sm');
      s.appendChild(el('span', 'font-label text-label-lg text-light-on-surface', (++step) + '. ' + label));
      var g = el('div', 'grid gap-gutter-sm ' + gridCls);
      s.appendChild(g);
      box.appendChild(s);
      return g;
    }
    var getters = p.groups.map(function (g) {
      var cols = { 1: 'grid-cols-1', 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-2 sm:grid-cols-4' }[g.values.length];
      return choices(section(g.label, cols), g.values.length, OPT, g.selected, function (b, i) { b.textContent = g.values[i]; });
    });
    var qtyLabel = p.tiers.length > 1 ? 'حدد الكمية (كلما زادت الكمية انخفض سعر الوحدة)' : 'الكمية (يمكن مضاعفتها من السلة)';
    var tier = choices(
      section(qtyLabel, p.tiers.length > 1 ? 'grid-cols-2' + (p.tiers.length > 2 ? ' sm:grid-cols-4' : '') : 'grid-cols-1'),
      p.tiers.length, 'p-gutter-sm rounded flex flex-col items-center gap-gutter-xs ', 0,
      function (b, i) {
        var t = p.tiers[i];
        b.appendChild(el('span', 'font-title text-title-md tabular-nums', num(t[0]) + ' ' + p.unit));
        b.appendChild(el('span', 'font-label text-label-sm text-light-on-surface-variant tabular-nums',
          (t[1] / t[0]).toFixed(2) + ' ج.م / ' + p.unit));
      }, showTotal);
    function showTotal() { $('total-price').textContent = egp(p.tiers[tier()][1]); }
    showTotal();
    $('upload-step').textContent = (++step) + '. اختر ملف التصميم';

    var file = $('artwork-input');
    file.addEventListener('change', function () {
      $('upload-label').textContent = file.files[0] ? 'تم اختيار الملف: ' + file.files[0].name : 'اضغط لاختيار الشعار أو التصميم';
    });

    $('add-to-cart-btn').addEventListener('click', function () {
      var t = p.tiers[tier()];
      var item = {
        id: id, qty: t[0], price: t[1], count: 1, file: file.files[0] ? file.files[0].name : '',
        opts: p.groups.map(function (g, i) { return g.values[getters[i]()]; })
      };
      var cart = getCart();
      var same = cart.find(function (c) {
        return c.id === item.id && c.qty === item.qty && c.file === item.file && c.opts.join() === item.opts.join();
      });
      if (same) same.count++; else cart.push(item);
      setCart(cart);
      $('added-note').hidden = false;
    });
  }

  function initCart() {
    var list = $('cart-items');
    if (!list) return;
    var tpl = $('cart-item-template');
    function render() {
      var cart = getCart();
      list.textContent = '';
      cart.forEach(function (item, i) {
        var p = PRODUCTS[item.id];
        var n = tpl.content.firstElementChild.cloneNode(true);
        var q = function (s) { return n.querySelector('[data-f="' + s + '"]'); };
        q('img').src = ROOT + p.image;
        q('img').alt = p.name;
        q('name').textContent = p.name;
        q('name').href = ROOT + 'product/code.html?id=' + item.id;
        q('specs').textContent = item.opts.concat(num(item.qty) + ' ' + p.unit).join(' • ');
        q('file').textContent = item.file || 'لم يُختر ملف تصميم بعد';
        q('count').textContent = item.count;
        q('price').textContent = egp(item.price * item.count);
        function change(fn) { var c = getCart(); fn(c); setCart(c); render(); }
        q('minus').onclick = function () { change(function (c) { c[i].count = Math.max(1, c[i].count - 1); }); };
        q('plus').onclick = function () { change(function (c) { c[i].count++; }); };
        q('remove').onclick = function () { change(function (c) { c.splice(i, 1); }); };
        list.appendChild(n);
      });
      var empty = !cart.length;
      $('cart-empty').hidden = !empty;
      $('cart-summary').hidden = empty;
      $('sum-label').textContent = 'المجموع الفرعي (عدد الأصناف: ' + cart.length + ')';
      $('sum-sub').textContent = egp(subtotal(cart));
      $('sum-total').textContent = egp(subtotal(cart) + SHIPPING);
    }
    $('promo-btn').addEventListener('click', function () { $('promo-note').hidden = !$('promo-input').value.trim(); });
    render();
  }

  function initCheckout() {
    var lines = $('checkout-lines');
    if (!lines) return;
    var cart = getCart();
    if (!cart.length) { location.replace(ROOT + 'cart/code.html'); return; }
    var total = subtotal(cart) + SHIPPING;
    function row(label, value) {
      var r = el('div', 'flex items-center justify-between gap-gutter-sm');
      r.appendChild(el('span', 'font-body text-body-md text-light-on-surface', label));
      r.appendChild(el('span', 'font-title text-title-md text-light-on-surface tabular-nums shrink-0', value));
      lines.appendChild(r);
    }
    lines.textContent = '';
    cart.forEach(function (i) { row(lineLabel(i), egp(i.price * i.count)); });
    row('الشحن والتوصيل', egp(SHIPPING));
    $('checkout-total').textContent = egp(total);

    var pays = document.querySelectorAll('input[name="pay"]');
    pays.forEach(function (r) {
      r.addEventListener('change', function () {
        $('card-fields').hidden = !pays[0].checked;
        pays.forEach(function (x) {
          var l = x.closest('label');
          l.classList.toggle('border-2', x.checked);
          l.classList.toggle('border-light-primary', x.checked);
          l.classList.toggle('border', !x.checked);
          l.classList.toggle('border-light-outline-variant', !x.checked);
        });
      });
    });

    // بيانات البطاقة لا تُحفظ ولا تُرسل: لا توجد بوابة دفع مربوطة بعد
    $('checkout-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var orders = load(ORDERS_KEY);
      var d = new Date();
      orders.unshift({
        no: '#CB-' + String(d.getTime()).slice(-6),
        date: d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'),
        items: cart.map(lineLabel).join('، '), total: total, id: cart[0].id
      });
      save(ORDERS_KEY, orders);
      setCart([]);
      location.href = ROOT + 'account/code.html';
    });
  }

  function initOrders() {
    var body = $('orders-body');
    if (!body) return;
    load(ORDERS_KEY).slice().reverse().forEach(function (o) {
      var tr = body.rows[0].cloneNode(true);
      tr.cells[0].textContent = o.no;
      tr.cells[1].textContent = o.items;
      tr.cells[2].textContent = o.date;
      tr.cells[3].firstElementChild.textContent = 'قيد المراجعة';
      tr.cells[4].textContent = egp(o.total);
      tr.cells[5].querySelector('a').href = ROOT + 'product/code.html?id=' + encodeURIComponent(o.id);
      body.insertBefore(tr, body.rows[0]);
    });
    $('orders-count').textContent = 'عدد الطلبات: ' + body.rows.length;
  }

  // Tailwind يبني التنسيق بعد التحميل فيتغير مكان القسم، لذلك نعيد التمرير إليه
  window.addEventListener('load', function () {
    var target = location.hash && $(location.hash.slice(1));
    if (target) setTimeout(function () { target.scrollIntoView(); }, 300);
  });

  updateBadge();
  initSearch();
  initQuote();
  initProduct();
  initCart();
  initCheckout();
  initOrders();
})();
