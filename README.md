# 夕颜韵白 Blog

纯静态博客，不需要安装任何依赖，也不需要构建。改完直接提交到 GitHub Pages 即可。

## 目录

```
index.html          首页（文章列表由 js/site.js 渲染）
archive.html        归档（按年份分组 + 标签筛选）
nav.html            导航站（工具 / 情报 / 社区）
about.html          关于
posts/              文章目录
  _TEMPLATE.html    文章模板
  hello-world.html  示例文章
css/site.css        全站样式
js/site-config.js   站点配置（标题、侧边栏导航、社交链接、页脚）
js/posts.js         文章清单（首页和归档都读这个）
js/site.js          公共脚本（侧边栏、列表、目录、代码复制、高亮）
vendor/             highlight.js（本地文件，不依赖 CDN）
images/             头像、favicon、bg.jpg（背景图）
legacy/             旧版页面，仅存档，不参与导航
```

## 外观

- 背景图：`images/bg.jpg`，换图只要覆盖这个文件（建议 1920×1080 以上，浅色系更好看）。
  侧栏和内容都是半透明白卡片，深色背景图也能用，但正文对比度会下降。
- 加载动画只在**本次会话第一次进入**时出现（sessionStorage 记 `xyyb_seen`），
  站内跳转不会再演一遍。想每次都看，清掉浏览器会话存储即可。
- 动画节奏都放慢了（hover / 侧栏滑出 0.35–0.55s，加载淡出 0.9s）；
  系统开了「减少动态效果」时全部停掉。


## 写一篇新文章

1. 复制 `posts/_TEMPLATE.html`，改名成 `posts/<slug>.html`（slug 用英文小写 + 连字符，例如 `pe-parse-notes`）。
2. 改这几个地方：
   - `<title>` 和 `<meta name="description">`
   - `.post-header` 里的 `<h1>`、`<time datetime="YYYY-MM-DD">`、标签链接
   - 正文全部写进 `<div class="post-body">`
3. 在 `js/posts.js` 的数组里加一条：

```js
{
    title: '文章标题',
    slug: 'pe-parse-notes',
    date: '2026-12-05',
    tags: ['逆向', 'PE'],
    excerpt: '一两句话的摘要，显示在首页卡片上。'
}
```

顺序不用管，页面按 `date` 倒序排。

## 正文支持的写法

- `h2` / `h3`：自动生成右侧目录（h2+h3 超过两个时才出现）
- `p`、`ul` / `ol`、`blockquote`、`table`、`img`
- 代码块：

```html
<pre><code class="language-python">print("hello")</code></pre>
```

`language-xxx` 会交给 highlight.js 高亮，鼠标移到代码块上会出现复制按钮。

- 行内代码用 `<code>`，会显示成橙色小胶囊。

## 侧边栏 / 导航

都在 `js/site-config.js` 里改，改一次全站生效：

```js
nav: [
    { name: '首页', url: 'index.html', icon: '◈' },
    ...
],
socials: [
    { name: 'Bilibili', url: 'https://...', icon: '📺' }
]
```


## 图标

- 导航页每个站点的图标在 `images/icons/<名字>.png`（32 个，全部本地文件，不依赖外链）。
- 其中 23 个是抓的对方 favicon；抓不到（没 favicon / 超时）的 9 个用字母/单字底色图标兜底。
- 侧栏社交图标：`images/icons/bilibili.png`、`github.png`、`mail.png`。
- 想换某个图标：直接覆盖同名 png（建议 64×64）。

## 访问统计

侧栏底部「访问 x · 访客 y」，数据来自 [busuanzi](https://cdn.busuanzi.cc) 的镜像接口
（`POST https://cdn.busuanzi.cc/api.php`）。

- 由 `js/site.js` 的 `initVisitStats()` 直接请求，**不再用第三方脚本标签**。
- 结果缓存在 `sessionStorage`（30 分钟）：同一标签页里翻页不会重复计数，
  只有新开标签页或超过 30 分钟才重新取一次。
- 只接受纯数字，接口异常时显示「—」，不会把错误文字贴到页面上。
- 接口对 `localhost` 会返回「域名/IP已被禁用」，所以本地预览看不到数字，线上正常。
- 换统计服务：改 `initVisitStats()` 和 `.side-visits` 两段 span 即可。


## 评论区

支持三种后端，配置在 `js/site-config.js`：

```js
comments: { provider: 'auto' }   // auto | twikoo | utterances | giscus | none
```

`auto` 的规则：`twikoo.envId` 填了就用 Twikoo，没填就用 utterances。

### 方案对比（实测中国大陆可达性）

| 方案 | 大陆访问 | 门槛 | 备注 |
| --- | --- | --- | --- |
| **Twikoo**（Netlify + MongoDB Atlas） | 好 | 要注册两个免费账号 | 官方评级 ★★★★☆，推荐 |
| utterances / giscus | 差 | 装 GitHub App | 依赖 `api.github.com`，国内常打不开 |
| Vercel 部署 | 不可用 | — | `*.vercel.app` 域名被污染，解析到境外假 IP |
| Cloudflare Workers / Pages | 不可用 | — | `*.workers.dev`、`*.pages.dev` 同样被污染 |
| 腾讯云 CloudBase | 好 | 付费套餐（19.9/月） | 免费版不能加跨域白名单 |

### 部署 Twikoo（约 10–15 分钟）

1. **数据库**：注册 [MongoDB Atlas](https://cloud.mongodb.com)，建一个免费的 **M0** 集群；
   创建数据库用户并记下密码；Network Access 里允许 `0.0.0.0/0`（或你的 Netlify 出口 IP）。
   拿到连接串：`mongodb+srv://<user>:<password>@<cluster>.mongodb.net/twikoo`
2. **云函数**：登录 [Netlify](https://app.netlify.com)，`Add new site` → `Import an existing project`
   → 选 GitHub 仓库 `twikoojs/twikoo-netlify`。
3. 在 Site settings → Environment variables 里加一条：`MONGODB_URI` = 上面那串连接串。
4. Deploy，等构建完，函数地址就是：
   `https://<你的站点名>.netlify.app/.netlify/functions/twikoo`
5. 把这个地址填进 `js/site-config.js` 的 `twikoo.envId`，提交推送。之后所有文章页自动用 Twikoo。
6. 管理后台：浏览器打开 `<函数地址>/ui`，第一次会让你设置管理密码。

> 有自己服务器的话，Twikoo 用 Docker/宝塔部署会更快，见 <https://twikoo.js.org/backend.html>。

前端脚本已经本地化（`vendor/twikoo.min.js`），不依赖 CDN。

### 其他

- `issueTerm: 'pathname'`：utterances 按文章路径对应 issue，不用手动建。
- 本地 `file://` 预览不加载评论（会提示），要看得用 http 起服务或直接看线上。
- **giscus 说明**：浏览器只连 `giscus.app`，GitHub 数据由 giscus 服务端代取，所以**不受 `api.github.com` 被墙影响**；
  但发评论仍需 GitHub 账号登录。
- **utterances 空白 / 一直加载不出来**：它在浏览器里要访问 `api.github.com`。
  国内网络常常连不上；装了 Steam++ / Watt Toolkit 之类加速器的，会把这个域名劫持到本机。
  页面会在 8 秒后给出提示和 Issues 直达链接。修法是关掉 GitHub 加速，或从 hosts 里去掉 `api.github.com`。
- 想换 giscus：把 `provider` 改成 `giscus`，填 `repoId` / `categoryId`，并开启 Discussions。
  giscus 不依赖浏览器访问 `api.github.com`。

## 部署

仓库已配置 GitHub Actions（`.github/workflows/pages.yml`），推到 `main` 会自动部署，约 1 分钟生效。

```powershell
cd E:\xm2\Fredhardycnm.github.io-main
git add -A
git commit -m "update"
git push
```

- 线上地址：<https://fredhardycnm.github.io/>
- 部署进度看仓库的 Actions 页签
- 如果 `git` 找不到，用完整路径 `C:\Program Files\Git\cmd\git.exe`

注意：这个仓库之前是「GitHub Actions」模式但没有任何工作流，所以 2025-04 之后一直没部署过，
补上工作流之后才恢复。

## 本地预览

直接双击 `index.html` 就能看（所有路径都是相对路径）。
如果要更接近线上环境：

```powershell
python -m http.server 8000
```

然后打开 <http://localhost:8000>。
