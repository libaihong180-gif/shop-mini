// ShopMini 种子数据（由 preview/web/seed.json 生成，保持 H5 与小程序数据一致）
module.exports = {
  "categories": [
    {
      "id": "all",
      "name": "精选",
      "emoji": "✨"
    },
    {
      "id": "beauty",
      "name": "美妆护肤",
      "emoji": "💄"
    },
    {
      "id": "digital",
      "name": "数码电器",
      "emoji": "🎧"
    },
    {
      "id": "fashion",
      "name": "服饰鞋包",
      "emoji": "👟"
    },
    {
      "id": "home",
      "name": "家居生活",
      "emoji": "🕯️"
    }
  ],
  "banners": [
    {
      "id": "b1",
      "title": "秋日焕新季",
      "sub": "全场满 199 减 30",
      "badge": "限时 7 天",
      "emoji": "🍂",
      "gradient": "linear-gradient(120deg,#ff8a5c 0%,#ff5e62 100%)"
    },
    {
      "id": "b2",
      "title": "数码好物节",
      "sub": "爆款直降 至高省 300",
      "badge": "热卖中",
      "emoji": "🎧",
      "gradient": "linear-gradient(120deg,#5b7cfa 0%,#8f5bfa 100%)"
    },
    {
      "id": "b3",
      "title": "新客礼包",
      "sub": "首单立减 10 元",
      "badge": "仅限新人",
      "emoji": "🎁",
      "gradient": "linear-gradient(120deg,#ffb347 0%,#ff7b54 100%)"
    }
  ],
  "products": [
    {
      "id": "p1",
      "name": "云感氨基酸洁面乳",
      "subtitle": "温和净澈 · 弱酸亲肤配方",
      "price": 89,
      "originalPrice": 129,
      "sales": 2381,
      "stock": 326,
      "category": "beauty",
      "emoji": "🧴",
      "tag": "爆款 TOP1",
      "rating": 4.9,
      "gradient": "linear-gradient(135deg,#ffe3d6 0%,#ff9e7d 100%)",
      "desc": "氨基酸表活体系，泡沫绵密细腻，洗后不紧绷。添加积雪草与玻尿酸，温和清洁同时锁住水分，敏感肌也能安心使用。",
      "skus": [
        {
          "id": "p1-s1",
          "name": "100ml 日常装",
          "price": 89
        },
        {
          "id": "p1-s2",
          "name": "150ml 囤货装",
          "price": 119
        }
      ]
    },
    {
      "id": "p2",
      "name": "曜石 Pro 无线降噪耳机",
      "subtitle": "40dB 深度降噪 · 36h 续航",
      "price": 399,
      "originalPrice": 599,
      "sales": 1652,
      "stock": 88,
      "category": "digital",
      "emoji": "🎧",
      "tag": "直降 200",
      "rating": 4.9,
      "gradient": "linear-gradient(135deg,#c9d6ff 0%,#7c8cff 100%)",
      "desc": "主动降噪深度达 40dB，通勤与办公都安静。40mm 定制单元带来澎湃低音，支持通透模式与多设备连接。",
      "skus": [
        {
          "id": "p2-s1",
          "name": "曜石黑 / 标准版",
          "price": 399
        },
        {
          "id": "p2-s2",
          "name": "云雾白 / 礼盒版",
          "price": 429
        }
      ]
    },
    {
      "id": "p3",
      "name": "轻风缓震跑鞋",
      "subtitle": "回弹中底 · 轻盈透气",
      "price": 259,
      "originalPrice": 399,
      "sales": 3120,
      "stock": 156,
      "category": "fashion",
      "emoji": "👟",
      "tag": "月销 3000+",
      "rating": 4.8,
      "gradient": "linear-gradient(135deg,#ffd6a5 0%,#ff8c42 100%)",
      "desc": "超轻发泡中底提供柔软回弹，飞织鞋面透气贴合。适合日常通勤与 5 公里内慢跑，久穿不累脚。",
      "skus": [
        {
          "id": "p3-s1",
          "name": "奶油白 / 38",
          "price": 259
        },
        {
          "id": "p3-s2",
          "name": "炭黑 / 42",
          "price": 259
        }
      ]
    },
    {
      "id": "p4",
      "name": "玻尿酸水光精华",
      "subtitle": "三重分子 · 长效补水",
      "price": 169,
      "originalPrice": 259,
      "sales": 987,
      "stock": 210,
      "category": "beauty",
      "emoji": "✨",
      "tag": "口碑好物",
      "rating": 4.8,
      "gradient": "linear-gradient(135deg,#ffe6f0 0%,#ff9ecd 100%)",
      "desc": "三重分子量玻尿酸层层渗透，搭配烟酰胺提亮肤色。质地清爽不黏腻，一抹呈现水光肌。",
      "skus": [
        {
          "id": "p4-s1",
          "name": "30ml 经典款",
          "price": 169
        },
        {
          "id": "p4-s2",
          "name": "50ml 加量款",
          "price": 219
        }
      ]
    },
    {
      "id": "p5",
      "name": "极简通勤双肩包",
      "subtitle": "15.6 寸电脑仓 · 防泼水",
      "price": 199,
      "originalPrice": 299,
      "sales": 764,
      "stock": 132,
      "category": "fashion",
      "emoji": "🎒",
      "tag": "新品",
      "rating": 4.7,
      "gradient": "linear-gradient(135deg,#c8e6c9 0%,#66bb6a 100%)",
      "desc": "多隔层收纳，独立电脑仓与隐藏防盗袋。高密度防泼水面料，通勤与短途出行都能轻松装下。",
      "skus": [
        {
          "id": "p5-s1",
          "name": "深空灰 / 标准版",
          "price": 199
        },
        {
          "id": "p5-s2",
          "name": "雾霾蓝 / 大号",
          "price": 229
        }
      ]
    },
    {
      "id": "p6",
      "name": "星轨智能运动手表",
      "subtitle": "血氧心率 · 100+ 运动模式",
      "price": 599,
      "originalPrice": 899,
      "sales": 532,
      "stock": 45,
      "category": "digital",
      "emoji": "⌚",
      "tag": "限时特惠",
      "rating": 4.9,
      "gradient": "linear-gradient(135deg,#b3c8e6 0%,#3f5d9a 100%)",
      "desc": "全天候心率与血氧监测，100+ 运动模式精准记录。1.85 寸 AMOLED 屏，14 天超长续航。",
      "skus": [
        {
          "id": "p6-s1",
          "name": "星空灰 / 42mm",
          "price": 599
        },
        {
          "id": "p6-s2",
          "name": "流光银 / 46mm",
          "price": 649
        }
      ]
    },
    {
      "id": "p7",
      "name": "丝绒雾面唇釉套装",
      "subtitle": "四色组合 · 温柔显白",
      "price": 129,
      "originalPrice": 199,
      "sales": 1436,
      "stock": 274,
      "category": "beauty",
      "emoji": "💄",
      "tag": "送礼优选",
      "rating": 4.8,
      "gradient": "linear-gradient(135deg,#ffd1dc 0%,#ff6b81 100%)",
      "desc": "四支人气色号组合，丝绒雾面质感，显白不挑皮。添加摩洛哥坚果油，滋润不拔干。",
      "skus": [
        {
          "id": "p7-s1",
          "name": "暖调四色套装",
          "price": 129
        },
        {
          "id": "p7-s2",
          "name": "冷调四色套装",
          "price": 129
        }
      ]
    },
    {
      "id": "p8",
      "name": "手冲咖啡礼盒",
      "subtitle": "云南日晒 · 精品挂耳",
      "price": 159,
      "originalPrice": 239,
      "sales": 689,
      "stock": 98,
      "category": "home",
      "emoji": "☕",
      "tag": "产地直供",
      "rating": 4.7,
      "gradient": "linear-gradient(135deg,#e8d5c4 0%,#a47148 100%)",
      "desc": "云南高海拔日晒豆，搭配手冲壶与滤纸礼盒装。坚果与巧克力风味，在家也能喝出精品咖啡馆的味道。",
      "skus": [
        {
          "id": "p8-s1",
          "name": "中度烘焙 / 10 包装",
          "price": 159
        },
        {
          "id": "p8-s2",
          "name": "深度烘焙 / 20 包装",
          "price": 239
        }
      ]
    },
    {
      "id": "p9",
      "name": "云朵羊绒混纺围巾",
      "subtitle": "柔软亲肤 · 百搭保暖",
      "price": 229,
      "originalPrice": 329,
      "sales": 418,
      "stock": 76,
      "category": "fashion",
      "emoji": "🧣",
      "tag": "秋冬新款",
      "rating": 4.8,
      "gradient": "linear-gradient(135deg,#f0e0d0 0%,#bcaaa4 100%)",
      "desc": "30% 羊绒混纺，轻盈蓬松不扎肤。宽版设计可作披肩，秋冬穿搭的点睛之笔。",
      "skus": [
        {
          "id": "p9-s1",
          "name": "燕麦色 / 均码",
          "price": 229
        },
        {
          "id": "p9-s2",
          "name": "焦糖色 / 均码",
          "price": 229
        }
      ]
    },
    {
      "id": "p10",
      "name": "氛围感无线小夜灯",
      "subtitle": "触控调光 · 磁吸底座",
      "price": 79,
      "originalPrice": 129,
      "sales": 2103,
      "stock": 340,
      "category": "home",
      "emoji": "💡",
      "tag": "治愈好物",
      "rating": 4.9,
      "gradient": "linear-gradient(135deg,#fff1b8 0%,#ffca28 100%)",
      "desc": "三档色温触控调节，磁吸底座可随手放置。柔和光线不刺眼，是睡前阅读与起夜的温柔陪伴。",
      "skus": [
        {
          "id": "p10-s1",
          "name": "奶油白 / standard",
          "price": 79
        },
        {
          "id": "p10-s2",
          "name": "蜜桃粉 / 礼盒装",
          "price": 99
        }
      ]
    }
  ],
  "addresses": [
    {
      "id": "a1",
      "name": "林小满",
      "phone": "138****6688",
      "detail": "浙江省杭州市余杭区文一西路 88 号 未来科技城 3 幢 1201",
      "tag": "家",
      "isDefault": true
    },
    {
      "id": "a2",
      "name": "林小满",
      "phone": "138****6688",
      "detail": "广东省深圳市南山区科技园南区 12 栋 5 楼",
      "tag": "公司",
      "isDefault": false
    }
  ],
  "coupons": [
    {
      "id": "c1",
      "title": "满 199 减 30",
      "threshold": 199,
      "amount": 30,
      "desc": "全场商品通用",
      "expire": "2026-12-31"
    },
    {
      "id": "c2",
      "title": "满 99 减 10",
      "threshold": 99,
      "amount": 10,
      "desc": "新客专享礼",
      "expire": "2026-12-31"
    },
    {
      "id": "c3",
      "title": "满 399 减 60",
      "threshold": 399,
      "amount": 60,
      "desc": "数码品类专享",
      "expire": "2026-12-31"
    }
  ],
  "orders": [
    {
      "id": "o1",
      "no": "SM202611280001",
      "status": "unreceived",
      "createdAt": "2026-11-28 14:22",
      "items": [
        {
          "productId": "p2",
          "name": "曜石 Pro 无线降噪耳机",
          "skuName": "曜石黑 / 标准版",
          "emoji": "🎧",
          "gradient": "linear-gradient(135deg,#c9d6ff 0%,#7c8cff 100%)",
          "price": 399,
          "qty": 1
        }
      ],
      "goodsTotal": 399,
      "couponAmount": 0,
      "total": 399,
      "address": {
        "name": "林小满",
        "phone": "138****6688",
        "detail": "浙江省杭州市余杭区文一西路 88 号 未来科技城 3 幢 1201"
      }
    },
    {
      "id": "o2",
      "no": "SM202611200002",
      "status": "done",
      "createdAt": "2026-11-20 09:15",
      "items": [
        {
          "productId": "p1",
          "name": "云感氨基酸洁面乳",
          "skuName": "100ml 日常装",
          "emoji": "🧴",
          "gradient": "linear-gradient(135deg,#ffe3d6 0%,#ff9e7d 100%)",
          "price": 89,
          "qty": 2
        }
      ],
      "goodsTotal": 178,
      "couponAmount": 10,
      "total": 168,
      "address": {
        "name": "林小满",
        "phone": "138****6688",
        "detail": "浙江省杭州市余杭区文一西路 88 号 未来科技城 3 幢 1201"
      }
    },
    {
      "id": "o3",
      "no": "SM202611290003",
      "status": "unpaid",
      "createdAt": "2026-11-29 20:08",
      "items": [
        {
          "productId": "p3",
          "name": "轻风缓震跑鞋",
          "skuName": "奶油白 / 38",
          "emoji": "👟",
          "gradient": "linear-gradient(135deg,#ffd6a5 0%,#ff8c42 100%)",
          "price": 259,
          "qty": 1
        }
      ],
      "goodsTotal": 259,
      "couponAmount": 0,
      "total": 259,
      "address": {
        "name": "林小满",
        "phone": "138****6688",
        "detail": "浙江省杭州市余杭区文一西路 88 号 未来科技城 3 幢 1201"
      }
    },
    {
      "id": "o4",
      "no": "SM202611300004",
      "status": "unshipped",
      "createdAt": "2026-11-30 11:36",
      "items": [
        {
          "productId": "p7",
          "name": "丝绒雾面唇釉套装",
          "skuName": "暖调四色套装",
          "emoji": "💄",
          "gradient": "linear-gradient(135deg,#ffd1dc 0%,#ff6b81 100%)",
          "price": 129,
          "qty": 1
        },
        {
          "productId": "p10",
          "name": "氛围感无线小夜灯",
          "skuName": "奶油白 / standard",
          "emoji": "💡",
          "gradient": "linear-gradient(135deg,#fff1b8 0%,#ffca28 100%)",
          "price": 79,
          "qty": 1
        }
      ],
      "goodsTotal": 208,
      "couponAmount": 10,
      "total": 198,
      "address": {
        "name": "林小满",
        "phone": "138****6688",
        "detail": "广东省深圳市南山区科技园南区 12 栋 5 楼"
      }
    }
  ],
  "stats": {
    "todaySales": 12860,
    "todayOrders": 42,
    "visitors": 3860,
    "conversion": 4.2,
    "week": [
      {
        "label": "周一",
        "sales": 8200
      },
      {
        "label": "周二",
        "sales": 10600
      },
      {
        "label": "周三",
        "sales": 9400
      },
      {
        "label": "周四",
        "sales": 13800
      },
      {
        "label": "周五",
        "sales": 12100
      },
      {
        "label": "周六",
        "sales": 16800
      },
      {
        "label": "周日",
        "sales": 15200
      }
    ]
  }
};
