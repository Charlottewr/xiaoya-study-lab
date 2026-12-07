# 小芽多科研习室

苏科版九年级上册数学复习工作台。按考点选入门或拓展题，回到原卷框选一道题问小芽，再用错题复测或圆锥白板把关键一步做一遍。

- [进入我的课程](https://charlottewr.github.io/xiaoya-study-lab/?my-courses=1)
- [打开我的复习空间](https://charlottewr.github.io/xiaoya-study-lab/?review-space=1)

## 运行

GitHub Pages 从 `main` 分支的 `/docs` 发布。课表、题库、示例试卷、白板和本地提示均随仓库提供。个人导入、作答历史和错题保存在当前浏览器。

GitHub Pages 上可在小芽面板连接自己的 DeepSeek API Key。浏览器直接请求 DeepSeek，密钥仅存于当前标签页内存，费用计在密钥所属账户。请勿将密钥提交到仓库。

需要部署家庭口令模式时，使用 Node.js 20 或更高版本运行 `npm start`。同一个服务提供网页与小芽接口。服务器可配置 `PORT`、外部访问地址 `SITE_ORIGIN` 以及服务端环境变量 `DEEPSEEK_API_KEY` 和 `XIAOYA_ACCESS_CODE`。本地默认地址为 http://localhost:3000。
