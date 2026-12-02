# Nếp Giấy · 纸上漫步河内

[English](README.md) · [Tiếng Việt](README.vi.md) · **简体中文**

![秋日斜阳落在还剑湖畔的街屋上，水面上可以望见龟塔](docs/media/hoan-kiem.jpg)

从还剑湖畔出发，沿 Hàng Trống 街走一段，再拐进 Nhà Thờ 街，圣若瑟大教堂的双塔就会从屋顶后面露出来。回程可以看看路边的象棋摊，逛逛街角的花摊，也可以叫一辆人力三轮车去同春市场。

**19 处地标 · 游戏支持越南语和英语 · 支持键盘、鼠标和触屏**

**[立即在浏览器中游玩](https://dankezo.github.io/nep-giay/)** · [下载游戏](https://github.com/dankezo/nep-giay/releases/latest) · [地标史料出处](docs/FACT_AUDIT.md) · [构建与测试记录](https://github.com/dankezo/nep-giay/actions/workflows/check.yml)

## 收集第一枚印章

在地图上选中龟塔。盖章点设在岸边可以望见龟塔的地方。走近后，角色头顶会出现提示，按 **I** 阅读地标卡片并盖章。绕进小巷时，小地图仍会保留目的地。护照进度保存在当前浏览器中。

| 操作 | 按键或手势 |
| --- | --- |
| 步行 | WASD、方向键、触屏摇杆，或点按路面 |
| 地图与地标目录 | **M** 和 **L** |
| 阅读地标卡片 | **I**、**Enter** 或点按提示 |
| 打开手册和护照 | **B** |
| 切换视角、叫车、返回湖畔 | **V**、**C** 和 **H** |

<p><img src="docs/media/nha-tho.jpg" width="49%" alt="从广场望向圣若瑟大教堂的双塔"> <img src="docs/media/duong-tau.jpg" width="49%" alt="夜幕中，铁道街旁的小店亮起了暖灯"></p>

## 本地运行

需要 Node.js 24、npm 和支持 WebGL 2 的浏览器。构建发行版还需要 Python 3。在项目目录下运行以下命令，然后打开 Vite 输出的网址。

```sh
npm ci
npm run dev
```

使用 `?lang=vi` 或 `?lang=en` 设置游戏语言。加上 `?style=swap-test` 可以用蓝图风格探索同一张地图。部署时运行 `npm run build`，将 `dist/` 中的文件发布到静态 HTTPS 服务器。下载发行版 ZIP 后，解压并在 `index.html` 所在目录运行 `python -m http.server 8000`，再打开 `http://localhost:8000`。

## 纸城是怎样搭起来的？

![十二种河内街屋，从木窗布店到四层玻璃店面](docs/media/hanoi-townhouses.jpg)

街区共使用 27 款房屋模型。桃行街的商铺旁留有通往楼上住房的窄门，瓦顶之间设有采光天井。教堂街沿路穿插低矮街屋，转弯就能望见双塔。这些模型取材于河内的住宅形式。[越南国家旅游局的建筑观察](https://vietnam.travel/things-to-do/5-ha-noi-cafes-architecture-enthusiasts/) · [VTN 建筑事务所的陶砖立面](https://vtnarchitects.net/bat-trang-house-pe191.html)

![桃行街和教堂广场在街面材质更新前后的实机对比](docs/media/street-surfaces.jpg)

在桃行街低头看，阳光照出沥青里的细石颗粒。路缘排水石沿街延伸，错缝铺设的花岗岩石板一直通向广场。轻柔的钢琴声伴着脚步、车喇叭和护照盖章声。在手机上，您可以旋转至横屏以获得更宽的视野，也可以在开场页选择竖屏游玩。四张街面贴图由[材质生成脚本](tools/print-street-stock.py)使用 NumPy 和 Pillow 生成。

[对比光照调整前后的湖面、街屋屋顶和铁道街。](docs/media/lighting-study.jpg)

- **街道与寻路。** A* 在随项目保存的 OpenStreetMap 步行路网上寻路。每条边分别记录实地距离与模型长度。这样既能给教堂前的广场留出空间，也能用米数指路。[地图构建说明](docs/WORLD.md)
- **光照与材质。** Three.js 绘制折叠的街屋、纸叶和印有瓦纹的屋顶。沿湖岸铺开的色层和断续的亮纹表现水面反光。玩家还在通往地标的街上时，建筑便开始展开。[渲染接口](docs/STYLE_PACK_SPEC.md)
- **史料与进度。** 每处地标都有坐标、越英双语卡片、历史资料及出处。浏览器禁止持久存储时，护照仍可在当前游戏会话中使用。[地标数据](data/facts) · [添加地标](prompts/ADD_LANDMARK.md)

## 验证修改

```sh
npm run typecheck
npm run lint
npm test
npm run check:styles
npm run build
npm run test:e2e
```

浏览器测试默认使用本机 Chrome。要使用 Playwright 的 Chromium，请先运行 `npx playwright install chromium`，再设置环境变量 `PW_CHANNEL=chromium`。运行 `npm run check:facts` 可在线核对资料来源。

## 致谢与合作

街道与水域数据 © OpenStreetMap 贡献者（ODbL）。纸艺动画采用 Shikhar 按 MIT 许可发布的 papercraft 代码。教育合作或原创美术授权事宜可通过仓库的 Issues 联系维护者。[署名和第三方许可](LICENSES.md)
