# 栖时 · 个人自习室

[进入自习室](https://qishi-study-desk-8246.tautpier16.chatgpt.site/?lang=zh) · [English](README.md)

打开网页就能安排一次自习。可以直接专注 50 分钟、休息 10 分钟，也可以给每项任务单独设置时长和轮数。

![夜读书桌](assets/cover.jpg)

## 界面语言

可直接打开[简体中文](https://qishi-study-desk-8246.tautpier16.chatgpt.site/?lang=zh)或 [English](https://qishi-study-desk-8246.tautpier16.chatgpt.site/?lang=en)。从[默认入口](https://qishi-study-desk-8246.tautpier16.chatgpt.site/)进入时，首次跟随浏览器语言。登录页和自习室右上角都能切换语言，浏览器会记住选择。切换不打断计时和音乐，任务名、歌单名与寄语保留原文。

## 使用方法

1. 点击「注册账号」，填写手机号和密码，单独保存仅显示一次的恢复码。无需 ChatGPT 账号。手机号只作登录名，不验证号码归属，也不发送短信。
2. 在「今日待办」里添加任务。点击任务可切换计时设置，拖动只改变顺序。也可以选择「自由专注」。
3. 到点后选择确认完成或只记时间。暂停、休息和等待确认的时间不计入专注。最后一轮完成后，任务会出现在月历当天的完成清单里。
4. 可上传音乐和背景、管理歌单、添加个人寄语，或在沉浸模式下隐藏两侧面板。

## 本地运行

使用 Node.js 22 或更高版本，无需安装依赖。在仓库根目录执行以下命令。

```sh
node scripts/test.mjs
node scripts/language-test.mjs
node scripts/preview.mjs
```

访问[本地预览](http://127.0.0.1:8766)。预览只在内存中保存数据，重启即清空，请使用测试信息。

## 部署

执行 `node scripts/build.mjs` 将界面与背景图打包到 `dist/index.js`。部署 Worker 时需配置名为 `BUCKET` 的 R2 存储桶并使用 HTTPS。线上账号、学习记录和上传的媒体按账户保存在服务端，均不包含在本仓库内。
