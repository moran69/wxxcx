# 点菜通知触发说明

## 触发链路

小程序端不直接发送通知。任何版本的小程序只要确认点菜并调用：

```text
POST https://sync.7998888.xyz/v1/global/draws
```

后端 Worker 会自动执行：

```text
保存点菜记录 -> 发送微信订阅消息 -> 发送企业微信机器人消息
```

因此，正式版小程序即使没有“订阅点菜通知”按钮，只要能正常写入云端点菜记录，也会触发后端通知。

## 微信订阅消息

微信订阅消息的接收人来自后端表 `notification_subscribers`。用户在体验版或新版小程序里点过“订阅点菜通知”后，后端会记录该用户 openid。

后续任何人确认点菜，后端都会尝试给已订阅用户发送模板消息。最终是否送达由微信决定。

## 企业微信机器人

企业微信通知不依赖小程序订阅授权。后台地址：

```text
https://sync.7998888.xyz/dashboard
```

在“通知设置”里可以：

```text
开启/关闭企业微信通知
更换 webhook
发送测试消息
```

## 模拟点菜通知

可用下面的请求模拟一次点菜确认：

```bash
curl -X POST https://sync.7998888.xyz/v1/global/draws \
  -H 'content-type: application/json' \
  -H 'x-user-id: notify-sim-user' \
  -H 'x-display-name: Notify Sim' \
  --data '{"mealType":"午餐","name":"通知测试菜"}'
```

接口返回 `saved: true` 后，后端会触发通知。
