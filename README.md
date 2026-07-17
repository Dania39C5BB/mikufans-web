# mikufans-web

基于 Vue 3 的视频投稿平台 — **用户端**

## 技术栈

| 类别 | 技术 | 版本 |
|------|------|------|
| 框架 | Vue 3（Composition API + `<script setup>`） | ^3.5 |
| 语言 | TypeScript | ~5.8 |
| 构建工具 | Vite | ^7.0 |
| UI 框架 | Element Plus（中文语言包） | ^2.7 |
| 状态管理 | Pinia（Setup Store 风格） | ^3.0 |
| 路由 | Vue Router（History 模式，懒加载） | ^4.5 |
| HTTP | Axios（自封装 RequestHttp） | ^1.7 |
| 视频播放 | ArtPlayer + hls.js | ^5.1 / ^1.5 |
| 图表 | ECharts | ^5.4 |
| 样式预处理 | Less / SCSS | ^4.4 / ^1.99 |
| 图片裁剪 | vue-cropper | ^1.1 |
| 拖拽排序 | vue-draggable-plus | ^0.5 |
| 事件总线 | mitt | ^3.0 |
| 工具库 | @vueuse/core | ^13.6 |
| 浏览器指纹 | @fingerprintjs/fingerprintjs | ^4.4 |
| MD5 / 时间 | js-md5 / moment | ^0.8 / ^2.30 |

## 快速开始

### 前置条件

- Node.js >= 18
- 后端 API 运行在 `localhost:7071`

### 安装与运行

```bash
npm install
npm run dev          # 启动开发服务器 → http://localhost:3009
```

### 其他命令

```bash
npm run build        # 生产构建（类型检查 + 打包）
npm run build-only   # 仅构建，跳过类型检查
npm run type-check   # TypeScript 类型检查
npm run lint         # ESLint 检查并自动修复
npm run format       # Prettier 格式化
npm run preview      # 预览生产构建
```

## 项目规模

| 指标 | 数值 |
|------|------|
| 源文件总数 | 107 |
| Vue 组件 | 69 个 |
| TypeScript 模块 | 31 个 |
| 样式文件 | 7 个 |
| 代码总行数 | ~19,400 行 |

## 功能模块

### 视频浏览

- **首页** — Banner 轮播 + 视频流推荐
- **分类浏览** — 按分类/子分类筛选视频（`/v/:pCategoryCode/:categoryCode`）
- **热门排行** — 热门视频榜单
- **搜索** — 关键词搜索视频

### 视频详情

- **ArtPlayer 播放器** — HLS 流播放，支持清晰度切换
- **弹幕** — 实时弹幕发送与展示
- **评论系统** — 发表评论/回复、点赞、讨厌
- **视频互动** — 点赞、投币、收藏
- **分P 切换** — 多集视频切换
- **推荐视频** — 相关视频推荐

### 用户中心

- **个人信息** — 查看/编辑个人资料
- **视频投稿** — 上传视频（含分P 管理、封面上传/裁剪、标签输入、上传进度回调）
- **编辑投稿** — 编辑已发布视频信息
- **我的视频** — 视频列表管理
- **评论管理** — 查看/删除我的评论
- **弹幕管理** — 查看/删除我的弹幕

### 用户主页

- **他人主页** — 用户信息、视频列表、合集、收藏
- **合集系统** — 创建/编辑合集、合集详情
- **社交关系** — 关注列表、粉丝列表

### 消息中心

- **消息分类** — 系统通知、互动消息
- **未读计数** — 头部未读消息数

### 观看历史

- **浏览记录** — 视频观看历史

## 目录结构

```
mikufans-web/
├── index.html
├── vite.config.ts              # Vite 配置（端口 3009，代理 localhost:7071）
├── tsconfig.json               # TypeScript 配置（@ 别名 → src/）
├── package.json
└── src/
    ├── App.vue                 # 根组件（初始化：自动登录、分类、设备指纹、系统设置）
    ├── main.ts                 # 入口（注册 Pinia/Router/ElementPlus/全局组件/图标）
    │
    ├── assets/
    │   ├── css/
    │   │   ├── base.css        # CSS 变量（--them_bg: #fb7299, --blue, --text...）、滚动条
    │   │   ├── global.css      # 全局布局样式（~1,100 行）
    │   │   ├── main.css        # 样式入口（@import base + global + videoCard）
    │   │   └── videoCard.css   # 视频卡片网格样式
    │   ├── scss/
    │   │   ├── base.scss       # 与 base.css 重复的变量/滚动条定义
    │   │   └── uhome.scss      # 用户主页分区布局样式
    │   └── icon/
    │       └── iconfont.css    # 自定义图标字体
    │
    ├── components/             # 组件
    │   ├── LayoutHeader.vue    # 主站头部导航（~640 行）
    │   ├── Player.vue          # ArtPlayer 视频播放器封装（~400 行）
    │   ├── VideoItem.vue       # 视频卡片
    │   ├── Cover.vue           # 封面图片
    │   ├── Avatar.vue          # 头像
    │   ├── Dialog.vue          # 通用弹窗（注册名 commonDialog）
    │   ├── DataList.vue        # 数据列表
    │   ├── DataGridList.vue    # 数据网格列表
    │   ├── DataLoadMoreList.vue# 滚动加载更多列表（~360 行）
    │   ├── TableList.vue       # 表格列表
    │   ├── Collapse.vue        # 折叠面板
    │   ├── ImageCoverCut.vue   # 图片裁剪
    │   ├── ImageCoverSelect.vue# 封面选择
    │   ├── MyTab.vue           # 自定义 Tab 切换
    │   ├── Loading.vue         # 加载动画
    │   ├── NoData.vue          # 空数据占位
    │   └── Tag.vue             # 标签
    │
    ├── router/
    │   └── index.ts            # 路由（3 布局 × 25 路由，全部懒加载）
    │
    ├── stores/                 # Pinia 状态管理
    │   ├── home.ts             # 用户认证、设备指纹、消息未读数、布局参数
    │   ├── category.ts         # 分类列表/映射/当前父级分类
    │   ├── sysSetting.ts       # 系统设置（硬币数、视频大小限制等）
    │   ├── history.ts          # 搜索历史（vue-cookies 持久化）
    │   └── navAcrionStore.ts   # 头部/分类栏的固定与显示控制
    │
    ├── services/               # API 层
    │   ├── index.ts            # HttpRequestAPI 单例（baseURL: /api, timeout: 100s）
    │   ├── request.ts          # RequestHttp 类（拦截器、token、错误处理）
    │   ├── types/
    │   │   ├── common.ts       # PaginationResponse<T>、UserAction
    │   │   └── requestType.ts  # CustomAxiosRequestConfig、ProgressCallback
    │   └── api/
    │       ├── home/           # 首页数据、登录/注册、自动登录、系统设置
    │       ├── video/          # 视频详情、点赞/投币/收藏
    │       ├── category/       # 分类列表与映射
    │       ├── ucenter/        # 个人信息、视频投稿CRUD、评论/弹幕管理
    │       ├── uHome/          # 用户主页、合集、关注/粉丝
    │       ├── message/        # 消息列表、未读数
    │       ├── search/         # 搜索
    │       ├── hot/            # 热门排行
    │       └── history/        # 观看历史
    │
    ├── utils/                  # 工具函数
    │   ├── cache.ts            # LocalStorage/SessionStorage 封装（JSON 序列化）
    │   ├── message.ts          # ElMessage 单例封装（防叠加）
    │   ├── confirm.ts          # 确认对话框（普通/危险/删除）
    │   ├── rules.ts            # 表单校验规则（邮箱/密码/验证码/昵称）
    │   ├── utilsFun.ts         # 通用工具（时间/文件大小/HTML换行等）
    │   ├── dealwith-formdata.ts# 对象 → FormData
    │   ├── Constants.ts        # ACTION_TYPE 常量（评论点赞/讨厌、视频点赞/收藏/投币）
    │   ├── Emoji.ts            # 表情符号数据（笑脸/人物/动物 3 类，~260 行）
    │   ├── fileUtils.ts        # 文件工具函数
    │   └── useCookies.ts       # vue-cookies 封装（⚠️ 空壳，标记待删除）
    │
    ├── eventbus/
    │   └── eventBus.ts         # mitt 事件总线（跨组件通信）
    │
    └── views/                  # 页面视图
        ├── index/              # 首页
        ├── layout/             # 主站布局（Layout.vue + Category.vue 分类导航）
        ├── videoList/          # 分类视频列表
        ├── videoDetail/        # 视频详情（播放器/评论/弹幕/推荐/分P/投币）
        ├── hot/                # 热门
        ├── search/             # 搜索
        ├── history/            # 观看历史
        ├── message/            # 消息中心（分类/列表）
        ├── account/            # 登录弹窗
        ├── ucenter/            # 用户中心（首页/投稿/视频/评论/弹幕管理）
        │   └── postVideo/      # 上传相关（CropperComp 裁剪/PlayerProgress/VideoUploader/Post）
        └── userHome/           # 他人主页（首页/视频/合集/收藏/关注/粉丝/信息编辑）
```

## 路由架构

```
/                               Layout.vue（主站布局 — LayoutHeader 头部导航）
├─ /                              index.vue（首页）
├─ /v/:pCategoryCode              CategoryVideo.vue（分类视频）
├─ /v/:pCategoryCode/:categoryCode CategoryVideo.vue（子分类，复用）
├─ /video/:videoId                VideoDetail.vue（视频详情）
├─ /history                       History.vue（观看历史）
├─ /message /message/:type        MessageHome.vue（消息中心）
├─ /hot                           Hot.vue（热门）
└─ /search                        Search.vue（搜索）

/ucenter                         UcLayout.vue（用户中心独立布局）
├─ /ucenter/home                  Home.vue（个人信息）
├─ /ucenter/postVideo             Post.vue（上传视频）
├─ /ucenter/editVideo             Post.vue（编辑视频，复用）
├─ /ucenter/video                 VideoList.vue（我的视频）
├─ /ucenter/comment               CommentList.vue（评论管理）
└─ /ucenter/danmu                 DanmuList.vue（弹幕管理）

/user/:userId                     userHomeLayout.vue（他人主页独立布局）
├─ /user/:userId                  Home.vue（用户首页）
├─ /user/:userId/video            VideoList.vue（视频列表）
├─ /user/:userId/series           VideoSeries.vue（合集）
├─ /user/:userId/series/:id       VideoSeriesDetail.vue（合集详情）
├─ /user/:userId/collection       Collection.vue（收藏）
├─ /user/:userId/focus            FocusFansList.vue（关注列表）
└─ /user/:userId/fans             FocusFansList.vue（粉丝列表，复用）
```

## 核心数据流

### 应用初始化

```
App.vue onBeforeMount
├─ FingerprintJS                  → 生成 deviceId → Cookie + store
├─ autoLoginHttpRequest()         → token 续期 → saveUserInfo()
├─ loadAllCategoryHttpRequest()   → 构建 categoryMap → store
└─ sysSettingHttpRequest()        → 系统配置 → store
```

### 请求链路

```
组件 → Store/API → HttpRequestAPI
                     │
                     ▼
              请求拦截器 ← Cookie(token)
                     │
                     ▼
          /api → Vite Proxy → localhost:7071
                     │
                     ▼
              响应拦截器
              ├─ code 200 → resolve(data)
              ├─ code 901 → 清除 token + 提示重登
              ├─ arraybuffer/blob → 直接返回
              └─ 其他 → handleApiError → ElMessage.error
```

### 自定义请求配置

通过在 `config.data` 中设置以下字段控制请求行为：

| 字段 | 类型 | 说明 |
|------|------|------|
| `showLoading` | `boolean` | 触发全屏 Loading |
| `responseType` | `string` | `'arraybuffer'` / `'blob'` 时跳过 JSON 解析 |
| `errorCallback` | `function` | 自定义错误处理，跳过全局 error handler |
| `uploadProgressCallback` | `ProgressCallback` | 上传进度回调（仅 `postCallback`） |

## 认证机制

1. 登录后 token 存入 Cookie（key: `token`）
2. 请求拦截器自动注入 `token` 到请求头
3. `App.vue` 启动时调用 `autoLoginHttpRequest()` 自动续期
4. 响应 `code 901` → 清除 token → 标记 `isLogin = true` → 弹出登录框 `Account.vue`
5. 无路由守卫，页面内自行判断登录态

## 全局组件注册

12 个全局组件在 `main.ts` 中通过 `app.component()` 注册，可在任何模板中直接使用：

```
commonDialog    Cover        Avatar       VideoItem
DataLoadMoreList NoData      Collapse     DataList
TableList       MyTab        DataGridList Loading
```

> ⚠️ 注册名必须与文件名一致，否则 `components.d.ts` 自动生成类型会不匹配。

## 待优化项

| 问题 | 位置 | 说明 |
|------|------|------|
| 空壳文件 | `utils/useCookies.ts` | 仅一行 `//TODO待删除文件`，未使用 |
| CSS 重复定义 | `base.css` ↔ `base.scss` | 同一套 CSS 变量和滚动条样式定义两次 |
| 拼写错误 | `stores/home.ts` | `carouseMaxCount` → 应为 `carouselMaxCount` |
| store 拼写 | `stores/navAcrionStore.ts` | 文件名 `navAcrion` → 应为 `navAction`，但已多处引用 |
| 大文件未拆分 | `VideoUploader.vue` (1494行) | 建议按功能拆分子组件 |
| 冗余组件 | `userHome/Focus.vue`, `Fans.vue` | 已被 `FocusFansList.vue` 统一，可能不再使用 |
| 无路由守卫 | `router/index.ts` | 上传/编辑页面无登录校验 |
| 无 `.env` | 根目录 | 端口和代理目标硬编码在 `vite.config.ts` |

## API 代理

开发环境 Vite 代理配置：

```
/api/** → http://localhost:7071/**（去除 /api 前缀）
```

修改 `vite.config.ts` 中的 `server.proxy` 即可切换后端地址。
