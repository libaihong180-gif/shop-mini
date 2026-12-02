const store = require('../../utils/store.js');

Page({
  data: { product: {}, sku: {} },

  onLoad(options) {
    this.pid = options.id || '';
  },

  onShow() { this.refresh(); },

  refresh() {
    const s = store.init();
    const p = store.product(this.pid || s.currentProductId);
    s.currentProductId = p.id;
    if (!p.skus.find(x => x.id === s.selectedSkuId)) s.selectedSkuId = p.skus[0].id;
    store.set(s);
    this.setData({ product: p, sku: store.skuOf(p, s.selectedSkuId) });
  },

  pickSku(e) {
    const s = store.init();
    s.selectedSkuId = e.currentTarget.dataset.id;
    store.set(s);
    this.refresh();
  },

  addCart() {
    store.addToCart(this.data.product.id, this.data.sku.id, 1, true);
    wx.showToast({ title: '已加入购物车', icon: 'success' });
  },

  buyNow() {
    const s = store.init();
    s.cart.forEach(i => { i.selected = false; });
    store.set(s);
    store.addToCart(this.data.product.id, this.data.sku.id, 1, true);
    wx.navigateTo({ url: '/pages/checkout/checkout' });
  },

  goHome() { wx.switchTab({ url: '/pages/index/index' }); },

  onShareAppMessage() {
    return { title: this.data.product.name, path: '/pages/detail/detail?id=' + this.data.product.id };
  }
});
