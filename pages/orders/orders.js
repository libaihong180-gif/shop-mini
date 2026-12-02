const store = require('../../utils/store.js');
const NAMES = { unpaid: '待付款', unshipped: '待发货', unreceived: '待收货', done: '已完成' };

Page({
  data: {
    filters: [
      { id: 'all', name: '全部' }, { id: 'unpaid', name: '待付款' },
      { id: 'unshipped', name: '待发货' }, { id: 'unreceived', name: '待收货' },
      { id: 'done', name: '已完成' }
    ],
    filter: 'all', orders: []
  },

  onShow() { this.refresh(); },

  refresh() {
    const s = store.init();
    const orders = s.orders
      .filter(o => s.orderFilter === 'all' || o.status === s.orderFilter)
      .map(o => Object.assign({}, o, {
        statusText: NAMES[o.status] || o.status,
        count: o.items.reduce((n, i) => n + i.qty, 0),
        totalText: store.money(o.total),
        canPay: o.status === 'unpaid',
        canRemind: o.status === 'unshipped',
        canReceive: o.status === 'unreceived',
        canRebuy: o.status === 'done'
      }));
    this.setData({ filter: s.orderFilter, orders });
  },

  setFilter(e) {
    const s = store.init();
    s.orderFilter = e.currentTarget.dataset.id;
    store.set(s);
    this.refresh();
  },

  pay(e) {
    store.setOrderStatus(e.currentTarget.dataset.id, 'unshipped');
    wx.showToast({ title: '付款成功', icon: 'success' });
    this.refresh();
  },

  receive(e) {
    store.setOrderStatus(e.currentTarget.dataset.id, 'done');
    wx.showToast({ title: '已确认收货', icon: 'success' });
    this.refresh();
  },

  cancel(e) {
    store.cancelOrder(e.currentTarget.dataset.id);
    wx.showToast({ title: '订单已取消', icon: 'success' });
    this.refresh();
  },

  remind() { wx.showToast({ title: '已提醒商家发货', icon: 'none' }); },

  rebuy(e) {
    store.rebuy(e.currentTarget.dataset.id);
    wx.showToast({ title: '商品已加入购物车', icon: 'success' });
    setTimeout(() => wx.switchTab({ url: '/pages/cart/cart' }), 600);
  }
});
