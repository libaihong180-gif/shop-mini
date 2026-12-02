const store = require('../../utils/store.js');

Page({
  data: { cart: [], count: 0, selCount: 0, total: '0.00', all: false },

  onShow() { this.refresh(); },

  refresh() {
    const s = store.init();
    const items = store.selectedItems(s);
    const t = store.totals(s, items);
    this.setData({
      cart: s.cart,
      count: store.cartCount(s),
      selCount: items.length,
      total: store.money(t.total),
      all: s.cart.length > 0 && s.cart.every(i => i.selected)
    });
  },

  toggle(e) { store.toggleCartItem(Number(e.currentTarget.dataset.idx)); this.refresh(); },
  toggleAll() { store.toggleAll(); this.refresh(); },
  plus(e) { store.changeQty(Number(e.currentTarget.dataset.idx), 1); this.refresh(); },
  minus(e) { store.changeQty(Number(e.currentTarget.dataset.idx), -1); this.refresh(); },
  remove(e) {
    store.removeCart(Number(e.currentTarget.dataset.idx));
    wx.showToast({ title: '已删除', icon: 'success' });
    this.refresh();
  },
  checkout() {
    if (!store.selectedItems().length) {
      wx.showToast({ title: '请先选择商品', icon: 'none' });
      return;
    }
    wx.navigateTo({ url: '/pages/checkout/checkout' });
  },
  goHome() { wx.switchTab({ url: '/pages/index/index' }); }
});
