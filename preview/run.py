#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""ShopMini H5 预览服务（零第三方依赖）。

启动：
    python run.py

特性：
  * 从 18102 起自动探测可用端口
  * 静态托管 web/ 目录
  * /api/state  GET/POST  读写运行时状态（持久化到 state.json）
  * /api/reset  POST      恢复种子数据
  * /api/health GET       健康检查
"""
import json
import os
import socket
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

BASE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.join(BASE, "web")
SEED_FILE = os.path.join(WEB, "seed.json")
STATE_FILE = os.path.join(BASE, "state.json")
START_PORT = 18102


def load_seed():
    with open(SEED_FILE, "r", encoding="utf-8") as f:
        return json.load(f)


def atomic_write(path, data):
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    os.replace(tmp, path)


def ensure_state():
    if not os.path.exists(STATE_FILE):
        atomic_write(STATE_FILE, load_seed())


class Handler(SimpleHTTPRequestHandler):
    server_version = "ShopMiniPreview/1.0"

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=WEB, **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, max-age=0")
        super().end_headers()

    def _send_json(self, code, obj):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(body)

    def _body_json(self):
        length = int(self.headers.get("Content-Length", "0"))
        raw = self.rfile.read(length) if length else b"{}"
        return json.loads(raw.decode("utf-8"))

    def do_GET(self):
        path = self.path.split("?")[0]
        if path == "/api/health":
            return self._send_json(200, {"ok": True, "service": "shop-mini-preview"})
        if path == "/api/state":
            ensure_state()
            with open(STATE_FILE, "r", encoding="utf-8") as f:
                return self._send_json(200, json.load(f))
        if path == "/api/seed":
            return self._send_json(200, load_seed())
        return super().do_GET()

    def do_POST(self):
        path = self.path.split("?")[0]
        if path == "/api/state":
            try:
                data = self._body_json()
                atomic_write(STATE_FILE, data)
                return self._send_json(200, {"ok": True})
            except Exception as exc:  # noqa: BLE001 - 预览服务，返回错误即可
                return self._send_json(400, {"ok": False, "error": str(exc)})
        if path == "/api/reset":
            seed = load_seed()
            atomic_write(STATE_FILE, seed)
            return self._send_json(200, {"ok": True, "state": seed})
        return self._send_json(404, {"ok": False, "error": "not found"})

    def log_message(self, fmt, *args):
        # 屏蔽静态资源噪音，仅保留 API 调用
        if "/api/" in (self.path or ""):
            sys.stderr.write("%s - %s\n" % (self.address_string(), fmt % args))


def pick_port(start=START_PORT, tries=60):
    for port in range(start, start + tries):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            try:
                s.bind(("127.0.0.1", port))
                return port
            except OSError:
                continue
    raise RuntimeError("无法在 %d~%d 范围内找到可用端口" % (start, start + tries - 1))


def main():
    ensure_state()
    port = pick_port()
    url = "http://127.0.0.1:%d/" % port
    server = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    print("=" * 52)
    print("  ShopMini H5 预览已启动")
    print("  地址: %s" % url)
    print("  数据: %s" % STATE_FILE)
    print("  Ctrl+C 停止")
    print("=" * 52)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n已停止")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
