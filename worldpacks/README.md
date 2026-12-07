# PurrMap 世界观资源包 API 1

本目录仅加载随扩展安装的可信本地 JS 文件；存档只保存资源包 ID，不从聊天、世界书或 JSON 存档加载代码，不允许远程脚本 URL。

## 已实现
- `danqing.js`：古风 · 丹青，版本 1.0.0。
- `map.html`：共享地图几何、存档、MVU 联动、交互、缓存、导出、后端协议及资源包调度。
- `state.worldpack`：聊天级资源包 ID；旧版 v2 存档缺少字段时默认为 danqing；未知资源包显式拒绝导入，不擅自改为古风。
- 只有古风已实现，当前设置中的世界观选择框只展示已安装资源，不提供虚假的西幻/现代选项。

## 接口约定
包通过本地 script 文件注册到 `globalThis.PurrMapBundledPacks`，以唯一 ID 为键；新包应保留已注册包。前端启动时验证 API 版本及结构。

| 字段 | 用途 |
| --- | --- |
| id / api / version / title | 稳定标识、API 版本、资源版本与显示名 |
| levels | world / city / house 三个通用层级的显示名 |
| types / aliases | 各层地点类型及规范化别名，必须含“其他” |
| themes | 配色列表，首项为默认 |
| defs | 可信 SVG 纹理定义 |
| roomRole(node, source) | 地点映射为 room/court/corridor/gate；source 为 local 或 backend |
| hasWater(node) | 后端水文启用判断 |
| create(api) | 注入通用绘图与随机数工具，返回 11 个绘图接口 |

create 接收 rng、hash、line、atlasBlob、atlasPolygon、atlasCurve、inkOutline、getQuality。绘图函数不得改变剧情数据、几何计划、调用网络或写入 DOM；输入为共享数值几何，返回可信 SVG 片段。

11 个绘图接口：artTone、paintedMountain、paintedTree、paintedRoof、mapSymbol、roomStyle、houseDetails、paintCityBase、paintWorldBase、paintNaturalCity、paintTerrain。具体参数参照 danqing.js。

## 下一阶段
西幻和现代风应分别提供独立的类型、符号、街景、陈设与美术规则，并测试现有几何是否足够。当前宅院墙体、部分地名与边框、UI 文案、剧情提取系统提示词仍有古风约定；后端仍为共享的现有几何算法。正式新增资源包时需要补齐这些差异并实现用户选择/切换、独立验证与迁移流程。不能仅改变调色板就声称支持新世界观。

## 更新
更新完整扩展目录，而不是只复制 map.html。缺失 danqing.js 或接口不匹配时前端会显示资源包未加载提示，避免使用错误绘图资源。此阶段后端版本不变。
