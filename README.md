# 三界绘卷 · Scrolls of the Three Realms

[**在线游玩**](https://felzek.github.io/sanjie-huijuan/) · [下载离线版](https://github.com/felzek/sanjie-huijuan/releases/latest)

**English / 简体中文**　[Play online](https://felzek.github.io/sanjie-huijuan/) · [Offline download](https://github.com/felzek/sanjie-huijuan/releases/latest)

Select **English** in the top menu to switch from Simplified Chinese. Select **中文** to switch back. During a run, pause and open **Settings → Language**. Your language, hero unlocks and upgrades are saved together in this browser.

选择主界面右上方的 **English** 或 **中文** 即可切换语言。战斗中可暂停后打开「设置 → 语言」。切换不会重置战斗或存档。

一局里，让孙悟空御飞剑、哪吒使金刚琢、吕洞宾放三昧真火。三部古典小说的仙家和法宝共用一张战场，出招靠角色，走位和搭配交给你。

![孙悟空选角画面](docs/roster.jpg)

## 从哪里开始

选一位仙家，点右下方的地图换卷，再点「入画降妖」。单卷约两分钟。选择三卷连战，可以带着法宝继续闯关，换卷时回复一半气血。

| 书卷 | 起始仙家 | 首领 | 结缘方法 |
| --- | --- | --- | --- |
| 西游记 · 火焰山 | 孙悟空 | 牛魔王 | 迎风借扇，通关后结识铁扇公主 |
| 封神演义 · 朝歌城 | 哪吒 | 九尾狐妖 | 举镜破幻，通关后结识杨戬 |
| 东游记 · 东海龙宫 | 吕洞宾 | 东海龙王 | 逆潮救人，通关后结识何仙姑 |

三卷都可以自由选角。每卷第 30 秒会触发一次奇遇，接受邀约将改变本卷的战斗规则。也可以调息回血、领取灵玉。第 90 秒首领现身，打赢才算过关。

![火焰山与牛魔王交战](docs/encounter.jpg)

## 走位与法宝

| 动作 | 键盘 | 手机 |
| --- | --- | --- |
| 移动 | WASD 或方向键 | 在战场上拖动 |
| 身法闪避 | 空格 | 点身法 |
| 蓄满释放神通 | E | 点神通 |
| 升级选择 | 1、2、3 | 点选卡片 |
| 暂停 | Esc 或 P | 点右上角暂停 |

捡青色灵光升级，吃蟠桃回血。法宝可以重复选取，最高五重。每局有两次改换机缘的机会。

- 金刚琢与纯阳飞剑合鸣，多两枚金环，飞剑数量翻倍。
- 三昧真火与混天绫合鸣，爆炸范围扩大，红绫还能引燃敌人。
- 打神鞭与宝莲花合鸣，多三次雷击弹射，莲花回复翻倍。

战后可用灵玉永久强化所有角色。解锁、修行、设置和最近十六场结果保存在当前浏览器。网页版与离线版分别存档。关闭页面会中断当前战斗，暂停后选择「结束此局」可提前结算。

## 本地开发

这是一个独立的静态单人游戏。源代码使用原生 JavaScript 模块、Canvas 2D 和 Web Audio，无需登录或后端。GitHub Pages 直接发布 main 分支的根目录。开发与测试使用 Node.js 22、npm 和 Chrome。

```sh
npm ci
npm start
```

在浏览器中打开 [本地游戏](http://127.0.0.1:4186/sanjie-huijuan/)。其他命令可在新终端执行。

```sh
npm run build
npm run check
npm test
npm run bundle
```

- `npm run build` 把 `tools/page.html`、`style.css` 和 `src/` 下的游戏代码与中英文内容合成根目录的 `index.html`。美术与字体仍从 `art/` 加载。修改后请重新构建并一并提交 `index.html`。本地启动服务器时会自动构建。
- `npm run check` 用固定随机种子验证战斗、奇遇和存档。
- `npm test` 用 Playwright 启动独立测试服务器并运行浏览器测试。设置 `PLAY_URL` 可对已发布版本测试，请保留网址末尾的斜线。
- `npm run bundle` 产生可直接打开的 `dist/index.html`，内含全部美术、脚本与字体。

`src/book.js` 管理中文角色、书卷与法宝组合，`src/english.js` 提供对应的英文内容。`src/language.js` 管理双语界面和战斗提示。`src/run.js` 和 `src/spells.js` 以固定步长模拟战斗。`src/puppet.js`、`src/paint.js` 与 `src/music.js` 负责角色动作、特效和合成配乐。

## 美术与字体

人物和场景以《西游记》《封神演义》《东游记》为灵感，情节和技能为游戏改编。立绘、场景和角色图集使用 AI 辅助生成。招式图标、动作、衣带、兵器和法术效果由代码绘制。标题使用 [Ma Shan Zheng](https://github.com/googlefonts/mashanzheng) 的字形子集，采用 [SIL Open Font License 1.1](art/MaShanZheng-OFL.txt)。
