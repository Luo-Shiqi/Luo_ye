# 落叶间 · LUOYE'S LITTLE ROOM

一个纯静态、纯本地的娱乐向测试小站。没有后端、没有数据库、没有账号，所有答题和计算都在浏览器里完成。

## 两个房间

| 房间 | 路径 | 内容 |
|---|---|---|
| 光谱双星 | `/ideology/` | 已有的 48 题意识形态测试，双主标签、12 维雷达、分享海报 |
| 绯色星图 | `/intimate/` | 新的 18+ 成人向亲密偏好测试：我是女生 / 我是男生，24–48 题，200 个标签，偏好云图 + 双视角合并 |

根目录 `index.html` 是「落叶间」导览。

## 绯色星图当前实现

- **两套视角**：
  - 「我是女生」→ 看男生，题目写“他”。
  - 「我是男生」→ 看女生，题目写“她”。
  - 也可以反着点，看另一个视角；这不是身份认证。
- **题量可选**：快速 24 / 标准 36 / 深度 48；默认 48。
  - 48 题：24 道共享核心题（12 维 × 2）+ 6 道光谱题 + 18 道版本专属题。
  - 36 题：24 道核心 + 6 道光谱 + 6 道版本题。
  - 24 题：12 道核心（每维 1 道）+ 6 道光谱 + 6 道版本题。
- **女生 / 男生问卷分开写**：18 道版本题分别围绕“他”和“她”的具体场景，不再共用同一套泛化描述。
- **问卷不反复堆虚构术语**：ACG、清冷、病娇这类词只出现在结果和标签说明里；题目问的是具体场景。
- **200 个标签 / 版**：
  - 176 个共享标签
  - 24 个版本专属标签
  - 共 224 个唯一标签，单次加载 200 个
  - 手机结果页显示 **32 个**词；桌面 44 个；海报 50 个
  - 手机云图取消旋转/错位，避免词重叠
- **12 个维度**：节奏、浪漫、主导、边界、连接、冒险、审美、ACG、社交、仪式、信任、虚实。
- **一级光谱**：异性 / 同性 / 双性 / 泛性 / 无性 / 探索。
- **择偶倾向**：灵魂伴侣型 / 生活搭子型 / 安全港型 / 心动捕手型 / 长期主义型 / 自由探索型；结果顺序为 **光谱 → 择偶倾向 → 云图 → 其他模块**。
- **结果页**：光谱 → 择偶倾向 → 云图 → 为什么是这些词 → 关系场景 → 雷达 → 娱乐解读 → 云图海报 → 边界说明。
- **做完一边会引导另一边**：完成「我是女生」后提示再测「我是男生」；共享题沿用上次答案，**不重复显示**，只问另一边的专属题。
- **双视角合并**：两边都完成后，多出一张合并云图（24 个重合词），不是身份判断。
- **交互**：点击云图里的词可以看说明、类别、匹配依据。
- **海报**：Canvas 生成 1080×1440 PNG，可下载 / 系统分享 / 复制文案。
- **年龄确认**：每次进入问卷前必须确认 18+，并勾选年龄声明；恢复进度同样需要确认。

## 边界

- 仅限 18+ 成人向娱乐；非露骨；非诊断；非现实性癖鉴定。
- 所有标签默认描述成年人，不涉及现实未成年人。
- **正太 / 萝莉不进入亲密偏好匹配**。这是刻意保留的边界；如果要使用这两个词，请另做全年龄、非性化的 ACG 造型图鉴。
- ACG 虚构标签（病娇、腹黑、无口、地雷系等）只做虚构审美，不代表现实要求；现实里同意、边界和安全优先。

## 文件结构

```text
leaf-room/
├─ index.html                  # 落叶间导览
├─ assets/
│  ├─ portal.css
│  └─ favicon.svg
├─ ideology/                   # 光谱双星（已有测试）
│  ├─ index.html
│  ├─ quiz.html
│  ├─ result.html
│  ├─ assets/
│  └─ data/
├─ intimate/                   # 绯色星图（新测试）
│  ├─ index.html               # 单页应用：开始 / 问卷 / 结果
│  ├─ assets/
│  │  ├─ styles.css
│  │  ├─ app.css
│  │  ├─ core.js               # 计分 / 光谱 / 匹配
│  │  ├─ app.js                # 视图 / 交互 / 雷达 / 弹窗
│  │  ├─ poster.js             # Canvas 海报
│  │  └─ favicon.svg
│  └─ data/
│     ├─ config.js
│     ├─ dimensions.js
│     ├─ questions.js
│     └─ tags.js
├─ shots/                      # 测试截图（不部署）
├─ serve.mjs                   # 本地静态服务器（不部署）
└─ README.md
```

## 本地预览

### 开发仓库

在项目根目录运行：

```powershell
node leaf-room/serve.mjs
```

打开：

```text
http://127.0.0.1:8899/
```

### 解压上线包后

上线包根目录就是站点根目录。用任意静态服务器指向该目录即可，例如：

```powershell
npx serve .
```

也可以直接拖到 Netlify Drop。

不要直接双击 `index.html`：Canvas 海报、localStorage 和部分浏览器 API 在 `file://` 下可能被限制。必须用 HTTP 服务。

上线包不包含 `shots/`、`serve.mjs` 和测试脚本。

## 修改内容

### 改题目

编辑 `intimate/data/questions.js`：

```js
{ id: "C01", dim: "pace", version: "both", reverse: false, text: "..." }
```

- `dim`：12 维之一，或 `orientation`。
- `version`：`both` / `M` / `F`。
- `reverse: true`：反向计分。
- 完整题库保持 48 题；24 / 36 题由 `getQuestionSet()` 自动取平衡子集。数据结构校验会在控制台报错。

### 改标签

编辑 `intimate/data/tags.js`。每项格式：

```js
["清冷", "性格", "低表达、重分寸，不等于冷漠。", "cool slow"]
```

- 名称
- 分类（16 类之一）
- 一句话
- 特征码（由 `core.js` 映射成 12 维向量）

### 改云图展示数量

`intimate/data/config.js`：

```js
quizLengths: [24, 36, 48],
defaultLength: 48,
cloudWords: 44,
mobileCloudWords: 32,
posterWords: 50,
```

### 改光谱 / 颜色 / 尺寸

`intimate/data/config.js` 里的 `categoryGroups`、`categoryBaseVectors`、`traitVectors`、`cloudSizeTiers`。

## 部署

这是纯静态站点，不需要构建。

### Netlify

1. 把 `落叶间-上线包.zip` 拖到 Netlify Drop。
2. 确认 zip 根目录是 `index.html`，不是外层文件夹。
3. 发布后打开根域名，先测三个路径：`/`、`/ideology/`、`/intimate/`。

### Vercel

1. 新建项目，选择上传静态文件。
2. 根目录设为包含 `index.html` 的目录。
3. 不需要 build command，output directory 设为 `.`。

### GitHub Pages

1. 把 `leaf-room` 里的运行文件放到仓库根目录。
2. Settings → Pages → Deploy from a branch → root。
3. 等待发布后访问 `https://<user>.github.io/<repo>/`。

### 不要上传

- `shots/`
- `serve.mjs`
- 任何本地截图、测试脚本

## 验证

开发仓库中，本地启动服务后：

```powershell
node leaf-room/shots/test.mjs
```

会自动检查：

- 移动端开始页 / 年龄确认 / 问卷 / 结果 / 海报 / 词详情
- 24 题快速模式 / 双视角合并结果
- 桌面端结果 / 开始页 / 导览
- 浏览器控制台错误
- 海报尺寸 1080×1440

## 隐私

- 不发送问卷答案。
- 不使用第三方统计、字体 CDN 或外部 API。
- 答案存在浏览器 `localStorage`，年龄确认只存在 `sessionStorage`。
- 「清除」/「重测」会删除本机答题记录。
- 海报在浏览器里用 Canvas 生成，不上传。

## 制作

MADE BY LUOYE · NODE 02 · 18+ ENTRY
