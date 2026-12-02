# Game study presentations

## 第三至第八课

- [第三课：英语记单词](lesson3/index.html) — 近义词连连看、单词打地鼠。
- [第四课：语文古诗词](lesson4/index.html) — 古诗词填空、诗词接龙（同一首诗接下句）。
- [第五课：历史探索](lesson5/index.html) — 历史时间旅行、文物小侦探。
- [第六课：地理探险](lesson6/index.html) — 地图寻宝、天气还是气候。
- [第七课：生命探索](lesson7/index.html) — 食物链组装、种子萌发实验室。
- [第八课：虚拟运动会](lesson8/index.html) — 篮球投篮、三栏挑战（全程电脑操作）。
- 教师参考：[第三课](lesson3/teacher.html)、[第四课](lesson4/teacher.html)、[第五课](lesson5/teacher.html)、[第六课](lesson6/teacher.html)、[第七课](lesson7/teacher.html)、[第八课](lesson8/teacher.html)。

以上各课均为 6 页精简课件，沿用第二课的视觉风格。每课默认 40 分钟：
示例与任务 6 分钟、项目制作与互测 24 分钟、展示答辩 10 分钟（5 组，每组 2 分钟）。
第 5 页有手动启动的制作计时器。

第 5–8 课适合初一年级，选题范围开放。每课用两个可玩示例展示不同思路，学生可选择其他已学内容或另创玩法；体育课制作网页运动小游戏。
第七课的实验是注明假定条件的简化模型。第八课按 `B` 出手、`J` 跳跃，也可点击按钮；离开游戏所在页或进入后台会暂停，返回后手动继续。

## 第九课 · My Project 社团课程管理 SaaS

[网页课件](lesson9/index.html) · [PowerPoint 课件](lesson9/lesson9.pptx) · [教师参考](lesson9/teacher.html)

共 7 页。老师先演示自己的系统，学生再在 My Project 的同一个项目里依次加入社团老师、班主任和教导主任。网页第 3–5 页可复制角色提示词，第 6 页可复制最终提示词示例，包含管理员创建演示数据和六星评分触发次日表扬待办的要求。最后一页介绍下学期由优秀学生代表用自己的系统给所有社团老师培训的安排。

## 浏览器演示

可以直接用浏览器打开对应的 `lessonN/index.html`，无需联网。
复制课件时请保留对应的 `lessonN/` 文件夹及同级 `shared/` 文件夹。
左右方向键翻页，空格下一页，`F` 全屏，`Home` / `End` 跳到首页 / 末页；
右上角可打开教师参考与快捷键说明。浏览器打印可导出全部幻灯片。

## Run on a remote server

Install Docker Engine with the Docker Compose plugin, then clone or copy this
repository to the server. From the repository directory, run:

```sh
docker compose up -d --build
```

Allow inbound TCP port **8080** in the server firewall and, if applicable, the
cloud security group. Open:

- `http://SERVER_IP:8080/lesson1` — first presentation
- `http://SERVER_IP:8080/lesson2` — second presentation
- `http://SERVER_IP:8080/lesson3` — third presentation: English vocabulary
- `http://SERVER_IP:8080/lesson4` — fourth presentation: Chinese poetry
- `http://SERVER_IP:8080/lesson5` — fifth presentation: history exploration
- `http://SERVER_IP:8080/lesson6` — sixth presentation: geography adventure
- `http://SERVER_IP:8080/lesson7` — seventh presentation: life science exploration
- `http://SERVER_IP:8080/lesson8` — eighth presentation: virtual sports games
- `http://SERVER_IP:8080/lesson9` — ninth presentation: building a course management SaaS in My Project
- `http://SERVER_IP:8080/lesson1/game.html` — first lesson's game
- `http://SERVER_IP:8080/lesson1/teacher.html` — first lesson's teacher notes
- `http://SERVER_IP:8080/lesson2/teacher.html` — second lesson's teacher notes
- `http://SERVER_IP:8080/lesson3/teacher.html` — third lesson's teacher notes
- `http://SERVER_IP:8080/lesson4/teacher.html` — fourth lesson's teacher notes
- `http://SERVER_IP:8080/lesson5/teacher.html` — fifth lesson's teacher notes
- `http://SERVER_IP:8080/lesson6/teacher.html` — sixth lesson's teacher notes
- `http://SERVER_IP:8080/lesson7/teacher.html` — seventh lesson's teacher notes
- `http://SERVER_IP:8080/lesson8/teacher.html` — eighth lesson's teacher notes
- `http://SERVER_IP:8080/lesson9/teacher.html` — ninth lesson's teacher notes

The root URL redirects to lesson 1. Lesson directory URLs automatically gain a
trailing slash so relative links and images resolve correctly.

### Change the port

The default host port is 8080. To use a different port, create a `.env` file in
the repository directory containing, for example:

```dotenv
PORT=9090
```

Then run `docker compose up -d --build` and open `http://SERVER_IP:9090/lesson1`.

### Updates and operations

After updating the lesson files, rebuild:

```sh
docker compose up -d --build
```

For a new lesson directory, add a matching `COPY` line to `Dockerfile` before
rebuilding (for example, `COPY lesson5/ /usr/share/nginx/html/lesson5/`).

View logs or stop the service:

```sh
docker compose logs -f
docker compose down
```

The service restarts automatically after a server reboot when Docker starts.
Presentation files are bundled into the image; no server-side database is needed.
Votes and other browser-saved state remain local to each browser.
