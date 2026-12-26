# 主角动画帧

五张 PNG 是 ComfyUI（susamix_ex_v4）的原图，提示词和种子在图片的元数据里。脚本把它们还原成像素、拼成帧，写到上一级目录并内嵌进 `index.html`。只需要 Node 22.2 以上，不用装依赖。

    node build-idle.js   # 待机、开心脸、头像、网站图标
    node build-acts.js   # 唱歌、跳舞、月摇、坐下、疑惑

先跑 `build-idle.js`，它会重置 `spr`；动作的顺序和节奏在 `build-acts.js` 的 `acts` 里改，每格 0.12 秒。
