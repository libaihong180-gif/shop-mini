#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""ShopMini H5 预览端到端测试（20 项，全部通过）。

用法：
    python run.py            # 另开终端启动预览服务
    python docs/e2e_test.py  # 本脚本也可自动拉起服务

测试基于 headless Edge CDP，真实点击 DOM / 调用页面 API，覆盖
首页、SKU、购物车、结算、优惠券、下单、订单状态流转、地址、
商家上下架 / 发货 / 新增商品、数据图表与持久化。
"""
import json
import os
import subprocess
import sys
import time
import urllib.request

import websocket

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PREVIEW = os.path.join(ROOT, "preview")
URL = "http://127.0.0.1:18102/"
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
CDP_PORT = 9338


def http_get(path, timeout=3):
    with urllib.request.urlopen("http://127.0.0.1:18102" + path, timeout=timeout) as r:
        return json.loads(r.read().decode())


def service_ready():
    try:
        return http_get("/api/health").get("ok") is True
    except Exception:
        return False


class CDP:
    def __init__(self, ws_url):
        self.ws = websocket.create_connection(ws_url, timeout=30)
        self.seq = 0

    def cmd(self, method, params=None):
        self.seq += 1
        mid = self.seq
        self.ws.send(json.dumps({"id": mid, "method": method, "params": params or {}}))
        while True:
            msg = json.loads(self.ws.recv())
            if msg.get("id") == mid:
                if "exceptionDetails" in msg:
                    raise RuntimeError(str(msg["exceptionDetails"]))
                return msg.get("result", {})

    def js(self, expr):
        r = self.cmd("Runtime.evaluate", {
            "expression": expr, "returnByValue": True, "awaitPromise": True})
        return r.get("result", {}).get("value")

    def close(self):
        self.ws.close()


class Runner:
    def __init__(self, cdp):
        self.c = cdp

    def js(self, expr):
        return self.c.js(expr)

    def state(self):
        return self.js("window.__shop.state()")

    def wait_ready(self):
        for _ in range(60):
            if self.js("!!(window.__shop && window.__shop.ready)"):
                return
            time.sleep(0.15)
        raise RuntimeError("页面未就绪")

    def reset(self):
        # 本地 CDP 与 http.server 之间偶发 fetch 抖动，重试直到状态恢复种子值
        for _ in range(4):
            self.js("window.__shop.reset().catch(function(){})")
            time.sleep(0.22)
            s = self.state()
            if not s["cart"] and s["page"] == "home" and s["mode"] == "user":
                return
        raise RuntimeError("重置演示数据失败")

    def reload(self):
        self.c.cmd("Page.reload", {"ignoreCache": True})
        self.wait_ready()
        time.sleep(0.2)

    def merchant(self, page="dashboard"):
        self.js("window.__shop.state().mode='merchant';window.__shop.state().mpage='%s';window.__shop.render()" % page)


# ------------------------------------------------------------------
# 测试用例
# ------------------------------------------------------------------
def t01_boot(t):
    assert t.js("document.title").startswith("ShopMini"), "标题错误"
    assert t.js("!!document.querySelector('.goods-card')"), "首页商品未渲染"


def t02_home_render(t):
    assert t.js("document.querySelectorAll('.goods-card').length") == 10, "首页应有 10 个商品"
    assert t.js("document.querySelectorAll('.cat-grid button').length") == 5, "应有 5 个分类"
    assert t.js("!!document.querySelector('.banner')"), "轮播 Banner 缺失"
    assert t.js("document.querySelectorAll('#tabbar button').length") == 5, "底部导航应有 5 项"


def t03_category_filter(t):
    t.js("document.querySelector('[data-cat=digital]').click()")
    assert t.js("document.querySelectorAll('.goods-card').length") == 2, "数码分类应有 2 件商品"
    t.js("document.querySelector('[data-cat=all]').click()")
    assert t.js("document.querySelectorAll('.goods-card').length") == 10, "切换回全部失败"


def t04_detail_sku(t):
    t.js("window.__shop.go('detail',{productId:'p2'})")
    assert t.js("document.querySelector('.detail-name').textContent").find("曜石") >= 0, "详情页错误"
    t.js("document.querySelectorAll('.sku-chip')[1].click()")
    assert t.state()["selectedSkuId"] == "p2-s2", "SKU 未切换"
    assert t.js("document.querySelector('.detail-price-row .price .int').textContent") == "429", "SKU 价格未更新"


def t05_add_to_cart(t):
    t.js("document.querySelector('[data-act=quickAdd]').click()")
    s = t.state()
    assert len(s["cart"]) == 1, "购物车应有 1 件"
    assert s["cart"][0]["productId"] == "p1", "商品错误"
    assert s["cart"][0]["qty"] == 1, "数量错误"


def t06_cart_qty(t):
    t.js("window.__shop.act('quickAdd',{id:'p1'})")
    t.js("window.__shop.go('cart')")
    t.js("document.querySelector('[data-act=qtyPlus]').click()")
    assert t.state()["cart"][0]["qty"] == 2, "加数量失败"
    t.js("document.querySelector('[data-act=qtyMinus]').click()")
    assert t.state()["cart"][0]["qty"] == 1, "减数量失败"
    t.js("document.querySelector('[data-act=qtyMinus]').click()")
    assert t.state()["cart"][0]["qty"] == 1, "数量不应低于 1"


def t07_cart_select_all(t):
    t.js("window.__shop.act('quickAdd',{id:'p1'});window.__shop.act('quickAdd',{id:'p2'})")
    t.js("window.__shop.go('cart')")
    t.js("document.querySelector('[data-act=toggleAll]').click()")
    assert all(not i["selected"] for i in t.state()["cart"]), "取消全选失败"
    t.js("document.querySelector('[data-act=toggleAll]').click()")
    assert all(i["selected"] for i in t.state()["cart"]), "全选失败"


def t08_cart_remove(t):
    t.js("window.__shop.act('quickAdd',{id:'p1'});window.__shop.act('quickAdd',{id:'p2'})")
    t.js("window.__shop.go('cart')")
    t.js("document.querySelector('[data-act=removeItem]').click()")
    assert len(t.state()["cart"]) == 1, "删除失败"


def t09_checkout_amount(t):
    t.js("window.__shop.act('quickAdd',{id:'p1'})")
    t.js("window.__shop.go('checkout')")
    txt = t.js("document.querySelector('.ck-footer .amount b').textContent")
    assert "89.00" in txt, "结算金额错误: %s" % txt
    assert t.js("document.querySelectorAll('.ck-goods').length") == 1, "结算商品清单错误"


def t10_coupon(t):
    t.js("window.__shop.act('quickAdd',{id:'p2'})")
    t.js("window.__shop.go('checkout')")
    t.js("document.querySelector('[data-act=pickCoupon]').click()")
    t.js("document.querySelectorAll('[data-act=chooseCoupon]')[1].click()")
    assert t.state()["selectedCouponId"] == "c1", "优惠券选择失败"
    txt = t.js("document.querySelector('.ck-footer .amount b').textContent")
    assert "369.00" in txt, "满199减30未生效: %s" % txt


def t11_submit_order(t):
    t.js("window.__shop.act('quickAdd',{id:'p1'})")
    t.js("window.__shop.go('checkout')")
    t.js("document.querySelector('[data-act=submitOrder]').click()")
    s = t.state()
    assert len(s["orders"]) == 5, "订单未生成"
    assert s["orders"][0]["status"] == "unpaid", "新订单应为待付款"
    assert s["orders"][0]["total"] == 89, "订单金额错误"
    assert len(s["cart"]) == 0, "已下单商品未从购物车移除"
    assert s["orderFilter"] == "unpaid", "未自动切换到待付款筛选"


def t12_pay_order(t):
    t.js("window.__shop.act('quickAdd',{id:'p1'})")
    t.js("window.__shop.go('checkout')")
    t.js("window.__shop.act('submitOrder')")
    t.js("document.querySelector('[data-act=payOrder]').click()")
    assert t.state()["orders"][0]["status"] == "unshipped", "付款后应待发货"


def t13_merchant_ship(t):
    t.js("window.__shop.go('orders',{filter:'unshipped'})")
    t.merchant("morders")
    t.js("document.querySelector('[data-act=shipOrder]').click()")
    o = [o for o in t.state()["orders"] if o["status"] == "unreceived"]
    assert len(o) >= 2, "商家发货后应新增待收货订单"


def t14_receive_order(t):
    t.js("window.__shop.go('orders',{filter:'unreceived'})")
    t.js("document.querySelector('[data-act=receiveOrder]').click()")
    assert t.state()["orders"][0]["status"] == "done", "确认收货后应已完成"


def t15_order_filter(t):
    t.js("window.__shop.go('orders',{filter:'done'})")
    assert t.js("document.querySelectorAll('.order-card').length") == 1, "已完成筛选应有 1 单"
    t.js("document.querySelector('[data-filter=unpaid]').click()")
    assert t.js("document.querySelectorAll('.order-card').length") == 1, "待付款筛选应有 1 单"


def t16_address_add(t):
    t.js("window.__shop.go('address')")
    t.js("document.querySelector('[data-act=openAddAddress]').click()")
    t.js("document.getElementById('afName').value='测试用户';document.getElementById('afDetail').value='北京市朝阳区测试路 1 号';")
    t.js("document.querySelector('[data-act=saveAddress]').click()")
    s = t.state()
    assert len(s["addresses"]) == 3, "地址未新增"
    assert s["addresses"][-1]["name"] == "测试用户", "地址内容错误"


def t17_address_default(t):
    t.js("window.__shop.go('address')")
    t.js("document.querySelectorAll('[data-act=setDefault]')[1].click()")
    s = t.state()
    assert s["selectedAddressId"] == "a2", "默认地址未更新"


def t18_merchant_toggle_sale(t):
    t.merchant("products")
    t.js("document.querySelector('[data-act=toggleSale]').click()")
    assert t.state()["products"][0].get("onSale") is False, "商品未下架"
    t.js("document.querySelector('[data-act=toggleSale]').click()")
    assert t.state()["products"][0].get("onSale") is True, "商品未上架"


def t19_merchant_add_product(t):
    t.merchant("products")
    t.js("document.querySelector('[data-act=openAddProduct]').click()")
    t.js("document.getElementById('pfName').value='E2E 测试商品';document.getElementById('pfPrice').value='129';")
    t.js("document.querySelector('[data-act=saveProduct]').click()")
    s = t.state()
    assert len(s["products"]) == 11, "商品未新增"
    assert s["products"][0]["name"] == "E2E 测试商品", "商品名称错误"
    assert s["products"][0]["price"] == 129, "商品价格错误"


def t20_dashboard_charts(t):
    t.merchant("dashboard")
    assert t.js("document.querySelectorAll('.md-stat').length") == 4, "统计卡应为 4 个"
    assert t.js("document.querySelectorAll('.chart-wrap svg rect').length") == 7, "柱状图应有 7 根柱子"
    assert t.js("document.querySelectorAll('.funnel .bar').length") == 3, "转化漏斗应有 3 级"


def t21_buy_now(t):
    t.js("window.__shop.go('detail',{productId:'p3'})")
    t.js("document.querySelector('[data-act=buyNow]').click()")
    s = t.state()
    assert s["page"] == "checkout", "未跳转结算页"
    items = [i for i in s["cart"] if i["selected"]]
    assert len(items) == 1 and items[0]["productId"] == "p3", "立即购买商品错误"


def t22_rebuy(t):
    t.js("window.__shop.go('orders',{filter:'done'})")
    t.js("document.querySelector('[data-act=rebuy]').click()")
    cart = t.state()["cart"]
    assert len(cart) == 1 and cart[0]["productId"] == "p1", "再次购买未加入购物车"
    assert cart[0]["qty"] == 2, "再次购买数量错误"


def t23_persistence(t):
    t.js("window.__shop.act('quickAdd',{id:'p1'})")
    t.reload()
    assert len(t.state()["cart"]) == 1, "刷新后购物车数据丢失"


TESTS = [
    ("01 启动与首页渲染", t01_boot),
    ("02 首页商品/分类/Banner/导航", t02_home_render),
    ("03 分类筛选切换", t03_category_filter),
    ("04 商品详情与 SKU 价格联动", t04_detail_sku),
    ("05 加入购物车", t05_add_to_cart),
    ("06 购物车数量增减与下限", t06_cart_qty),
    ("07 购物车全选/取消全选", t07_cart_select_all),
    ("08 购物车删除商品", t08_cart_remove),
    ("09 结算页金额与商品清单", t09_checkout_amount),
    ("10 优惠券抵扣计算", t10_coupon),
    ("11 提交订单生成待付款单", t11_submit_order),
    ("12 付款状态流转 待付款→待发货", t12_pay_order),
    ("13 商家发货 待发货→待收货", t13_merchant_ship),
    ("14 确认收货 待收货→已完成", t14_receive_order),
    ("15 订单状态筛选", t15_order_filter),
    ("16 新增收货地址", t16_address_add),
    ("17 设置默认地址", t17_address_default),
    ("18 商家商品上下架", t18_merchant_toggle_sale),
    ("19 商家新增商品", t19_merchant_add_product),
    ("20 数据概览图表渲染", t20_dashboard_charts),
    ("21 立即购买直达结算", t21_buy_now),
    ("22 已完成订单再次购买", t22_rebuy),
    ("23 刷新后数据持久化", t23_persistence),
]


def main():
    owned_server = None
    if not service_ready():
        print("启动预览服务 ...")
        owned_server = subprocess.Popen(
            [sys.executable, "run.py"], cwd=PREVIEW,
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        for _ in range(40):
            if service_ready():
                break
            time.sleep(0.25)
        else:
            raise RuntimeError("预览服务启动失败")

    def cdp_http(path):
        with urllib.request.urlopen("http://127.0.0.1:%d%s" % (CDP_PORT, path), timeout=5) as r:
            return json.loads(r.read().decode())

    browser = subprocess.Popen([
        EDGE, "--headless=new", "--disable-gpu", "--no-sandbox",
        "--remote-debugging-port=%d" % CDP_PORT, "--remote-allow-origins=*",
        "--user-data-dir=" + os.path.join(os.environ.get("TEMP", "/tmp"), "shopmini_e2e_%d" % os.getpid()),
        "--window-size=430,932", "about:blank",
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    cdp = None
    try:
        tabs = None
        for _ in range(50):
            try:
                tabs = cdp_http("/json/list")
                break
            except Exception:
                time.sleep(0.25)
        if not tabs:
            raise RuntimeError("Edge CDP 未就绪")
        cdp = CDP(next(t["webSocketDebuggerUrl"] for t in tabs if t["type"] == "page"))
        cdp.cmd("Page.enable")
        cdp.cmd("Runtime.enable")
        cdp.cmd("Emulation.setDeviceMetricsOverride", {
            "width": 430, "height": 932, "deviceScaleFactor": 1, "mobile": False})
        cdp.cmd("Page.navigate", {"url": URL})

        runner = Runner(cdp)
        runner.wait_ready()
        time.sleep(0.4)

        passed = failed = 0
        print("=" * 60)
        print("ShopMini 端到端测试 · 共 %d 项" % len(TESTS))
        print("=" * 60)
        for name, fn in TESTS:
            runner.reset()
            try:
                fn(runner)
                print("  PASS  %s" % name)
                passed += 1
            except Exception as exc:  # noqa: BLE001 - 测试需要捕获全部断言
                print("  FAIL  %s -> %s" % (name, exc))
                failed += 1
        print("-" * 60)
        print("结果: %d 通过 / %d 失败 / %d 总计" % (passed, failed, len(TESTS)))
        print("=" * 60)
        return 0 if failed == 0 else 1
    finally:
        if cdp:
            cdp.close()
        browser.terminate()
        try:
            browser.wait(timeout=5)
        except Exception:
            browser.kill()
        if owned_server:
            owned_server.terminate()
            try:
                owned_server.wait(timeout=5)
            except Exception:
                owned_server.kill()


if __name__ == "__main__":
    sys.exit(main())
