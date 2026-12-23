# Qishi · 栖时

[Open the study room](https://qishi-study-desk-8246.tautpier16.chatgpt.site/?lang=en) · [中文说明](README.zh-CN.md)

Qishi is a personal study room in the browser. Start a 50-minute focus session with a 10-minute break, or pick a task to load its own schedule. Use [English](https://qishi-study-desk-8246.tautpier16.chatgpt.site/?lang=en) or [简体中文](https://qishi-study-desk-8246.tautpier16.chatgpt.site/?lang=zh). On the [main page](https://qishi-study-desk-8246.tautpier16.chatgpt.site/), Qishi follows your browser language until you choose a language. Use the top-right switch on the sign-in page or in the room. Your browser remembers the choice. Switching keeps the timer running and preserves your own text.

![An open book and a glass of coffee on the study desk](assets/cover.jpg)

## A study session

1. Choose **Create account** to register with a phone number and password. Save the recovery code shown once after registration. The number serves as a login name. There is no SMS verification or ChatGPT sign-in.
2. Choose **Add task** to set a task’s duration, break and number of rounds. Dragging a task changes the order while keeping the current timer attached to its task.
3. Choose **Start focus**. When the timer ends, confirm a completed round or record only the time. Pauses and breaks are excluded.
4. Open **Calendar** to see daily focus time and completed tasks. Music, backgrounds and a personal motto can be changed independently.

## Run locally

With Node.js 22 or newer, run the following from the repository root. No package installation is required.

```sh
node scripts/test.mjs
node scripts/language-test.mjs
node scripts/preview.mjs
```

Open [the local preview](http://127.0.0.1:8766). The preview uses an in-memory storage adapter. Use test data only. Restarting clears all local accounts and uploads.

## Architecture

- [Browser interface](src/index.html) contains the timer, calendar, task list and media player.
- [Worker](src/worker.js) handles authentication, recovery, session cookies, versioned saves and account-scoped uploads.
- Run `node scripts/build.mjs` to bundle the HTML and cover into `dist/index.js`. The deployed Worker requires an R2 bucket bound as `BUCKET` and HTTPS for secure cookies. The production bucket and user records are separate from this repository.

The phone number is not proof of identity. Keep your recovery code private and use a unique password. The deployed application stores account records, study history and uploaded media on the server.
