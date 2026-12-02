/* ============================================================
   ShopMini H5 预览 · 交互逻辑（零依赖原生 JS）
   状态通过 /api/state 持久化到 preview/state.json
   ============================================================ */
(function () {
  'use strict';

  var S = null;
  var bannerIdx = 0;
  var bannerTimer = null;
  var toastTimer = null;
  var $ = function (sel) { return document.querySelector(sel); };

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function money(n) { return Number(n || 0).toFixed(2); }
  function pad(n) { return String(n).padStart(2, '0'); }
  function nowStr() {
    var d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }
  function product(id) { return S.products.find(function (p) { return p.id === id; }) || S.products[0]; }
  function skuOf(p, id) { return p.skus.find(function (s) { return s.id === id; }) || p.skus[0]; }
  function cartCount() { return S.cart.reduce(function (n, i) { return n + i.qty; }, 0); }
  function selectedItems() { return S.cart.filter(function (i) { return i.selected; }); }
  function address() { return S.addresses.find(function (a) { return a.id === S.selectedAddressId; }) || S.addresses[0]; }
  function totals(items) {
    var goods = items.reduce(function (n, i) { return n + i.price * i.qty; }, 0);
    var discount = 0;
    var c = S.coupons.find(function (x) { return x.id === S.selectedCouponId; });
    if (c && goods >= c.threshold) discount = c.amount;
    return { goods: goods, discount: discount, total: Math.max(0, goods - discount) };
  }

  /* ---------- 网络 ---------- */
  function apiGet(path) {
    return fetch(path).then(function (r) { return r.json(); });
  }
  function apiPost(path, body) {
    return fetch(path, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {})
    }).then(function (r) { return r.json(); });
  }
  function save() { apiPost('/api/state', S).catch(function () {}); }
  function commit() { save(); render(); }
  function toast(msg) {
    var el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 1900);
  }

  /* ---------- 导航 ---------- */
  function go(page, opts) {
    opts = opts || {};
    S.page = page;
    if (opts.productId) {
      S.currentProductId = opts.productId;
      var p = product(opts.productId);
      S.selectedSkuId = p.skus[0].id;
    }
    if (opts.filter) S.orderFilter = opts.filter;
    $('#viewport').scrollTop = 0;
    save();
    render();
  }

  /* ---------- 状态栏 ---------- */
  function paintStatus() {
    var sb = $('#statusbar');
    var light = false, bg = '#fff';
    if (S.mode === 'merchant') { light = true; bg = '#1d2130'; }
    else if (S.page === 'detail') { light = true; bg = product(S.currentProductId).gradient; }
    else if (S.page === 'user') { light = true; bg = 'linear-gradient(135deg,#ff9a5c,#f4511e)'; }
    else if (S.page === 'home') { bg = '#fff7f2'; }
    sb.classList.toggle('light', light);
    sb.style.background = bg;
  }

  /* ---------- 渲染分发 ---------- */
  function render() {
    if (!S) return;
    paintStatus();

    var modeBtns = $('#modeSwitch').querySelectorAll('button');
    for (var i = 0; i < modeBtns.length; i++) {
      modeBtns[i].classList.toggle('active', modeBtns[i].dataset.mode === S.mode);
    }

    $('#viewport').innerHTML = S.mode === 'merchant' ? renderMerchant() : renderUser();

    var withTab = ['home', 'cart', 'orders', 'user'].indexOf(S.page) >= 0;
    $('#tabbar').classList.toggle('hidden', S.mode === 'merchant' || !withTab);
    if (S.mode !== 'merchant' && withTab) $('#tabbar').innerHTML = tabbarHTML();

    renderQuickNav();
    var captions = {
      home: '首页 · 商城精选', detail: '商品详情', cart: '购物车', checkout: '确认订单',
      orders: '我的订单', user: '个人中心', address: '收货地址', coupons: '我的优惠券',
      dashboard: '商家 · 数据概览', products: '商家 · 商品管理', morders: '商家 · 订单管理'
    };
    var key = S.mode === 'merchant' ? S.mpage : S.page;
    $('#stageCaption').textContent = 'ShopMini · ' + (captions[key] || '演示');
  }

  function tabbarHTML() {
    var tabs = [
      { p: 'home', i: '🏠', t: '首页' }, { p: 'detail', i: '🔍', t: '逛逛' },
      { p: 'cart', i: '🛒', t: '购物车' }, { p: 'orders', i: '📋', t: '订单' },
      { p: 'user', i: '👤', t: '我的' }
    ];
    return tabs.map(function (x) {
      var on = S.page === x.p || (x.p === 'detail' && S.page === 'checkout');
      var badge = x.p === 'cart' && cartCount() ? '<em style="position:absolute;top:2px;right:calc(50% - 18px);background:#ff6b35;color:#fff;font-size:8px;font-style:normal;border-radius:8px;padding:0 4px">' + cartCount() + '</em>' : '';
      return '<button data-nav="' + x.p + '" class="' + (on ? 'on' : '') + '"><span class="ti">' + x.i + '</span><span class="tl">' + x.t + '</span>' + badge + '</button>';
    }).join('');
  }

  function renderQuickNav() {
    var list = S.mode === 'merchant'
      ? [['dashboard', '📊 数据概览'], ['products', '📦 商品管理'], ['morders', '🧾 订单管理']]
      : [['home', '🏠 首页'], ['detail', '🏷️ 商品详情'], ['cart', '🛒 购物车'], ['checkout', '💳 确认订单'],
         ['orders', '📋 我的订单'], ['user', '👤 个人中心'], ['address', '📍 地址管理'], ['coupons', '🎟️ 优惠券']];
    $('#quickNav').innerHTML = list.map(function (x) {
      var cur = S.mode === 'merchant' ? S.mpage === x[0] : S.page === x[0];
      return '<button data-quick="' + x[0] + '" class="' + (cur ? 'on' : '') + '">' + x[1] + '</button>';
    }).join('');
  }

  function renderUser() {
    switch (S.page) {
      case 'detail': return detailHTML();
      case 'cart': return cartHTML();
      case 'checkout': return checkoutHTML();
      case 'orders': return ordersHTML();
      case 'user': return userHTML();
      case 'address': return addressHTML();
      case 'coupons': return couponsHTML();
      default: return homeHTML();
    }
  }

  /* ---------- 首页 ---------- */
  function bannerHTML() {
    var b = S.banners[bannerIdx];
    return '<div class="banner" style="background:' + b.gradient + '">' +
      '<span class="banner-badge">' + esc(b.badge) + '</span>' +
      '<div class="banner-copy"><h2>' + esc(b.title) + '</h2><p>' + esc(b.sub) + '</p>' +
      '<span class="shop-now">立即抢购 →</span></div>' +
      '<div class="banner-emoji">' + b.emoji + '</div>' +
      '<div class="banner-dots">' + S.banners.map(function (_, i) {
        return '<i class="' + (i === bannerIdx ? 'on' : '') + '"></i>';
      }).join('') + '</div></div>';
  }
  function startBanner() {
    clearInterval(bannerTimer);
    bannerTimer = setInterval(function () {
      if (!S || S.mode !== 'user' || S.page !== 'home') return;
      bannerIdx = (bannerIdx + 1) % S.banners.length;
      var el = $('.banner');
      if (el) el.outerHTML = bannerHTML();
    }, 4200);
  }
  function homeHTML() {
    var cat = S.activeCategory || 'all';
    var list = S.products.filter(function (p) { return cat === 'all' || p.category === cat; });
    return '<div class="page">' +
      '<div class="home-top"><div class="home-logo">S</div>' +
      '<div class="home-location">杭州<small>配送至</small></div>' +
      '<div class="search-pill"><svg width="13" height="13" viewBox="0 0 16 16" fill="none"><circle cx="7" cy="7" r="5" stroke="currentColor" stroke-width="1.6"/><path d="m11 11 4 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>搜索好物</div></div>' +
      '<div class="banner-wrap">' + bannerHTML() + '</div>' +
      '<div class="cat-grid">' + S.categories.map(function (c) {
        return '<button data-cat="' + c.id + '"><span class="cat-icon">' + c.emoji + '</span><span>' + esc(c.name) + '</span></button>';
      }).join('') + '</div>' +
      '<div class="notice"><span class="tag">公告</span><span class="txt">秋日焕新季进行中，全场满 199 减 30，新客首单再减 10 元</span><span>›</span></div>' +
      '<div class="section-title"><h3>' + (cat === 'all' ? '为你推荐' : S.categories.find(function (c) { return c.id === cat; }).name) + '</h3><span>' + list.length + ' 件好物</span></div>' +
      '<div class="goods-grid">' + list.map(function (p) {
        return '<div class="goods-card" data-act="openDetail" data-id="' + p.id + '">' +
          '<div class="goods-cover" style="background:' + p.gradient + '"><span class="emoji">' + p.emoji + '</span><span class="tag">' + esc(p.tag) + '</span></div>' +
          '<div class="goods-info"><div class="name">' + esc(p.name) + '</div>' +
          '<div class="meta"><span class="price"><span class="cur">¥</span><span class="int">' + p.price + '</span></span><span class="sales">已售 ' + p.sales + '</span>' +
          '<button class="add" data-act="quickAdd" data-id="' + p.id + '" aria-label="加入购物车">+</button></div></div></div>';
      }).join('') + '</div>' +
      '<div class="home-end">— 已经到底啦 —</div></div>';
  }

  /* ---------- 商品详情 ---------- */
  function detailHTML() {
    var p = product(S.currentProductId);
    var sku = skuOf(p, S.selectedSkuId);
    return '<div class="page">' +
      '<div class="detail-cover" style="background:' + p.gradient + '">' +
      '<button class="detail-back" data-nav="home">‹</button><button class="detail-share" data-act="share">↗</button>' +
      '<span class="emoji">' + p.emoji + '</span></div>' +
      '<div class="detail-body">' +
      '<div class="detail-price-row"><span class="price"><span class="cur">¥</span><span class="int">' + sku.price + '</span></span><span class="origin">¥' + p.originalPrice + '</span><span class="pill brand" style="margin-left:auto">' + esc(p.tag) + '</span></div>' +
      '<div class="detail-name">' + esc(p.name) + '</div><div class="detail-sub">' + esc(p.subtitle) + ' · 已售 ' + p.sales + ' · 评分 ' + p.rating + '</div>' +
      '<div class="detail-tags"><span>七天无理由</span><span>正品保障</span><span>极速发货</span></div>' +
      '<div class="detail-row"><span class="k">选择</span><span class="sku-list">' + p.skus.map(function (s) {
        return '<button class="sku-chip ' + (s.id === sku.id ? 'on' : '') + '" data-act="pickSku" data-sku="' + s.id + '">' + esc(s.name) + '</button>';
      }).join('') + '</span></div>' +
      '<div class="detail-row"><span class="k">配送</span><span class="v">浙江杭州 至 全国 · 包邮</span><span class="arrow">›</span></div>' +
      '<div class="detail-row"><span class="k">服务</span><span class="v">由 ShopMini 官方旗舰店 发货并提供售后</span></div>' +
      '<div class="detail-desc-title">商品详情</div><div class="detail-desc">' + esc(p.desc) + '</div>' +
      '<div class="detail-service"><span><b>✓</b> 正品保障</span><span><b>✓</b> 七天退换</span><span><b>✓</b> 极速退款</span></div>' +
      '</div>' +
      '<div class="detail-footer"><button class="mini" data-nav="home"><i>🏠</i>首页</button>' +
      '<button class="mini" data-act="quickAdd" data-id="' + p.id + '"><i>🛒</i>加购</button>' +
      '<button class="cart-btn btn-ghost" data-act="addToCart" data-id="' + p.id + '">加入购物车</button>' +
      '<button class="buy-btn btn-primary" data-act="buyNow" data-id="' + p.id + '">立即购买</button></div></div>';
  }

  /* ---------- 购物车 ---------- */
  function cartHTML() {
    if (!S.cart.length) {
      return '<div class="page"><div class="navbar"><button class="back" data-nav="home">‹</button><div class="title">购物车</div><div class="right"></div></div>' +
        '<div class="empty"><div class="ei">🛒</div><p>购物车还是空的</p><p>去挑几件喜欢的商品吧</p><br><button class="btn-primary" style="padding:9px 22px" data-nav="home">去逛逛</button></div></div>';
    }
    var all = S.cart.every(function (i) { return i.selected; });
    var sel = selectedItems();
    var t = totals(sel);
    return '<div class="page"><div class="cart-head">购物车<span>共 ' + cartCount() + ' 件商品</span></div>' +
      '<div class="cart-list">' + S.cart.map(function (it, idx) {
        return '<div class="cart-item">' +
          '<button class="checkbox ' + (it.selected ? 'on' : '') + '" data-act="toggleItem" data-idx="' + idx + '">' + (it.selected ? '✓' : '') + '</button>' +
          '<div class="cart-thumb" style="background:' + it.gradient + '">' + it.emoji + '</div>' +
          '<div class="cart-meta"><div class="name">' + esc(it.name) + '</div><span class="sku">' + esc(it.skuName) + '</span>' +
          '<div class="bottom"><span class="price"><span class="cur">¥</span><span class="int">' + it.price + '</span></span>' +
          '<div style="display:flex;align-items:center;gap:8px"><div class="counter">' +
          '<button data-act="qtyMinus" data-idx="' + idx + '">−</button><span>' + it.qty + '</span><button data-act="qtyPlus" data-idx="' + idx + '">+</button></div>' +
          '<button data-act="removeItem" data-idx="' + idx + '" style="color:#c2c7d0;font-size:14px">🗑</button></div></div></div></div>';
      }).join('') + '</div>' +
      '<div class="cart-bar"><button class="all" data-act="toggleAll"><span class="checkbox ' + (all ? 'on' : '') + '">' + (all ? '✓' : '') + '</span>全选</button>' +
      '<span class="sum">合计 <b class="price">¥' + money(t.total) + '</b></span>' +
      '<button class="checkout btn-primary" data-act="toCheckout">结算(' + sel.length + ')</button></div></div>';
  }

  /* ---------- 结算 ---------- */
  function checkoutHTML() {
    var items = selectedItems();
    if (!items.length) {
      return '<div class="page"><div class="navbar"><button class="back" data-nav="cart">‹</button><div class="title">确认订单</div><div class="right"></div></div>' +
        '<div class="empty"><div class="ei">📦</div><p>没有待结算的商品</p><br><button class="btn-primary" style="padding:9px 22px" data-nav="cart">返回购物车</button></div></div>';
    }
    var a = address();
    var t = totals(items);
    var c = S.coupons.find(function (x) { return x.id === S.selectedCouponId; });
    return '<div class="page"><div class="navbar"><button class="back" data-nav="cart">‹</button><div class="title">确认订单</div><div class="right"></div></div>' +
      '<div class="ck-block" data-act="pickAddress"><div class="ck-block-title">收货地址<span class="more">切换 ›</span></div>' +
      (a ? '<div class="ck-address"><span class="pin">📍</span><div><div><span class="who">' + esc(a.name) + '</span><span class="phone">' + esc(a.phone) + '</span></div><div class="detail">' + esc(a.detail) + '</div></div></div>'
         : '<div class="ck-address">请添加收货地址 ›</div>') + '</div>' +
      '<div class="ck-block"><div class="ck-block-title">商品清单<span class="more">' + items.length + ' 种商品</span></div>' +
      items.map(function (it) {
        return '<div class="ck-goods"><div class="thumb" style="background:' + it.gradient + '">' + it.emoji + '</div>' +
          '<div class="n">' + esc(it.name) + '<small>' + esc(it.skuName) + '</small></div>' +
          '<div class="p">¥' + money(it.price * it.qty) + '<small>×' + it.qty + '</small></div></div>';
      }).join('') + '</div>' +
      '<div class="ck-block"><div class="ck-line"><span class="label">配送方式</span><span class="value">普通快递 · 免运费</span></div>' +
      '<div class="ck-line" data-act="pickCoupon"><span class="label">优惠券</span><span class="value ' + (c ? '' : 'muted') + '">' + (c ? '-¥' + c.amount + '（' + esc(c.title) + '）' : '选择优惠券 ›') + '</span></div>' +
      '<div class="ck-line"><span class="label">商品金额</span><span class="value muted">¥' + money(t.goods) + '</span></div>' +
      '<div class="ck-line"><span class="label">优惠减免</span><span class="value">-¥' + money(t.discount) + '</span></div>' +
      '<div class="ck-total">实付款 <b>¥' + money(t.total) + '</b></div></div>' +
      '<div class="ck-block"><div class="ck-block-title">订单备注</div><input class="ck-note" id="orderNote" placeholder="选填：如有特殊要求请备注"></div>' +
      '<div class="ck-footer"><span class="amount">实付款 <b>¥' + money(t.total) + '</b></span>' +
      '<button class="submit btn-primary" data-act="submitOrder">提交订单</button></div></div>';
  }

  /* ---------- 订单 ---------- */
  function statusText(s) {
    return { unpaid: '待付款', unshipped: '待发货', unreceived: '待收货', done: '已完成' }[s] || s;
  }
  function ordersHTML() {
    var filters = [['all', '全部'], ['unpaid', '待付款'], ['unshipped', '待发货'], ['unreceived', '待收货'], ['done', '已完成']];
    var list = S.orders.filter(function (o) { return S.orderFilter === 'all' || o.status === S.orderFilter; });
    return '<div class="page"><div class="navbar"><button class="back" data-nav="user">‹</button><div class="title">我的订单</div><div class="right">全部</div></div>' +
      '<div class="order-tabs">' + filters.map(function (f) {
        return '<button data-filter="' + f[0] + '" class="' + (S.orderFilter === f[0] ? 'on' : '') + '">' + f[1] + '</button>';
      }).join('') + '</div>' +
      '<div class="order-list">' + (list.length ? list.map(function (o) {
        var acts = '';
        if (o.status === 'unpaid') acts = '<button data-act="cancelOrder" data-id="' + o.id + '">取消订单</button><button class="main" data-act="payOrder" data-id="' + o.id + '">立即付款</button>';
        else if (o.status === 'unshipped') acts = '<button data-act="remindShip" data-id="' + o.id + '">提醒发货</button>';
        else if (o.status === 'unreceived') acts = '<button class="main" data-act="receiveOrder" data-id="' + o.id + '">确认收货</button>';
        else acts = '<button data-act="rebuy" data-id="' + o.id + '">再次购买</button>';
        return '<div class="order-card"><div class="top"><span>订单号 ' + esc(o.no) + '</span><span class="st ' + o.status + '">' + statusText(o.status) + '</span></div>' +
          o.items.map(function (it) {
            return '<div class="goods"><div class="thumb" style="background:' + it.gradient + '">' + it.emoji + '</div>' +
              '<div class="gn">' + esc(it.name) + '<small>' + esc(it.skuName) + '</small></div>' +
              '<div class="gp">¥' + money(it.price) + '<small>×' + it.qty + '</small></div></div>';
          }).join('') +
          '<div class="total">共 ' + o.items.reduce(function (n, i) { return n + i.qty; }, 0) + ' 件 合计 <b>¥' + money(o.total) + '</b></div>' +
          '<div class="order-actions">' + acts + '</div></div>';
      }).join('') : '<div class="empty"><div class="ei">📭</div><p>暂无相关订单</p></div>') + '</div></div>';
  }

  /* ---------- 个人中心 ---------- */
  function userHTML() {
    var counts = {
      unpaid: S.orders.filter(function (o) { return o.status === 'unpaid'; }).length,
      unshipped: S.orders.filter(function (o) { return o.status === 'unshipped'; }).length,
      unreceived: S.orders.filter(function (o) { return o.status === 'unreceived'; }).length,
      done: S.orders.filter(function (o) { return o.status === 'done'; }).length
    };
    return '<div class="page"><div class="user-hero"><div class="user-profile"><div class="avatar">👩</div>' +
      '<div><div class="nick">林小满</div><div class="sub">Hi，今天也要好好生活呀</div></div><span class="vip">✦ 会员</span></div>' +
      '<div class="user-stats"><div><b>12</b><span>优惠券</span></div><div><b>2860</b><span>积分</span></div><div><b>8</b><span>收藏</span></div></div></div>' +
      '<div class="user-orders"><div class="hd">我的订单<span data-nav="orders">全部订单 ›</span></div>' +
      '<div class="user-order-grid">' + [
        ['unpaid', '💰', '待付款'], ['unshipped', '📦', '待发货'], ['unreceived', '🚚', '待收货'], ['done', '✅', '已完成']
      ].map(function (x) {
        return '<button data-act="goOrder" data-filter="' + x[0] + '"><i>' + x[1] + '</i>' + x[2] + (counts[x[0]] ? '<em>' + counts[x[0]] + '</em>' : '') + '</button>';
      }).join('') + '</div></div>' +
      '<div class="user-tools"><div class="hd">常用工具</div><div class="user-tool-grid">' + [
        ['coupons', '🎟️', '优惠券'], ['address', '📍', '地址管理'], ['orders', '🧾', '我的订单'], ['cart', '🛒', '购物车'],
        ['home', '🏠', '首页'], ['home', '⭐', '我的收藏'], ['home', '💬', '联系客服'], ['home', '⚙️', '设置']
      ].map(function (x) { return '<button data-nav="' + x[0] + '"><i>' + x[1] + '</i>' + x[2] + '</button>'; }).join('') + '</div></div>' +
      '<button class="user-logout" data-act="logout">退出登录</button></div>';
  }

  /* ---------- 地址 ---------- */
  function addressHTML() {
    return '<div class="page"><div class="navbar"><button class="back" data-nav="checkout">‹</button><div class="title">收货地址</div><div class="right"></div></div>' +
      '<div class="addr-list">' + S.addresses.map(function (a) {
        return '<div class="addr-card ' + (a.isDefault ? 'default' : '') + '"><div class="line1">' + esc(a.name) +
          '<span class="phone">' + esc(a.phone) + '</span><span class="tag">' + esc(a.tag) + '</span></div>' +
          '<div class="line2">' + esc(a.detail) + '</div><div class="ops">' +
          (S.pageFrom === 'checkout' ? '<button class="hl" data-act="chooseAddressFromList" data-id="' + a.id + '">选择</button>' : '') +
          '<button data-act="setDefault" data-id="' + a.id + '">' + (a.isDefault ? '默认地址' : '设为默认') + '</button>' +
          '<button data-act="delAddress" data-id="' + a.id + '">删除</button></div></div>';
      }).join('') + '</div><button class="add-fab btn-primary" data-act="openAddAddress">+ 新增收货地址</button></div>';
  }
  function openAddressPicker() {
    openModal('<div class="mh"><b>选择收货地址</b><button class="x" data-act="closeModal">×</button></div>' +
      S.addresses.map(function (a) {
        return '<div class="coupon-pick ' + (a.id === S.selectedAddressId ? 'on' : '') + '" data-act="chooseAddress" data-id="' + a.id + '">' +
          '<div><b style="font-size:12px">' + esc(a.name) + ' ' + esc(a.phone) + '</b><div style="font-size:10px;color:#9aa0aa;margin-top:3px">' + esc(a.detail) + '</div></div><span class="chk">' + (a.id === S.selectedAddressId ? '✓' : '') + '</span></div>';
      }).join('') +
      '<button class="modal-submit btn-primary" data-act="goAddressManage">管理地址</button>');
  }
  function openCouponPicker() {
    var goods = totals(selectedItems()).goods;
    openModal('<div class="mh"><b>选择优惠券</b><button class="x" data-act="closeModal">×</button></div>' +
      '<div class="coupon-pick ' + (!S.selectedCouponId ? 'on' : '') + '" data-act="chooseCoupon" data-id=""><div>不使用优惠券</div><span class="chk">' + (!S.selectedCouponId ? '✓' : '') + '</span></div>' +
      S.coupons.map(function (c) {
        var ok = goods >= c.threshold;
        return '<div class="coupon-pick ' + (S.selectedCouponId === c.id ? 'on' : '') + ' ' + (ok ? '' : 'disabled') + '" data-act="chooseCoupon" data-id="' + c.id + '">' +
          '<div><span class="amt">¥' + c.amount + '</span> <b style="font-size:11px">' + esc(c.title) + '</b><div style="font-size:9px;color:#9aa0aa;margin-top:2px">' + esc(c.desc) + ' · 满' + c.threshold + '可用</div></div>' +
          '<span class="chk">' + (S.selectedCouponId === c.id ? '✓' : '') + '</span></div>';
      }).join(''));
  }
  function openAddAddress() {
    openModal('<div class="mh"><b>新增收货地址</b><button class="x" data-act="closeModal">×</button></div>' +
      '<div class="form-field"><label>收货人</label><input id="afName" placeholder="请输入姓名" value="林小满"></div>' +
      '<div class="form-field"><label>手机号</label><input id="afPhone" placeholder="请输入手机号" value="138****6688"></div>' +
      '<div class="form-field"><label>详细地址</label><input id="afDetail" placeholder="省 / 市 / 区 / 街道门牌"></div>' +
      '<div class="form-field"><label>标签</label><select id="afTag"><option>家</option><option>公司</option><option>学校</option></select></div>' +
      '<button class="modal-submit btn-primary" data-act="saveAddress">保存地址</button>');
  }
  function openAddProduct() {
    openModal('<div class="mh"><b>新增商品</b><button class="x" data-act="closeModal">×</button></div>' +
      '<div class="form-field"><label>商品名称</label><input id="pfName" placeholder="请输入商品名称"></div>' +
      '<div class="form-field"><label>售价（元）</label><input id="pfPrice" type="number" min="1" value="99" placeholder="售价"></div>' +
      '<div class="form-field"><label>库存</label><input id="pfStock" type="number" min="0" value="100"></div>' +
      '<div class="form-field"><label>分类</label><select id="pfCat">' + S.categories.slice(1).map(function (c) { return '<option value="' + c.id + '">' + c.name + '</option>'; }).join('') + '</select></div>' +
      '<div class="form-field"><label>图标</label><select id="pfEmoji"><option>🎁</option><option>☕</option><option>🧴</option><option>🎧</option><option>👟</option><option>🕯️</option><option>💎</option></select></div>' +
      '<button class="modal-submit btn-primary" data-act="saveProduct">发布商品</button>');
  }
  function couponsHTML() {
    return '<div class="page"><div class="navbar"><button class="back" data-nav="user">‹</button><div class="title">我的优惠券</div><div class="right"></div></div>' +
      '<div class="coupon-list">' + S.coupons.map(function (c) {
        return '<div class="coupon"><div class="left"><b><i>¥</i>' + c.amount + '</b><span>满' + c.threshold + '可用</span></div>' +
          '<div class="right"><div class="t">' + esc(c.title) + '</div><div class="d">' + esc(c.desc) + '</div><div class="e">有效期至 ' + c.expire + '</div></div></div>';
      }).join('') + '</div></div>';
  }

  /* ---------- 商家端 ---------- */
  function renderMerchant() {
    var tabs = [['dashboard', '📊 数据概览'], ['products', '📦 商品管理'], ['morders', '🧾 订单管理']];
    return '<div class="page"><div class="merchant-navbar"><span class="logo">S</span><span class="t">ShopMini 商家后台</span><span class="role">管理员</span></div>' +
      '<div class="md-tabs">' + tabs.map(function (t) {
        return '<button data-mtab="' + t[0] + '" class="' + (S.mpage === t[0] ? 'on' : '') + '">' + t[1] + '</button>';
      }).join('') + '</div>' +
      (S.mpage === 'products' ? merchantProducts() : S.mpage === 'morders' ? merchantOrders() : merchantDashboard()) + '</div>';
  }
  function barChart() {
    var d = S.stats.week, max = Math.max.apply(null, d.map(function (x) { return x.sales; }));
    var W = 320, H = 152, pad = 22, gap = (W - pad * 2) / d.length, bw = gap * 0.5;
    var bars = d.map(function (x, i) {
      var h = (x.sales / max) * (H - 46), bx = pad + i * gap + (gap - bw) / 2, by = H - 26 - h;
      return '<rect x="' + bx.toFixed(1) + '" y="' + by.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="4" fill="url(#barGrad)"/>' +
        '<text x="' + (bx + bw / 2).toFixed(1) + '" y="' + (by - 5).toFixed(1) + '" font-size="8" fill="#ff6b35" font-weight="700" text-anchor="middle">' + (x.sales / 1000).toFixed(1) + 'k</text>' +
        '<text x="' + (bx + bw / 2).toFixed(1) + '" y="' + (H - 9) + '" font-size="8" fill="#9aa0aa" text-anchor="middle">' + x.label + '</text>';
    }).join('');
    return '<svg viewBox="0 0 ' + W + ' ' + H + '"><defs><linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffa16a"/><stop offset="100%" stop-color="#ff6b35"/></linearGradient></defs>' +
      '<line x1="' + pad + '" y1="' + (H - 26) + '" x2="' + (W - pad) + '" y2="' + (H - 26) + '" stroke="#eef0f4"/>' + bars + '</svg>';
  }
  function merchantDashboard() {
    var st = S.stats;
    return '<div class="md-headline"><h2>数据概览</h2><p>实时掌握店铺经营情况 · 今日</p></div>' +
      '<div class="md-stat-grid">' +
      '<div class="md-stat"><div class="k">今日销售额</div><div class="v"><small>¥</small>' + st.todaySales.toLocaleString() + '</div><div class="delta">↑ 12.8% 较昨日</div><span class="deco">💰</span></div>' +
      '<div class="md-stat"><div class="k">今日订单数</div><div class="v">' + st.todayOrders + '<small> 单</small></div><div class="delta">↑ 8.4% 较昨日</div><span class="deco">🧾</span></div>' +
      '<div class="md-stat"><div class="k">访客数</div><div class="v">' + st.visitors.toLocaleString() + '</div><div class="delta">↑ 15.2% 较昨日</div><span class="deco">👀</span></div>' +
      '<div class="md-stat"><div class="k">支付转化率</div><div class="v">' + st.conversion + '<small>%</small></div><div class="delta">↑ 1.6% 较昨日</div><span class="deco">📈</span></div>' +
      '</div><div class="md-card"><div class="hd"><b>近 7 日销售额</b><span>单位：元</span></div><div class="chart-wrap">' + barChart() + '</div>' +
      '<div class="chart-legend"><span><i></i>销售额趋势</span></div></div>' +
      '<div class="md-card"><div class="hd"><b>转化漏斗</b><span>访客 → 支付</span></div><div class="funnel">' +
      '<div class="step"><div class="bar">3,860</div><div class="lbl">商品访客</div></div>' +
      '<div class="step"><div class="bar blue">1,240</div><div class="lbl">加购人数</div></div>' +
      '<div class="step"><div class="bar green">162</div><div class="lbl">支付订单</div></div></div></div>';
  }
  function merchantProducts() {
    return '<div class="md-headline"><h2>商品管理</h2><p>共 ' + S.products.length + ' 件商品 · 上架 ' + S.products.filter(function (p) { return p.onSale !== false; }).length + ' 件</p></div>' +
      '<button class="md-add btn-primary" data-act="openAddProduct">+ 新增商品</button>' +
      '<div class="md-card">' + S.products.map(function (p) {
        var on = p.onSale !== false;
        return '<div class="md-product"><div class="thumb" style="background:' + p.gradient + '">' + p.emoji + '</div>' +
          '<div class="info"><div class="n">' + esc(p.name) + '</div><div class="m">销量 ' + p.sales + ' · 库存 ' + p.stock + ' · ' + esc(p.tag) + '</div>' +
          '<div class="p">¥' + p.price + '</div></div>' +
          '<button class="md-switch ' + (on ? 'on' : '') + '" data-act="toggleSale" data-id="' + p.id + '" aria-label="上下架"><i></i></button></div>';
      }).join('') + '</div>';
  }
  function merchantOrders() {
    var list = S.orders.slice().reverse();
    return '<div class="md-headline"><h2>订单管理</h2><p>待发货 ' + S.orders.filter(function (o) { return o.status === 'unshipped'; }).length + ' 单 · 共 ' + S.orders.length + ' 单</p></div>' +
      list.map(function (o) {
        var canShip = o.status === 'unshipped';
        return '<div class="md-order"><div class="top"><span>订单号 ' + esc(o.no) + '</span><b class="st ' + o.status + '">' + statusText(o.status) + '</b></div>' +
          '<div class="mid"><span class="em">' + o.items[0].emoji + '</span><span class="nm">' + esc(o.items[0].name) + (o.items.length > 1 ? ' 等 ' + o.items.length + ' 件' : '') + '</span><span>¥' + money(o.total) + '</span></div>' +
          '<div class="bot"><span class="amt">¥' + money(o.total) + '</span>' +
          '<button class="' + (canShip ? '' : 'done') + '" data-act="' + (canShip ? 'shipOrder' : 'noop') + '" data-id="' + o.id + '">' + (canShip ? '立即发货' : statusText(o.status)) + '</button></div></div>';
      }).join('');
  }

  /* ---------- 弹窗 ---------- */
  function openModal(html) {
    $('#modalMask').innerHTML = '<div class="modal">' + html + '</div>';
    $('#modalMask').classList.add('show');
  }
  function closeModal() {
    $('#modalMask').classList.remove('show');
    $('#modalMask').innerHTML = '';
  }

  /* ---------- 业务动作 ---------- */
  function addCartItem(id, skuId, qty, selected) {
    var p = product(id), sku = skuOf(p, skuId);
    var found = S.cart.find(function (i) { return i.productId === p.id && i.skuId === sku.id; });
    if (found) found.qty += qty;
    else S.cart.push({
      productId: p.id, skuId: sku.id, skuName: sku.name, name: p.name,
      emoji: p.emoji, gradient: p.gradient, price: sku.price, qty: qty, selected: selected !== false
    });
  }
  function submitOrder() {
    var items = selectedItems();
    if (!items.length) return toast('请先选择商品');
    var a = address();
    if (!a) return toast('请先添加收货地址');
    var t = totals(items);
    var d = new Date();
    var no = 'SM' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + String(S.orders.length + 1).padStart(4, '0');
    S.orders.unshift({
      id: 'o' + Date.now(), no: no, status: 'unpaid', createdAt: nowStr(),
      items: items.map(function (i) {
        return { productId: i.productId, name: i.name, skuName: i.skuName, emoji: i.emoji, gradient: i.gradient, price: i.price, qty: i.qty };
      }),
      goodsTotal: t.goods, couponAmount: t.discount, total: t.total,
      address: { name: a.name, phone: a.phone, detail: a.detail }
    });
    S.cart = S.cart.filter(function (i) { return !i.selected; });
    S.selectedCouponId = '';
    S.orderFilter = 'unpaid';
    go('orders');
    toast('下单成功，请完成付款');
  }
  function findOrder(id) { return S.orders.find(function (o) { return o.id === id; }); }

  function handleAct(act, d) {
    d = d || {};
    var idx = Number(d.idx);
    switch (act) {
      case 'openDetail': go('detail', { productId: d.id }); break;
      case 'quickAdd':
        addCartItem(d.id, null, 1, true); commit(); toast('已加入购物车'); break;
      case 'addToCart':
        addCartItem(d.id, S.selectedSkuId, 1, true); commit(); toast('已加入购物车'); break;
      case 'pickSku': S.selectedSkuId = d.sku; commit(); break;
      case 'buyNow':
        S.cart.forEach(function (i) { i.selected = false; });
        addCartItem(d.id, S.selectedSkuId, 1, true);
        go('checkout'); break;
      case 'toggleItem': S.cart[idx].selected = !S.cart[idx].selected; commit(); break;
      case 'toggleAll': {
        var all = S.cart.every(function (i) { return i.selected; });
        S.cart.forEach(function (i) { i.selected = !all; }); commit(); break;
      }
      case 'qtyPlus': S.cart[idx].qty++; commit(); break;
      case 'qtyMinus': if (S.cart[idx].qty > 1) { S.cart[idx].qty--; commit(); } break;
      case 'removeItem': S.cart.splice(idx, 1); commit(); toast('已删除'); break;
      case 'toCheckout': if (selectedItems().length) go('checkout'); else toast('请先选择商品'); break;
      case 'pickAddress': openAddressPicker(); break;
      case 'pickCoupon': openCouponPicker(); break;
      case 'chooseAddress':
        S.selectedAddressId = d.id; closeModal(); commit(); toast('收货地址已更新'); break;
      case 'chooseCoupon': S.selectedCouponId = d.id || ''; closeModal(); commit(); break;
      case 'submitOrder': submitOrder(); break;
      case 'payOrder': {
        var o = findOrder(d.id); if (o) { o.status = 'unshipped'; commit(); toast('付款成功，商家将尽快发货'); }
        break;
      }
      case 'receiveOrder': {
        var o2 = findOrder(d.id); if (o2) { o2.status = 'done'; commit(); toast('已确认收货'); }
        break;
      }
      case 'cancelOrder':
        S.orders = S.orders.filter(function (x) { return x.id !== d.id; }); commit(); toast('订单已取消'); break;
      case 'remindShip': toast('已提醒商家发货'); break;
      case 'rebuy': {
        var o3 = findOrder(d.id);
        if (o3) { o3.items.forEach(function (it) { addCartItem(it.productId, null, it.qty, true); }); commit(); toast('商品已加入购物车'); }
        break;
      }
      case 'goOrder': S.orderFilter = d.filter; go('orders'); break;
      case 'goAddressManage': S.pageFrom = 'checkout'; closeModal(); go('address'); break;
      case 'openAddAddress': openAddAddress(); break;
      case 'saveAddress': {
        var name = $('#afName').value.trim(), phone = $('#afPhone').value.trim(), detail = $('#afDetail').value.trim();
        if (!name || !detail) return toast('请填写收货人和地址');
        S.addresses.push({ id: 'a' + Date.now(), name: name, phone: phone || '138****0000', detail: detail, tag: $('#afTag').value, isDefault: false });
        closeModal(); commit(); toast('地址已保存'); break;
      }
      case 'setDefault':
        S.addresses.forEach(function (a) { a.isDefault = a.id === d.id; });
        S.selectedAddressId = d.id; commit(); toast('已设为默认'); break;
      case 'delAddress':
        if (S.addresses.length <= 1) return toast('至少保留一个地址');
        S.addresses = S.addresses.filter(function (a) { return a.id !== d.id; });
        if (S.selectedAddressId === d.id) S.selectedAddressId = S.addresses[0].id;
        commit(); toast('地址已删除'); break;
      case 'chooseAddressFromList': S.selectedAddressId = d.id; go('checkout'); toast('收货地址已更新'); break;
      case 'openAddProduct': openAddProduct(); break;
      case 'saveProduct': {
        var nm = $('#pfName').value.trim();
        if (!nm) return toast('请填写商品名称');
        var pr = Math.max(1, Number($('#pfPrice').value) || 99);
        var em = $('#pfEmoji').value;
        S.products.unshift({
          id: 'p' + Date.now(), name: nm, subtitle: '商家新品 · 品质保证', price: pr, originalPrice: Math.round(pr * 1.4),
          sales: 0, stock: Math.max(0, Number($('#pfStock').value) || 0), category: $('#pfCat').value, emoji: em,
          tag: '新品上架', rating: 5.0, gradient: 'linear-gradient(135deg,#ffe0c7,#ff9f68)',
          desc: nm + '，ShopMini 商家后台新上架商品，品质保证，欢迎选购。',
          skus: [{ id: 'sku' + Date.now(), name: '标准装', price: pr }], onSale: true
        });
        closeModal(); commit(); toast('商品已发布'); break;
      }
      case 'toggleSale': {
        var p = product(d.id);
        p.onSale = p.onSale === false;
        commit(); toast(p.onSale ? '商品已上架' : '商品已下架'); break;
      }
      case 'shipOrder': {
        var o4 = findOrder(d.id); if (o4) { o4.status = 'unreceived'; commit(); toast('已发货，等待买家收货'); }
        break;
      }
      case 'closeModal': closeModal(); break;
      case 'share': toast('分享链接已复制'); break;
      case 'logout': toast('演示模式下暂不支持退出'); break;
      case 'noop': break;
      default: break;
    }
  }

  /* ---------- 事件委托 ---------- */
  document.addEventListener('click', function (e) {
    var el;
    if ((el = e.target.closest('[data-act]'))) { handleAct(el.dataset.act, el.dataset); return; }
    if ((el = e.target.closest('[data-mode]'))) { S.mode = el.dataset.mode; save(); render(); return; }
    if ((el = e.target.closest('[data-quick]'))) {
      var q = el.dataset.quick;
      if (q === 'detail') go('detail', { productId: S.currentProductId });
      else if (q === 'checkout') { if (!selectedItems().length) addCartItem('p1', null, 1, true); go('checkout'); }
      else go(q);
      return;
    }
    if ((el = e.target.closest('[data-nav]'))) {
      S.pageFrom = el.dataset.nav === 'address' ? 'checkout' : '';
      go(el.dataset.nav); return;
    }
    if ((el = e.target.closest('[data-mtab]'))) { S.mpage = el.dataset.mtab; commit(); return; }
    if ((el = e.target.closest('[data-filter]'))) { S.orderFilter = el.dataset.filter; commit(); return; }
    if ((el = e.target.closest('[data-cat]'))) { S.activeCategory = el.dataset.cat; commit(); return; }
    if (e.target.id === 'resetBtn') { resetAll(); return; }
    if (e.target.id === 'modalMask') { closeModal(); return; }
  });

  $('#clock').textContent = '9:41';

  function resetAll() {
    return apiPost('/api/reset', {}).then(function () {
      return apiGet('/api/state');
    }).then(function (state) {
      S = state; bannerIdx = 0; closeModal(); render(); toast('演示数据已重置');
    });
  }

  /* ---------- 启动 ---------- */
  apiGet('/api/state').then(function (state) {
    S = state;
    if (!S.activeCategory) S.activeCategory = 'all';
    if (!S.mpage) S.mpage = 'dashboard';
    window.__shop = {
      ready: true,
      state: function () { return S; },
      act: function (name, data) { handleAct(name, data || {}); },
      go: function (page, opts) { go(page, opts); },
      reset: function () { return resetAll(); },
      render: function () { render(); }
    };
    render();
    startBanner();
  }).catch(function (err) {
    $('#viewport').innerHTML = '<div class="empty"><div class="ei">⚠️</div><p>加载失败，请确认已运行 python run.py</p><p style="font-size:10px">' + esc(err.message) + '</p></div>';
  });
})();
