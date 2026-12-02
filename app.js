// ShopMini 微信商城小程序 · 入口
const store = require('./utils/store.js');

App({
  onLaunch() {
    store.init();
  },
  onShow() {
    // 演示项目：保持数据持久化，不做自动清理
  },
  globalData: {
    version: '1.0.0'
  }
});
