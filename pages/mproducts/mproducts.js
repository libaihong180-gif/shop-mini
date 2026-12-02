const store = require('../../utils/store.js');

Page({
  data: {
    products: [], cats: [], showAdd: false,
    emojis: ['🎁', '☕', '🧴', '🎧', '👟', '🕯️', '💎'],
    form: { name: '', price: '99', stock: '100', category: 'home', catName: '家居生活', emoji: '🎁' }
  },

  onShow() { this.refresh(); },

  refresh() {
    const s = store.init();
    s.products.forEach(p => { if (p.onSale === undefined) p.onSale = true; });
    store.set(s);
    this.setData({ products: s.products.slice(), cats: s.categories.slice(1) });
  },

  toggleSale(e) {
    const p = store.toggleSale(e.currentTarget.dataset.id);
    wx.showToast({ title: p && p.onSale ? '商品已上架' : '商品已下架', icon: 'success' });
    this.refresh();
  },

  openAdd() { this.setData({ showAdd: true }); },
  closeAdd() { this.setData({ showAdd: false }); },

  inName(e) { this.setData({ form: Object.assign({}, this.data.form, { name: e.detail.value }) }); },
  inPrice(e) { this.setData({ form: Object.assign({}, this.data.form, { price: e.detail.value }) }); },
  inStock(e) { this.setData({ form: Object.assign({}, this.data.form, { stock: e.detail.value }) }); },
  inCat(e) {
    const c = this.data.cats[e.detail.value];
    this.setData({ form: Object.assign({}, this.data.form, { category: c.id, catName: c.name }) });
  },
  inEmoji(e) { this.setData({ form: Object.assign({}, this.data.form, { emoji: this.data.emojis[e.detail.value] }) }); },

  save() {
    const f = this.data.form;
    if (!f.name.trim()) { wx.showToast({ title: '请填写商品名称', icon: 'none' }); return; }
    store.addProduct({ name: f.name.trim(), price: f.price, stock: f.stock, category: f.category, emoji: f.emoji });
    this.setData({ showAdd: false, form: { name: '', price: '99', stock: '100', category: 'home', catName: '家居生活', emoji: '🎁' } });
    wx.showToast({ title: '商品已发布', icon: 'success' });
    this.refresh();
  }
});
