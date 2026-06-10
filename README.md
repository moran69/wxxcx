# wxxcx

微信小程序项目：王总的后厨。

这是一个用于点菜、管理食谱、查看历史记录，并支持云端同步的小程序。前端是微信小程序原生项目，后端同步服务使用 Cloudflare Worker + Nile/Postgres。

## 功能

- 点菜：从食谱库中选择菜品。
- 记录：查看历史点菜记录。
- 食谱库：维护菜品数据。
- 同步：通过 Worker 后端同步数据。
- 隐私弹窗：包含微信小程序隐私授权组件。

## 项目结构

```text
.
├── app.js
├── app.json
├── app.wxss
├── components/
│   └── privacy-popup/
├── pages/
│   ├── index/       # 点菜
│   ├── history/     # 记录
│   ├── manage/      # 食谱库
│   └── settings/    # 同步
├── utils/
│   ├── cloud-sync.js
│   └── recipe-store.js
└── cloudfree/
    ├── README.md
    ├── nile/
    │   └── schema.sql
    └── worker/
        ├── src/index.js
        ├── package.json
        └── wrangler.toml.example
```

## 小程序运行

1. 使用微信开发者工具打开项目根目录。
2. 在微信开发者工具中填入自己的小程序 AppID。
3. 编译运行。

同步接口当前在代码中固定为：

```text
https://sync.7998888.xyz
```

如果更换 Worker 域名，需要同步修改小程序里的请求地址，并在微信小程序后台添加合法 request 域名。

## 后端部署

后端位于 `cloudfree/worker`，使用 Cloudflare Workers。

```bash
cd cloudfree/worker
npm install
cp wrangler.toml.example wrangler.toml
npx wrangler secret put DATABASE_URL
npx wrangler secret put WECHAT_APPID
npx wrangler secret put WECHAT_SECRET
npm run deploy
```

数据库表结构见：

```text
cloudfree/nile/schema.sql
```

更详细的后端说明见：

```text
cloudfree/README.md
```

## Git

```bash
git add .
git commit -m "Update project"
git push
```
