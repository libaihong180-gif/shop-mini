#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""ShopMini 作品截图：用 headless Edge CDP 在真实交互后截取 4 张 PNG。

用法：
    python docs/capture_screenshots.py

脚本会自动检测预览服务（http://127.0.0.1:18102），若未启动则自动拉起，
交互完成后输出 docs/screenshots/ 下 4 张手机截图。
"""
import base64
import json
import os
import subprocess
import sys
import time
import urllib.request

import websocket

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PREVIEW = os.path.join(ROOT, "preview")
OUT = os.path.join(ROOT, "docs", "screenshots")
URL = "http://127.0.0.1:18102/"
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
CDP_PORT = 9337
VIEWPORT = {"width": 430, "height": 932, "deviceScaleFactor": 2, "mobile": False}


def http_get(path, timeout=3):
    with urllib.request.urlopen("http://127.0.0.1:18102" + path, timeout=timeout) as r:
        return json.loads(r.read().decode())


def http_post(path):
    req = urllib.request.Request(
        "http://127.0.0.1:18102" + path, data=b"{}", method="POST",
        headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=5) as r:
        return json.loads(r.read().decode())


def service_ready():
    try:
        return http_get("/api/health").get("ok") is True
    except Exception:
        return False


def main():
    os.makedirs(OUT, exist_ok=True)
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

    # 恢复干净演示数据
    http_post("/api/reset")

    def cdp_http(path):
        with urllib.request.urlopen("http://127.0.0.1:%d%s" % (CDP_PORT, path), timeout=5) as r:
            return json.loads(r.read().decode())

    proc = subprocess.Popen([
        EDGE, "--headless=new", "--disable-gpu", "--no-sandbox",
        "--remote-debugging-port=%d" % CDP_PORT, "--remote-allow-origins=*",
        "--user-data-dir=" + os.path.join(os.environ.get("TEMP", "/tmp"), "shopmini_shots"),
        "--window-size=1440,900", "about:blank",
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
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

        ws = websocket.create_connection(
            next(t["webSocketDebuggerUrl"] for t in tabs if t["type"] == "page"), timeout=30)
        seq = [0]

        def cmd(method, params=None):
            seq[0] += 1
            mid = seq[0]
            ws.send(json.dumps({"id": mid, "method": method, "params": params or {}}))
            while True:
                msg = json.loads(ws.recv())
                if msg.get("id") == mid:
                    return msg.get("result", {})

        def js(expr):
            r = cmd("Runtime.evaluate", {
                "expression": expr, "returnByValue": True, "awaitPromise": True})
            return r.get("result", {}).get("value")

        def shot(name):
            data = cmd("Page.captureScreenshot", {
                "format": "png", "captureBeyondViewport": False})["data"]
            path = os.path.join(OUT, name)
            with open(path, "wb") as f:
                f.write(base64.b64decode(data))
            print("  saved %s (%d bytes)" % (name, len(data)))

        cmd("Page.enable")
        cmd("Runtime.enable")
        cmd("Emulation.setDeviceMetricsOverride", VIEWPORT)
        cmd("Page.navigate", {"url": URL})
        time.sleep(2.5)

        # 1) 首页：真实点击首个商品的加购按钮，等待 toast 消失后截图
        print("capture 01-home.png")
        js("document.querySelector('[data-act=quickAdd]').click()")
        time.sleep(2.2)
        shot("01-home.png")

        # 2) 商品详情：点击第二件商品，切换规格 SKU
        print("capture 02-detail.png")
        js("document.querySelectorAll('.goods-card')[1].click()")
        time.sleep(0.9)
        js("document.querySelectorAll('.sku-chip')[1].click()")
        time.sleep(0.7)
        shot("02-detail.png")

        # 3) 购物车：返回首页再加购耳机，进入购物车调整数量
        print("capture 03-cart.png")
        js("document.querySelector('[data-nav=home]').click()")
        time.sleep(0.6)
        js("[1,3,6].forEach(function(i){document.querySelectorAll('.goods-card')[i].querySelector('[data-act=quickAdd]').click();})")
        time.sleep(0.5)
        js("document.querySelector('[data-nav=cart]').click()")
        time.sleep(0.8)
        js("document.querySelector('[data-act=qtyPlus]').click()")
        time.sleep(2.2)  # 等待「已加入购物车」toast 完全消失
        shot("03-cart.png")

        # 4) 商家后台：宽屏下真实点击左侧「商家端」按钮，再切回手机视口截图
        print("capture 04-merchant.png")
        cmd("Emulation.setDeviceMetricsOverride", {
            "width": 1440, "height": 900, "deviceScaleFactor": 1, "mobile": False})
        time.sleep(0.6)
        js("document.querySelector('[data-mode=merchant]').click()")
        time.sleep(0.6)
        cmd("Emulation.setDeviceMetricsOverride", VIEWPORT)
        time.sleep(1.0)
        shot("04-merchant.png")

        ws.close()
        print("截图完成：%s" % OUT)
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except Exception:
            proc.kill()
        if owned_server:
            owned_server.terminate()
            try:
                owned_server.wait(timeout=5)
            except Exception:
                owned_server.kill()


if __name__ == "__main__":
    main()
