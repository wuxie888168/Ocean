# Ocean Marine

船舶买卖交易平台。前台提供出售、求购、新造、成交、竞价、服务、资讯和会议；后台管理船源审核、会员认证、竞价和服务商。数据保存在 MySQL，会话和验证码保存在 Redis。

## 环境

- Node.js 24（本机使用 `fnm`）
- MySQL 8
- Redis 7
- Docker / Docker Compose（本地可选，宝塔部署使用）

```bash
fnm use 24
node -v
```

## 本地开发

1. 复制环境变量：

```bash
cp .env.example .env
```

2. 启动数据库：

```bash
docker compose up -d
```

3. 安装、迁移、填充示例数据并启动：

```bash
npm install
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
npm run dev
```

打开 http://localhost:3000

后台：http://localhost:3000/admin

## 默认账号

首次登录后请立即修改密码。开发环境未配置 SMTP 时，验证码会显示在页面提示和服务器日志中。

| 角色 | 邮箱 | 密码 |
| --- | --- | --- |
| 管理员 | admin@oceanmarine.example | Admin123! |
| 编辑 | editor@oceanmarine.example | Editor123! |
| 客服 | service@oceanmarine.example | Service123! |
| 基础会员 | michael@example.com | Member123! |
| 中级会员 | john@example.com | Member123! |
| VIP 会员 | maria@example.com | Member123! |
| 禁用会员 | david@example.com | Member123! |

## 前台频道

- `/` 首页
- `/sale` 船舶出售
- `/purchase` 船舶求购
- `/newbuilding` 船舶新造
- `/record` 成交船舶
- `/auction` 竞价拍卖
- `/services` 特色服务
- `/news` 资讯
- `/conference` 会议
- `/member` 会员中心

游客和基础会员看到的售价、船名和联系方式为 `***`。中级会员可看联系方式，VIP 可看售价和成交价。

## 测试

先启动开发服务，再执行：

```bash
npm test
npm run test:api
npm run test:e2e
npm run lint
npm run build
```

## 宝塔 Docker 部署

1. 上传项目到服务器。
2. 复制 `.env.example` 为 `.env`，修改 `SESSION_SECRET`、数据库密码和端口。
3. 在宝塔 Docker 中执行：

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

4. 将域名反代到服务器 `3000` 端口。
5. 数据卷会保存 MySQL、Redis 和上传文件。

## 常用命令

```bash
npm run dev
npm run build
npm start
npx prisma studio
docker compose ps
```
