# TSP 车城智控平台

依据《车城网实际交付清单.xlsx》实现的智能网联交通综合管理平台。当前版本覆盖运行总览、车辆监管、路侧设备、道路管控、事件发布、V2X 场景、设备运维、数字孪生入口，以及清单功能追踪。

## 本地运行

```bash
python3 -m http.server 4173
```

访问 `http://localhost:4173`。页面在未配置公开密钥时使用内置演示数据。

## Supabase

数据库迁移位于 `supabase/migrations/202608180001_tsp_platform.sql`，使用独立的 `tsp_` 表名前缀，包含车辆、路侧设备、交通事件、运维工单、审计日志及默认最小权限 RLS 策略。

前端使用 Supabase 可公开的 publishable key；敏感的 service role key 不得提交到仓库。生产环境可在页面加载前通过 `globalThis.__TSP_SUPABASE_KEY__` 覆盖默认配置。

## Vercel API

Vercel Functions 提供 `/api/health`、`/api/vehicles`、`/api/devices` 和 `/api/events`。资源接口将客户端的 Supabase Bearer token 转发给 Data API，由 Supabase RLS 继续执行行级授权；服务端不保存或暴露 service role key。
