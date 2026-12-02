const store = require('../../utils/store.js');

Page({
  data: { coupons: [] },

  onShow() {
    const s = store.init();
    this.setData({ coupons: s.coupons });
  }
});
