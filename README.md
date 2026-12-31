# 阿瓦隆助手

**[打开网页版](https://qttsurfing.github.io/avalon-assistant/)**

给线下 5–10 人阿瓦隆聚会用的中文记事工具。默认 7 人、1 号队长。全桌依旧用实体牌发身份、投票和执行任务。一部手机就能记下整局，首次联网缓存完成后可离线使用。

![阿瓦隆助手的桌面圆桌和任务面板](preview.webp)

<p align="center">
  <a href="https://qttsurfing.github.io/avalon-assistant/"><img src="qr.png" width="164" height="164" alt="扫码打开阿瓦隆助手"></a><br>
  手机扫码打开
</p>

## 现场操作

1. 点顶部「7 人局」设置人数和队长，也可以用圆桌下方的「座位」填写昵称。头像只标记座位，和身份无关。
2. 依次点头像选人，再点一次移出。组队时可开 1、2、3 或 5 分钟的发言计时。
3. 线下投完票后点「记录组队投票」。赶时间可以只记通过或否决。要复盘票型，就选「逐人记票」，点出赞成的人，其余计为反对。
4. 提案通过后填失败票数。工具更新比分、队长和连续否决次数。可点盾牌回看某一轮，或打开「对局记录」回顾所有提案。录错了可逐步撤销。
5. 三次任务成功后，再根据线下刺杀结果记录最终胜方。

采用[基础规则中的人数和任务表](https://www.rulespal.com/resistance-avalon/rulebook)。7 人以上仅第四轮需要两张失败票。该轮即使只有一张失败票，也会把这条信息用于推理。未处理自定义人数、改变任务顺序等变体。

## 推理示例

5 人局有 2 名红方。若 1、2 号出征出现 1 张失败票，则至少有一人是红方，仍有两人都是红方的可能。若又确认自己是 1 号蓝方，可以在「个人推理与笔记」标为「确定蓝」，此时 2 号必须为红方。

- 主页只用公开任务记录。打开个人面板后，只有「确定蓝」「确定红」会增加约束。「偏信」「存疑」、笔记和提案票型都留给玩家自行判断。
- 程序枚举符合总人数和失败票下限的红方座位组合。蓝方只能投成功，红方也可以投成功。零失败票不会自动排除任何座位。
- 「组队参考」优先展示能在更多可行组合中全蓝的队伍，同分时依次比较队内红方人数的上限和下限。没有足够线索时许多队伍会并列。组合数只描述可行性，不能当作玩家实际的身份概率。
- 出现矛盾时，请核对已知标记和任务记录。个人标记冲突不妨碍正常记票。

## 隐私和离线使用

网页无后端、无统计脚本，资源随站点发布，昵称、当前对局、标记与笔记存于浏览器 localStorage。访问站点时托管方仍会收到正常的静态资源请求。私人面板切到后台会关闭，但没有加密或口令保护。交给他人使用之前请先关掉面板。

只保留当前局。开新局会清除旧记录及笔记，可以沿用昵称。不同设备、不同浏览器之间不自动同步。手机可用 Safari 的「添加到主屏幕」或 Chrome 的安装入口。

## 本地运行和测试

使用原生 HTML、CSS 和 ES 模块，无需构建。需要 Node.js 18+ 和 Python 3。仓库的静态站点位于 `docs/`。

```sh
npm test
npm start
```

打开 [本地网页](http://127.0.0.1:8766/)。可在另一个终端用 Playwright 测试手机触屏、计时、记票、撤销、个人推理和断网重载。

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node tests/browser.cjs
```

已有 Chrome 时可以使用 `CHROME_CHANNEL=chrome node tests/browser.cjs`。设置环境变量 `AVALON_URL` 可改测已部署的版本。浏览器测试使用独立临时配置，不会写入日常浏览器的对局。

## 发布

`main` 保存源码，`gh-pages` 分支的根目录对应 `main` 中的 `docs/`。修改站点资源时，请同步更新 `docs/sw.js` 中的缓存版本。提交完成后执行以下命令。

```sh
git push origin main
git subtree push --prefix docs origin gh-pages
```

使用 [GitHub Pages 分支发布](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。浏览器更新离线资源后，关掉旧页面再打开即可使用新版。

## 设计说明

项目借鉴了 [holdem-sim](https://qttsurfing.github.io/holdem-sim/) 的移动端线下辅助思路，圆桌、盾牌、图标和代码独立制作。城堡与十个匿名骑士头像为本项目生成，见[图像来源与提示词](ARTWORK.md)。本项目为非官方记事工具。
