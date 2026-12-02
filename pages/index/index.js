const store = require('../../utils/store.js');

Page({
  data: {
    banners: [], categories: [], products: [], catName: '为你推荐', cartCount: 0
  },

  onShow() { this.refresh(); },

  refresh() {
    const s = store.init();
    const list = s.activeCategory === 'all'
      ? s.products
      : s.products.filter(p => p.category === s.activeCategory);
    const cat = s.categories.find(c => c.id === s.activeCategory);
    this.setData({
      banners: s.banners,
      categories: s.categories,
      products: list,
      catName: s.activeCategory === 'all' ? '为你推荐' : (cat ? cat.name : '为你推荐'),
      cartCount: store.cartCount(s)
    });
  },

  onCat(e) {
    const s = store.init();
    s.activeCategory = e.currentTarget.dataset.id;
    store.set(s);
    this.refresh();
  },

  openDetail(e) {
    wx.navigateTo({ url: '/pages/detail/detail?id=' + e.currentTarget.dataset.id });
  },

  quickAdd(e) {
    store.addToCart(e.currentTarget.dataset.id, null, 1, true);
    wx.showToast({ title: '已加入购物车', icon: 'success' });
    this.refresh();
  },

  onSearch() {
    wx.showToast({ title: '搜索演示：共 ' + this.data.products.length + ' 件商品', icon: 'none' });
  },

  onShareAppMessage() {
    return { title: 'ShopMini · 秋日焕新季', path: '/pages/index/index' };
  }
});
