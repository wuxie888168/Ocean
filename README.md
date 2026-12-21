# Ocean Marine

前后台一体的海事业务网站。前台提供船舶、维修、商品、案例、新闻、询价和会员；后台管理内容、询价、会员与权限。数据保存在 MySQL，会话和验证码保存在 Redis。

原型对照文件：`ocean_marine_interactive_prototype_H5 (1).html`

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

2. 启动数据库，二选一：

**A. 使用本项目 Docker Compose（默认映射 3307 / 6380，避免和本机已有服务冲突）**

```bash
docker compose up -d
```

然后把 `.env` 改成：

```
DATABASE_URL="mysql://ocean:oceanpass@127.0.0.1:3307/ocean"
REDIS_URL="redis://127.0.0.1:6380"
```

**B. 连接本机已有的 MySQL / Redis**

只需修改 `.env` 中的 `DATABASE_URL` 和 `REDIS_URL`。如果 Redis 有密码：

```
REDIS_URL="redis://:password@127.0.0.1:6379"
```

首次使用独立库名 `ocean`。Prisma migrate 需要该账号具备建库权限。

3. 安装、迁移、填充示例数据并启动：

```bash
npm install
npx prisma generate
npx prisma migrate dev
npx prisma db seed
npm run dev
```

打开 http://localhost:3000

后台：http://localhost:3000/admin

## 默认账号

首次登录后请立即修改密码。

| 角色 | 邮箱 | 密码 |
| --- | --- | --- |
| 管理员 | admin@oceanmarine.example | Admin123! |
| 编辑 | editor@oceanmarine.example | Editor123! |
| 客服 | service@oceanmarine.example | Service123! |
| 会员 | michael@example.com | Member123! |

开发环境未配置 SMTP 时，验证码会显示在页面提示和服务器日志中。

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
