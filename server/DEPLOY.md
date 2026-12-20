# 斑马英语 · 云同步中转服务部署

这个服务把浏览器的进度请求转发到你的 Valkey/Redis。前端静态页不能直接连 Redis（协议不通，且密码不能暴露在前端），所以必须有这层中转。

## 本地运行

```bash
cd server
pip install -r requirements.txt
export VALKEY_URI='valkeys://default:PASSWORD@HOST:PORT'
export PORT=3000
python server.py
```

健康检查：`curl http://127.0.0.1:3000/api/health`

## 部署到公网（任选其一）

中转服务必须能通过 **HTTPS** 访问，否则手机上的 PWA（https）会因混合内容拦截而无法调用。

- Render / Railway / Fly.io：新建 Python Web Service，启动命令 `python server.py`，
  环境变量加 `VALKEY_URI` 和 `PORT`。这些平台会分配 HTTPS 域名。
- 自己的服务器：用 Nginx 反代到本服务并配 HTTPS，环境变量同样加 `VALKEY_URI`。

**不要把 `VALKEY_URI` 的真实值写进任何文件**。仓库里的 `.env.example` 只是模板，`.env` 已被 `.gitignore` 忽略。

## 前端对接

部署好之后，编辑 `sync-config.js`：

```js
window.ZEBRA_SYNC_API = 'https://你的中转域名';
```

然后重新发布前端静态页。

## 使用方式（无登录）

- 每台设备首次打开会生成一个同步码（个人中心 → 云端同步里可查看/复制）。
- 进度变化会自动上传到该同步码对应的云端记录。
- 换设备时，在个人中心 → 云端同步 → 输入同步码，填另一台设备的码，即可从云端恢复上次学到的地方。
- 时间戳较新的一方优先，避免旧数据覆盖新进度。
- 原来的「备份进度码 / 恢复进度码」保留，作为不依赖服务器的手动兜底。

## 安全说明

- 同步码相当于一个匿名凭据：知道码的人能读到对应进度。请只发给家人，不要公开。
- 服务端只接受 6-12 位字母数字的同步码，并对进度字段做白名单校验。
- 生产环境建议把 `ALLOWED_ORIGIN` 设为你的 PWA 域名，而不是 `*`。
