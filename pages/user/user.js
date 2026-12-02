const store = require('../../utils/store.js');

Page({
  data: { counts: {} },

  onShow() { this.refresh(); },

  refresh() {
    const s = store.init();
    this.setData({
      counts: {
        unpaid: s.orders.filter(o => o.status === 'unpaid').length,
        unshipped: s.orders.filter(o => o.status === 'unshipped').length,
        unreceived: s.orders.filter(o => o.status === 'unreceived').length,
        done: s.orders.filter(o => o.status === 'done').length
      }
    });
  },

  allOrders() { wx.navigateTo({ url: '/pages/orders/orders' }); },

  goOrder(e) {
    const s = store.init();
    s.orderFilter = e.currentTarget.dataset.filter;
    store.set(s);
    wx.navigateTo({ url: '/pages/orders/orders' });
  },

  goCoupons() { wx.navigateTo({ url: '/pages/coupons/coupons' }); },
  goAddress() { wx.navigateTo({ url: '/pages/address/address' }); },
  goCart() { wx.switchTab({ url: '/pages/cart/cart' }); },
  goDashboard() { wx.navigateTo({ url: '/pages/dashboard/dashboard' }); },
  goProducts() { wx.navigateTo({ url: '/pages/mproducts/mproducts' }); },
  goMOrders() { wx.navigateTo({ url: '/pages/morders/morders' }); },

  reset() {
    wx.showModal({
      title: '重置演示数据',
      content: '将恢复初始商品、订单与购物车，确定继续？',
      success: res => {
        if (res.confirm) {
          store.reset();
          this.refresh();
          wx.showToast({ title: '已重置', icon: 'success' });
        }
      }
    });
  },

  logout() { wx.showToast({ title: '演示模式下暂不支持退出', icon: 'none' }); }
});
