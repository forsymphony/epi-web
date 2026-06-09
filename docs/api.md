# EPI 管理后台 API 接口文档

> 本文档由前端定义，供后端实现参考。Base URL 默认为 `/api`。

## 通用约定

### 请求头

```
Authorization: Bearer {token}
Content-Type: application/json
```

### 响应格式

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```

| code | 说明 |
|------|------|
| 0 | 成功 |
| 1 | 业务错误 |
| 401 | 未登录或 token 失效 |

### 分页参数

| 参数 | 类型 | 说明 |
|------|------|------|
| page | number | 页码，从 1 开始 |
| pageSize | number | 每页条数 |

### 分页响应

```json
{
  "list": [],
  "total": 0
}
```

---

## 枚举定义

### UserRole 用户角色

| 值 | 说明 |
|----|------|
| admin | 系统管理员 |
| marketing | 市场部 |
| partner | 合作机构 |

### AccountStatus 账号状态

| 值 | 说明 |
|----|------|
| enabled | 启用 |
| disabled | 禁用 |

### InstitutionStatus 机构状态

| 值 | 说明 |
|----|------|
| enabled | 启用 |
| disabled | 停用 |

### ProductStatus 商品状态

| 值 | 说明 |
|----|------|
| on_shelf | 上架 |
| off_shelf | 下架 |

### OrderSource 订单来源（硬性要求）

| 值 | 说明 |
|----|------|
| miniprogram | 小程序 |
| institution | 机构 |
| marketing_manual | 市场部手动 |

### OrderStatus 订单状态

| 值 | 说明 |
|----|------|
| pending_marketing_confirm | 待市场确认 |
| confirmed | 已确认 |
| completed | 已完成 |
| cancelled | 已取消 |

**默认状态规则：**
- 小程序订单 → `confirmed`
- 机构创建订单 → `pending_marketing_confirm`
- 市场部/管理员手动开单 → `confirmed`

---

## 认证模块

### POST /auth/login

登录

**请求体：**
```json
{
  "username": "admin",
  "password": "123456"
}
```

**响应 data：**
```json
{
  "token": "jwt-token-string",
  "user": {
    "id": 1,
    "username": "admin",
    "role": "admin",
    "institutionId": null,
    "institutionName": null
  }
}
```

### POST /auth/logout

退出登录

### GET /auth/me

获取当前登录用户信息，响应 data 同 user 对象。

---

## 账号管理（仅 admin）

### GET /accounts

分页查询账号

**Query：** page, pageSize, username?, role?, status?

**响应 list 项：**
```json
{
  "id": 1,
  "username": "admin",
  "role": "admin",
  "institutionId": null,
  "institutionName": null,
  "status": "enabled",
  "createdAt": "2024-01-01 00:00:00"
}
```

### POST /accounts

创建账号

**请求体：**
```json
{
  "username": "partner2",
  "password": "123456",
  "role": "partner",
  "institutionId": 1,
  "status": "enabled"
}
```

> partner 角色 institutionId 必填；admin/marketing 不需要。

### PUT /accounts/:id

更新账号，password 可选（不传则不修改）。

### DELETE /accounts/:id

删除账号

---

## 合作机构管理（仅 admin）

### GET /institutions

分页查询

**Query：** page, pageSize, name?, status?

**响应 list 项：**
```json
{
  "id": 1,
  "name": "北京健康检测中心",
  "contact": "张经理",
  "phone": "13800138001",
  "address": "北京市朝阳区建国路88号",
  "cooperationStartTime": "2024-01-15",
  "status": "enabled",
  "orderCount": 12,
  "totalAmount": 35600,
  "createdAt": "2024-01-10 10:00:00"
}
```

> orderCount、totalAmount 由后端聚合统计（不含已取消订单）。

### GET /institutions/all

获取全部启用机构（下拉选用），返回 Institution 数组。

### POST /institutions

创建机构

**请求体：**
```json
{
  "name": "机构名称",
  "contact": "联系人",
  "phone": "联系电话",
  "address": "地址",
  "cooperationStartTime": "2024-01-15",
  "status": "enabled"
}
```

### PUT /institutions/:id

更新机构

### DELETE /institutions/:id

删除机构

---

## 商品管理（仅 admin）

### GET /products

分页查询

**Query：** page, pageSize, name?, status?

**响应 list 项：**
```json
{
  "id": 1,
  "name": "基础基因检测套餐",
  "price": 1280,
  "stock": 500,
  "image": "https://...",
  "description": "简介",
  "status": "on_shelf",
  "createdAt": "2024-01-01 00:00:00"
}
```

### GET /products/all

获取全部上架商品（开单选用）。

### POST /products

创建商品

### PUT /products/:id

更新商品

### DELETE /products/:id

删除商品

---

## 订单管理

### GET /orders

分页查询订单

**Query：** page, pageSize, orderNo?, source?, status?, institutionId?, startTime?, endTime?

**角色过滤（后端必须实现）：**
- admin / marketing：返回全部订单
- partner：仅返回 institutionId 等于当前用户 institutionId 的订单

**响应 list 项：**
```json
{
  "id": 1,
  "orderNo": "ORD20250601001",
  "amount": 2560,
  "source": "miniprogram",
  "status": "confirmed",
  "institutionId": 1,
  "institutionName": "北京健康检测中心",
  "customerName": "陈先生",
  "customerPhone": "13600136001",
  "remark": "备注",
  "items": [
    {
      "productId": 1,
      "productName": "基础基因检测套餐",
      "price": 1280,
      "quantity": 2
    }
  ],
  "createdAt": "2025-06-01 09:30:00"
}
```

### POST /orders

创建订单

**权限：**
- marketing / admin：手动开单，source = marketing_manual，status = confirmed
- partner：创建本机构订单，source = institution，status = pending_marketing_confirm，institutionId 自动取当前用户

**请求体：**
```json
{
  "institutionId": 1,
  "items": [
    { "productId": 1, "quantity": 2 }
  ],
  "customerName": "陈先生",
  "customerPhone": "13600136001",
  "remark": "备注"
}
```

> amount 由后端根据商品单价 × 数量计算；创建时需扣减库存。

### POST /orders/:id/confirm

确认订单（marketing / admin）

- 仅 source = institution 且 status = pending_marketing_confirm 可操作
- 确认后 status → confirmed

### POST /orders/:id/complete

完成订单（admin）

- 仅 status = confirmed 可操作
- 完成后 status → completed

### POST /orders/:id/cancel

取消订单（admin）

- completed / cancelled 不可取消
- 取消后 status → cancelled，需恢复库存

---

## 文件上传（占位）

### POST /upload

上传商品图片

**请求：** multipart/form-data，字段名 `file`

**响应：**
```json
{
  "url": "https://oss.example.com/path/image.jpg"
}
```

> 前端 ImageUpload 组件已预留此接口，OSS 方案确定后接入。

---

## 报告通知日志（待开发）

后续扩展，当前前端仅占位页，暂无接口定义。

---

## 测试账号（Mock）

| 账号 | 密码 | 角色 |
|------|------|------|
| admin | 123456 | 系统管理员 |
| marketing | 123456 | 市场部 |
| partner | 123456 | 合作机构（关联机构 ID=1） |
