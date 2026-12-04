# QIULAB

一个复古互联网风格的私人艺术桌面。使用 React、Vite 和 CSS，直接打开桌面即可探索。

## 本地运行

建议使用 Node.js 22.12 或更新的 LTS 版本。在此目录运行：

```sh
npm ci
npm run dev
```

打开终端显示的本地地址。用 `npm run build` 生成 `dist/`，用 `npm run preview` 预览生产构建。

## 替换内容

- [src/data/posters.js](src/data/posters.js) 管理海报与参考图片。把原图放进 [src/assets/archive/originals](src/assets/archive/originals)，把同名 ID 的等比 PNG 缩略图放进 [src/assets/archive/thumbnails](src/assets/archive/thumbnails)，再添加对应的数据项。保留原文件名，并按需记录可核实的署名。
- [src/data/content.js](src/data/content.js) 管理欢迎文字、手账示例、兴趣清单、灵感与草稿。
- [src/data/touchArt.js](src/data/touchArt.js) 管理画廊作品顺序、原作资料、原始比例和音效清单。十件作品分别实现在 [src/art](src/art)，共享坐标转换、局部遮罩和音效生命周期。[src/data/utilities.js](src/data/utilities.js) 管理桌面工具和低频异常。
- 将新图片放入 [src/assets](src/assets)，更新数据文件顶部的图片导入。作品和 Moodboard 的缩略图与预览共用同一条数据。
- [src/main.jsx](src/main.jsx) 中的 `windows` 与 `defaultWindows` 定义默认位置和打开状态。位置用桌面宽高比例表示，`at` 对应桌面，`small` 对应窄屏。
- [src/assets/SOURCES.md](src/assets/SOURCES.md) 记录公有领域画作和字体来源。

## 桌面操作

- 单击或轻触桌面文件，拖拽窗口的黑色标题栏。标题栏提供最小化、保持置顶、关闭三个操作。底部任务栏可恢复窗口。
- 人物、画作纸片、棋盘胶带、圆形衬纸和小鸭子可以拖动。人物视差随鼠标轻微移动，系统开启减少动态效果时会停用视差和滚动条动画。
- 在 Color Playground 选择画笔，点按或划过像素格涂色。键盘可用方向键移动，Enter 或空格绘制。Random Fill 使用当前调色板填满画板，Clear 清空画板，Desk Color 更换桌面颜色。
- 在 Art Archive 滚动浏览缩略图，点击查看完整原图。使用 Previous、Next 或左右方向键切换。100% 以原图尺寸显示，可滚动查看细节，Fit 恢复适应窗口。
- 从桌面的 Please Touch the Art 进入十件作品的互动展。索引可横向滚动，Prev 和 Next 可逐件浏览。Large view 在同一个窗口中扩大作品，Reset 只恢复当前作品。可聚焦的画作控件支持 Enter 或空格，拖拽互动也支持触屏。
- 任务栏的 Utilities 打开两个小程序。旁边的声音按钮全局静音，画廊的 Volume 滑杆调节全站音量。浏览器会记住设置。画廊使用本地拟音与现场录音，切换、重置、最小化或关闭作品时会淡出持续声音。
- Reset desktop 经确认后恢复初始桌面、画板、画廊及回收站状态，并停止进行中的交互和音效。
- Recycle Bin 支持选中、打开、恢复和删除条目。恢复的物件可拖回桌面的回收站图标，也可通过右键菜单的 Move to Recycle Bin 放回。聚焦桌面物件后可用方向键移动，Shift+F10 打开物件菜单。Empty Bin 清空当前列表，Reset 经确认后恢复初始内容、关联画廊物品与隐藏作品的解锁状态。
- DO NOT PRESS 的次数与彩蛋记录通过窗口里的 Reset counter 单独重置。私人画布使用自己的 Clear 清除留言。上述数据以及音量、静音设置会在桌面或回收站重置后保留。

彩蛋触发细节放在下面，方便将来替换。

<details>
<summary>查看彩蛋触发方式</summary>

点按小鸭子三次会打开 Secret Folder，也会在 Files 菜单中显示它。彩蛋内容可在数据文件中更新。

</details>

## 互动展实现记录

以下记载各件作品的触发结果，适合体验后阅读。

<details>
<summary>查看十件作品的实现与限制</summary>

| 作品 | 实现与限制 |
| --- | --- |
| 001 Creation of Death | 帧更新计算重力、回弹及滚动阻尼，每次接触地面触发不同力度的撞击。使用《创造亚当》的手部局部和塞尚画中骷髅。 |
| 002 The Sky Is Watching | 十一颗星接入真人眼部照片，以睫毛和眼睑遮罩保留摄影轮廓，瞳孔区跟随指针。各星音高不同，眼部来自同一张照片。 |
| 003 The Missing Pearl | 原画珍珠可取下、拖放与归还，落点与归还分别有撞击和提示音。视线通过局部画面分层移动，保留原来的眼睑和面部轮廓。 |
| 004 Memento Mori | 下颌、玻璃杯、羽毛笔各自分层，原位以羽化修复图补齐。油灯照亮局部，墨迹随后淡出。原画骷髅没有完整下颌，打哈欠动作由现有骨缘重组。 |
| 005 The Great Wave | 浪花局部摆动，版画纹理随着水流漫出画框形成短暂积水。橡皮鸭能漂、拖、挤压并发声。溢水采用二维纹理和轮廓动画。 |
| 006 The Birth of Venus | 头发和披风分层随风摆动。贝壳用原画纹理生成上瓣，配合人物下沉、珍珠出现与人物回场。人物离场时使用局部背景修复。 |
| 007 They Noticed You | 画家先跟随指针，群像的眼部按顺序切换，狗最后抬头。远处和侧脸人物保留小幅眼部变化，未重绘整张脸。 |
| 008 The Mirror Is Wrong | 凸面镜局部放大，手部拖动后镜中局部延迟改变。第二次打开可见橡皮鸭，小狗摇尾不改镜中画面。镜像采用局部分层，未做三维反射模拟。 |
| 009 Flowers for Ophelia | 水纹、芦苇和眼睑采用局部动画，三簇原画花朵可拖动，也能飞成带花色纹理的蝴蝶。流水和鸟声使用现场录音。 |
| 010 The Last Customer | 局部关灯遮罩保留天空和远街。三组露台人物依次换成纹理修复层，最后一位顾客的头部小幅转动。街上行人属于原作背景，仍保留在画中。 |

</details>

## GitHub Pages

将项目目录的内容提交到 GitHub 仓库的 `main` 分支，在仓库 **Settings → Pages → Build and deployment** 中将来源设为 **GitHub Actions**。项目自带 [Pages 工作流](.github/workflows/pages.yml)，支持提交触发和手动运行。

工作流读取 GitHub Pages 分配的路径，并将其传给 Vite 用于生产构建。本地构建继续使用相对资源路径。图片、音频和字体由站点一同提供。
