const store = require('../../utils/store.js');

Page({
  data: {
    addresses: [], fromCheckout: false, showAdd: false,
    tags: ['家', '公司', '学校'],
    form: { name: '林小满', phone: '138****6688', detail: '', tag: '家' }
  },

  onLoad(options) { this.from = options.from === 'checkout'; },

  onShow() { this.refresh(); },

  refresh() {
    const s = store.init();
    this.setData({ addresses: s.addresses, fromCheckout: this.from });
  },

  choose(e) {
    store.selectAddress(e.currentTarget.dataset.id);
    wx.showToast({ title: '地址已更新', icon: 'success' });
    setTimeout(() => wx.navigateBack(), 500);
  },

  setDefault(e) {
    store.setDefaultAddress(e.currentTarget.dataset.id);
    wx.showToast({ title: '已设为默认', icon: 'success' });
    this.refresh();
  },

  del(e) {
    if (this.data.addresses.length <= 1) {
      wx.showToast({ title: '至少保留一个地址', icon: 'none' });
      return;
    }
    store.deleteAddress(e.currentTarget.dataset.id);
    wx.showToast({ title: '地址已删除', icon: 'success' });
    this.refresh();
  },

  openAdd() { this.setData({ showAdd: true }); },
  closeAdd() { this.setData({ showAdd: false }); },

  inName(e) { this.setData({ form: Object.assign({}, this.data.form, { name: e.detail.value }) }); },
  inPhone(e) { this.setData({ form: Object.assign({}, this.data.form, { phone: e.detail.value }) }); },
  inDetail(e) { this.setData({ form: Object.assign({}, this.data.form, { detail: e.detail.value }) }); },
  inTag(e) { this.setData({ form: Object.assign({}, this.data.form, { tag: this.data.tags[e.detail.value] }) }); },

  save() {
    const f = this.data.form;
    if (!f.name || !f.detail) {
      wx.showToast({ title: '请填写收货人和详细地址', icon: 'none' });
      return;
    }
    store.addAddress(f);
    this.setData({ showAdd: false, form: { name: '', phone: '', detail: '', tag: '家' } });
    wx.showToast({ title: '地址已保存', icon: 'success' });
    this.refresh();
  }
});
