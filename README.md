# 存档修改器 · Save Editor

[![Ko-fi](https://img.shields.io/badge/Ko--fi-Support%20me-ff5e5b?logo=ko-fi&logoColor=white)](https://ko-fi.com/hakku99)

**[在线使用 · Open the web version](https://save-editor-orcin.vercel.app)**

[中文](#中文) | [English](#english)

![主界面 / Home screen](screenshot.png)

## 中文

一个离线的单机游戏存档修改器。整个工具就是一个 `index.html`，在线打开或下载后打开都能用，不需要安装。存档只在你的电脑上处理，不会上传。

### 支持的存档

- RPG Maker XP / VX / VX Ace / MV / MZ
- Ren'Py（`.save`）
- JSON 和文本存档

### 使用方法

1. 用 Chrome 或 Edge 打开[在线版](https://save-editor-orcin.vercel.app)，或下载 [`index.html`](index.html) 离线使用。界面语言跟随浏览器，也可以在主界面切换。
2. **先备份原存档。**
3. 把存档拖进页面，格式会自动识别。
4. 想看到物品、变量等的游戏内名称，把游戏文件夹（或 `Game.rgss3a`）也拖进来。Chrome 和 Edge 会记住这个文件夹，下次在主界面点它的卡带，就能直接打开最新存档。
5. 改好后点「导出存档」，用导出的文件替换原存档。文件名要和原来一样。

### 功能

- 修改金钱、等级、HP / MP、能力加成、技能、物品、武器、防具、变量和开关
- 「全部数据」页可以搜索和修改存档里的其他数值
- 改过的地方会标出原值，可以逐项撤销
- 一个游戏有几份存档时，可以在存档页直接切换
- 从游戏文件夹打开的存档，在游戏又存档后可以刷新，并保留你的修改
- 中文 / 英文，白色 / 深色模式，音效开关，键盘操作
- 三首原创 8-bit 背景音乐，默认关闭，离开页面时自动暂停
- 主界面有一位小助手，点她会给提示，还会唱歌、跳舞、打盹（窗口较窄时不显示）

### 注意

- 变量和开关关系到剧情，改错可能会卡住。
- Ren'Py 读取改过的存档时，可能会问你是否信任它，选「是」即可。
- 请只用于单机游戏。

### 支持我

如果这个工具帮到了你，可以[在 Ko-fi 请我喝杯咖啡](https://ko-fi.com/hakku99) ☕

## English

An offline save editor for single-player games. The whole tool is one `index.html`. Use it online or download it, with nothing to install. Saves are processed on your computer and never uploaded.

### Supported saves

- RPG Maker XP / VX / VX Ace / MV / MZ
- Ren'Py (`.save`)
- JSON and text saves

### How to use

1. Open the [web version](https://save-editor-orcin.vercel.app) in Chrome or Edge, or download [`index.html`](index.html) to use it offline. It follows your browser's language; a button on the home screen switches between Chinese and English.
2. **Back up your original save.**
3. Drop the save onto the page. Its format is detected for you.
4. To see the in-game names of items and variables, drop the game folder (or `Game.rgss3a`) too. Chrome and Edge remember the folder, so next time its cartridge on the home screen opens the newest save directly.
5. Press **Export save**, then replace the original with the exported file. Keep the same file name.

### Features

- Edit gold, levels, HP / MP, stat bonuses, skills, items, weapons, armor, variables and switches
- Search and edit other values in the save on the **All data** page
- Every edit shows the old value and can be undone on its own
- When a game has several saves, switch between them on the save page
- If you opened the save from the game folder, you can reload it after the game saves again and keep your edits
- Chinese / English, light / dark mode, sound on / off, keyboard controls
- Three original 8-bit background tunes, off by default and paused while you are away from the page
- A helper on the home screen gives tips when clicked, and sings, dances and naps (hidden in narrow windows)

### Good to know

- Variables and switches drive the story. A wrong value can block it.
- Ren'Py may ask whether you trust an edited save. Choose Yes.
- Please use it for single-player games only.

### Support me

If this tool helped you, you can [buy me a coffee on Ko-fi](https://ko-fi.com/hakku99) ☕

## 开发 · Development

```sh
node test.js
python -I test_renpy.py
```

像素素材由本机 ComfyUI 生成。Pixel art was generated locally with ComfyUI.

小助手的动画帧由 [`pixel-art/hero/src`](pixel-art/hero/src/README.md) 里的脚本生成。The helper's animation frames are built by the scripts there.

## 许可证 · License

[MIT](LICENSE)
