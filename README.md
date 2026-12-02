# 复用车棚用电窗口及结算

两座车棚的表计、分配器及公区模拟负荷用合成的电量和设备状态联调。

## 现场资料

- inputs/site.json 是设备能力、场地图和现场登记资料，字段按所在设备的单位读。
- inputs/telemetry.json 是设备观测来件。receivedAt 是网关收件时间，device 标识发送端，type 标识消息，payload 内的 at、readingAt、observedAt、sampleAt 或区间起止是设备观测时间。时间以场景起点起算的秒表示，各资料使用同一时间轴。原样保留补报与重送。

计量统一为 Wh，功率限额为 W，时间从当日开始计秒。counter 在同一安装代次内按 modulusWh 归零，安装或拆除的归属时间按 site 消息的 at。interval 的修订保留新旧关系，不追加第二段能量。租户、光伏来源和补电表有各自边界，电价按 kWh 给出。
同一源站的公共市电有同时可用功率与日额度。levelW 是端设备真实可采用的离散档，received 表示已排到控制器，applied 表示控制器已采用。非可中断窗口由开始采用的设备事实确定。电表是结算依据，限额设备有独立回执，不从一个读数直接推另一设备已执行。

## 本地检查

使用 Node.js 22。读取工具会显示资料段、设备和来件数，可传入另一份包含两种 JSON 的目录。

```sh
npm ci --offline --ignore-scripts --no-audit --no-fund
node inspect-inputs.mjs
npm test
```

现有测试检查载荷读取、备用目录及坏记录提示。设备动作由本地合成数据和仿真定义。
