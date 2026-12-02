const store = require('../../utils/store.js');
const NAMES = { unpaid: '待付款', unshipped: '待发货', unreceived: '待收货', done: '已完成' };

Page({
  data: { orders: [] },

  onShow() { this.refresh(); },

  refresh() {
    const s = store.init();
    const orders = s.orders.slice().reverse().map(o => {
      const first = o.items[0] || {};
      return Object.assign({}, o, {
        statusText: NAMES[o.status] || o.status,
        emoji: first.emoji || '📦',
        summary: first.name + (o.items.length > 1 ? ' 等 ' + o.items.length + ' 件' : ''),
        totalText: store.money(o.total),
        canShip: o.status === 'unshipped'
      });
    });
    this.setData({ orders });
  },

  ship(e) {
    store.setOrderStatus(e.currentTarget.dataset.id, 'unreceived');
    wx.showToast({ title: '已发货', icon: 'success' });
    this.refresh();
  }
});
