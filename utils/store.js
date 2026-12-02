/* ShopMini 小程序状态与业务层（基于 wx.Storage 持久化） */
const seed = require('./data.js');
const KEY = 'shopmini_state_v1';

function clone(o) { return JSON.parse(JSON.stringify(o)); }
function money(n) { return Number(n || 0).toFixed(2); }
function pad(n) { return String(n).padStart(2, '0'); }

function fresh() {
  const s = clone(seed);
  s.cart = [];
  s.mode = 'user';
  s.activeCategory = 'all';
  s.currentProductId = s.products[0].id;
  s.selectedSkuId = s.products[0].skus[0].id;
  s.selectedAddressId = s.addresses[0].id;
  s.selectedCouponId = '';
  s.orderFilter = 'all';
  s.mpage = 'dashboard';
  return s;
}

function init() {
  let s = null;
  try { s = wx.getStorageSync(KEY); } catch (e) { /* ignore */ }
  if (!s || !Array.isArray(s.products) || !Array.isArray(s.cart)) {
    s = fresh();
    wx.setStorageSync(KEY, s);
  }
  return s;
}

function set(s) { wx.setStorageSync(KEY, s); return s; }
function reset() { const s = fresh(); return set(s); }

function product(id) {
  const s = init();
  return s.products.find(p => p.id === id) || s.products[0];
}
function skuOf(p, id) {
  return p.skus.find(x => x.id === id) || p.skus[0];
}

/* ---------------- 购物车 ---------------- */
function addToCart(id, skuId, qty, selected) {
  const s = init();
  const p = product(id);
  const sku = skuOf(p, skuId);
  const hit = s.cart.find(i => i.productId === p.id && i.skuId === sku.id);
  if (hit) hit.qty += (qty || 1);
  else s.cart.push({
    productId: p.id, skuId: sku.id, skuName: sku.name, name: p.name,
    emoji: p.emoji, gradient: p.gradient, price: sku.price,
    qty: qty || 1, selected: selected !== false
  });
  return set(s);
}
function toggleCartItem(idx) {
  const s = init();
  if (s.cart[idx]) s.cart[idx].selected = !s.cart[idx].selected;
  return set(s);
}
function toggleAll() {
  const s = init();
  const all = s.cart.every(i => i.selected);
  s.cart.forEach(i => { i.selected = !all; });
  return set(s);
}
function changeQty(idx, delta) {
  const s = init();
  if (s.cart[idx]) s.cart[idx].qty = Math.max(1, s.cart[idx].qty + delta);
  return set(s);
}
function removeCart(idx) {
  const s = init();
  s.cart.splice(idx, 1);
  return set(s);
}
function cartCount(s) {
  const state = s || init();
  return state.cart.reduce((n, i) => n + i.qty, 0);
}
function selectedItems(s) {
  const state = s || init();
  return state.cart.filter(i => i.selected);
}
function totals(s, items) {
  const state = s || init();
  const list = items || selectedItems(state);
  const goods = list.reduce((n, i) => n + i.price * i.qty, 0);
  const c = state.coupons.find(x => x.id === state.selectedCouponId);
  const discount = c && goods >= c.threshold ? c.amount : 0;
  return { goods, discount, total: Math.max(0, goods - discount) };
}

/* ---------------- 订单 ---------------- */
function submitOrder(note) {
  const s = init();
  const items = selectedItems(s);
  if (!items.length) return { ok: false, msg: '请先选择商品' };
  const a = s.addresses.find(x => x.id === s.selectedAddressId) || s.addresses[0];
  if (!a) return { ok: false, msg: '请先添加收货地址' };
  const t = totals(s, items);
  const d = new Date();
  const no = 'SM' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + String(s.orders.length + 1).padStart(4, '0');
  s.orders.unshift({
    id: 'o' + Date.now(), no, status: 'unpaid',
    createdAt: d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()),
    note: note || '',
    items: items.map(i => ({
      productId: i.productId, name: i.name, skuName: i.skuName,
      emoji: i.emoji, gradient: i.gradient, price: i.price, qty: i.qty
    })),
    goodsTotal: t.goods, couponAmount: t.discount, total: t.total,
    address: { name: a.name, phone: a.phone, detail: a.detail }
  });
  s.cart = s.cart.filter(i => !i.selected);
  s.selectedCouponId = '';
  s.orderFilter = 'unpaid';
  set(s);
  return { ok: true, order: s.orders[0] };
}
function setOrderStatus(id, status) {
  const s = init();
  const o = s.orders.find(x => x.id === id);
  if (o) { o.status = status; set(s); }
  return o;
}
function cancelOrder(id) {
  const s = init();
  s.orders = s.orders.filter(x => x.id !== id);
  return set(s);
}
function rebuy(id) {
  const s = init();
  const o = s.orders.find(x => x.id === id);
  if (!o) return set(s);
  o.items.forEach(it => {
    const p = s.products.find(x => x.id === it.productId);
    if (!p) return;
    const sku = p.skus.find(x => x.name === it.skuName) || p.skus[0];
    const hit = s.cart.find(i => i.productId === p.id && i.skuId === sku.id);
    if (hit) { hit.qty += it.qty; hit.selected = true; }
    else s.cart.push({
      productId: p.id, skuId: sku.id, skuName: sku.name, name: p.name,
      emoji: p.emoji, gradient: p.gradient, price: sku.price, qty: it.qty, selected: true
    });
  });
  return set(s);
}

/* ---------------- 商家 ---------------- */
function toggleSale(id) {
  const s = init();
  const p = s.products.find(x => x.id === id);
  if (p) { p.onSale = p.onSale === false; set(s); }
  return p;
}
function addProduct(data) {
  const s = init();
  const price = Math.max(1, Number(data.price) || 99);
  s.products.unshift({
    id: 'p' + Date.now(), name: data.name, subtitle: '商家新品 · 品质保证',
    price, originalPrice: Math.round(price * 1.4), sales: 0,
    stock: Math.max(0, Number(data.stock) || 0), category: data.category || 'home',
    emoji: data.emoji || '🎁', tag: '新品上架', rating: 5.0,
    gradient: 'linear-gradient(135deg,#ffe0c7,#ff9f68)',
    desc: data.name + '，ShopMini 商家后台新上架商品，品质保证，欢迎选购。',
    skus: [{ id: 'sku' + Date.now(), name: '标准装', price }], onSale: true
  });
  return set(s);
}

/* ---------------- 地址 / 优惠券 ---------------- */
function addAddress(data) {
  const s = init();
  s.addresses.push({
    id: 'a' + Date.now(), name: data.name, phone: data.phone || '138****0000',
    detail: data.detail, tag: data.tag || '家', isDefault: false
  });
  return set(s);
}
function setDefaultAddress(id) {
  const s = init();
  s.addresses.forEach(a => { a.isDefault = a.id === id; });
  s.selectedAddressId = id;
  return set(s);
}
function deleteAddress(id) {
  const s = init();
  if (s.addresses.length <= 1) return s;
  s.addresses = s.addresses.filter(a => a.id !== id);
  if (s.selectedAddressId === id) s.selectedAddressId = s.addresses[0].id;
  return set(s);
}
function selectAddress(id) { const s = init(); s.selectedAddressId = id; return set(s); }
function selectCoupon(id) { const s = init(); s.selectedCouponId = id || ''; return set(s); }

module.exports = {
  init, get: init, set, reset, money, product, skuOf,
  addToCart, toggleCartItem, toggleAll, changeQty, removeCart, cartCount, selectedItems, totals,
  submitOrder, setOrderStatus, cancelOrder, rebuy, toggleSale, addProduct,
  addAddress, setDefaultAddress, deleteAddress, selectAddress, selectCoupon
};
