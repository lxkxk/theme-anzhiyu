# 候选经验：相册深链接需分别核对直接访问与 PJAX 跳转

- 状态：candidate，未经审核，不作为正式规则。
- 项目与范围：AnZhiYu 相册，2026-12-18。仅核实站内使用的 PJAX 0.2.8。
- 事实：直接进入故事地址能匹配 `:target`。首页点同一链接时，地址已带 hash，目标节点却仍然隐藏。该版本 `afterAllSwitches` 先执行页面脚本再调用 `history.pushState`，同步读取 hash 也过早。
- 证据：`themes/anzhiyu/layout/includes/page/album_detail.pug` 在下一帧按当前 hash 定位。Ego Browser 从首页分别进入两类相册后均可见目标，详见 `personal-home-gallery` 的 Step 04、05。
- 建议：项目内新增锚点时同时点测直接访问和普通导航，不以地址变化代替目标可见。已知通用验收规则要求从普通入口核验，此处补充版本相关案例。
- 待确认：主题维护者在升级 PJAX 时复核执行时序，再决定是否保留此处理。审核结论未定。
