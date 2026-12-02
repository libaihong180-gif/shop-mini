const store = require('../../utils/store.js');

Page({
  data: { stats: {}, chart: [] },

  onShow() { this.refresh(); },

  refresh() {
    const s = store.init();
    const week = s.stats.week;
    const max = Math.max.apply(null, week.map(d => d.sales));
    const chart = week.map(d => ({
      label: d.label,
      h: Math.round(d.sales / max * 240) + 30,
      val: (d.sales / 1000).toFixed(1) + 'k'
    }));
    this.setData({
      stats: Object.assign({}, s.stats, {
        todaySales: s.stats.todaySales.toLocaleString(),
        visitors: s.stats.visitors.toLocaleString()
      }),
      chart
    });
  },

  goProducts() { wx.navigateTo({ url: '/pages/mproducts/mproducts' }); },
  goOrders() { wx.navigateTo({ url: '/pages/morders/morders' }); }
});
