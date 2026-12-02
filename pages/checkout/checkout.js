const store = require('../../utils/store.js');

Page({
  data: {
    address: {}, items: [], goods: '0.00', discount: '0.00', total: '0.00',
    coupon: null, couponText: '选择优惠券 ›', note: ''
  },

  onShow() { this.refresh(); },

  refresh() {
    const s = store.init();
    const items = store.selectedItems(s).map(i => Object.assign({}, i, { amount: store.money(i.price * i.qty) }));
    const t = store.totals(s);
    const c = s.coupons.find(x => x.id === s.selectedCouponId);
    const a = s.addresses.find(x => x.id === s.selectedAddressId) || s.addresses[0];
    this.setData({
      address: a || {},
      items,
      goods: store.money(t.goods),
      discount: store.money(t.discount),
      total: store.money(t.total),
      coupon: c || null,
      couponText: c ? '-¥' + c.amount + '（' + c.title + '）' : '选择优惠券 ›'
    });
  },

  pickAddress() { wx.navigateTo({ url: '/pages/address/address?from=checkout' }); },

  pickCoupon() {
    const s = store.init();
    const goods = store.totals(s).goods;
    const usable = s.coupons.filter(c => goods >= c.threshold);
    const labels = ['不使用优惠券'].concat(usable.map(c => c.title + '（减 ¥' + c.amount + '）'));
    wx.showActionSheet({
      itemList: labels,
      success: res => {
        const id = res.tapIndex === 0 ? '' : usable[res.tapIndex - 1].id;
        store.selectCoupon(id);
        this.refresh();
      },
      fail: () => {}
    });
  },

  onNote(e) { this.setData({ note: e.detail.value }); },

  submit() {
    const r = store.submitOrder(this.data.note);
    if (!r.ok) { wx.showToast({ title: r.msg, icon: 'none' }); return; }
    wx.redirectTo({ url: '/pages/orders/orders' });
    wx.showToast({ title: '下单成功，请付款', icon: 'success' });
  }
});
