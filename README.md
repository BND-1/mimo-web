# MiMo 吐槽银河系

小米产品 3D 互动吐槽 + 夸夸宇宙。用 Three.js 构建银河系可视化，点击产品星球让 MiMo AI 生成吐槽或夸赞内容，通过 MiMo TTS 朗读出来。

## 功能

- **3D 银河系** — 小米产品按重要性分层（太阳/核心行星/重要行星/生态卫星/小行星带），Three.js 渲染
- **AI 吐槽 / 夸夸** — 两种模式，5 种子风格（脱口秀/发布会/小故事/Battle/随机）
- **方言 TTS** — 9 种方言（东北话/四川话/粤语/台湾腔等），通过 MiMo TTS 的 tagPrefix 控制
- **音色选择** — 3 种内置音色（冰糖/茉莉/苏打）+ 雷军克隆音色
- **真实评论** — 真实用户评论数据集，支持方言口癖增强
- **弹幕系统** — 吐槽文案以弹幕形式飘过屏幕
- **产品排行榜** — Top 10 点击热度排行
- **历史回放** — 往期吐槽/夸夸记录，可重听
- **社交功能** — 喜欢、分享、投票

## 技术栈

- React + Vite + Tailwind CSS
- Three.js（3D 渲染）
- MiMo V2.5 API（Anthropic Messages 格式）
- MiMo V2.5 TTS（支持方言标签 + 情绪控制）

## 架构

```
src/
├── api/mimo.js          # MiMo API 客户端（文本生成 + TTS + 方言/音色配置）
├── components/
│   ├── MiMoUniverse.jsx  # 3D 银河系场景
│   ├── ProductPanel.jsx  # 产品面板（吐槽/夸夸 UI）
│   └── DanmakuLayer.jsx  # 弹幕层
├── data/
│   ├── products.js       # 产品数据（含 roastAngles + praiseAngles）
│   └── reviews.js        # 真实用户评论数据
└── utils/
    ├── productStats.js   # 产品点击统计
    ├── history.js        # 历史记录
    ├── roastLikes.js     # 喜欢功能
    └── roastVotes.js     # 投票功能
```

## TTS 方言控制

MiMo TTS 方言控制有 3 个通道（效果从强到弱）：

1. **tagPrefix（最强）** — 在 assistant 文本前加 `(东北话)` 等标签
2. **user 消息的 style 描述** — 有一定效果但弱
3. **文案里的方言词汇** — 读出来但不改变语音特征

## 开发

```bash
npm install
npm run dev    # 启动开发服务器
npm run build  # 生产构建
```

## 环境变量

```env
VITE_MIMO_API_KEY=your_api_key
```
