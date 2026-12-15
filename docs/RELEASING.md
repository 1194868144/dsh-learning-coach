# GitHub 与 npm 联合发布

此仓库使用 GitHub Actions 串联发布：

```text
提交代码并推送版本标签
  → Windows 与 Linux 各跑一遍（Node.js 24）发布前测试，任一失败即中止
  → 校验标签与包版本、检查打包文件
  → 发布 npm（已存在则核对内容并跳过）
  → 等待 npm 的版本与 latest 公开可查，最多 10 分钟
  → 创建 GitHub Release
```

工作流不修改插件版本、不替你提交业务代码，也不会把令牌写进仓库。仓库带有浏览器端构建脚本和第三方安装依赖（见 `package-lock.json`）；发布前会按锁文件安装依赖，`npm test` 会校验生成的 `lib/client.js` 与源码重建结果一致。

## 首次启用：配置 npm 令牌

本地 npm 登录与 GitHub Actions 是两个独立环境；本机已经配置令牌，不代表 Actions 自动拥有该令牌。

**固定修改入口：**

[本仓库 Settings → Secrets and variables → Actions](https://github.com/1194868144/dsh-learning-coach/settings/secrets/actions)

首次点击 **New repository secret**，以后点击同名 Secret 的编辑按钮：

- **Name：`NPM_TOKEN`**（名称保持不变）
- **Secret：当前有效的 npm 细粒度发布令牌**

在 [npm 令牌管理](https://www.npmjs.com/settings/luckyqiu/tokens) 创建令牌时：

- 勾选 **Bypass two-factor authentication**。
- Packages and scopes 选择 **Read and write (publish and stage)**，不要选 stage only。
- 包范围选择 **dsh-learning-coach**。
- 设置合适的过期时间；到期前可主动替换。

参见 [npm 官方令牌说明](https://docs.npmjs.com/creating-and-viewing-access-tokens/)。如果包设置为 **Require two-factor authentication and disallow tokens**，此令牌流程不能发布，需要另行配置 npm trusted publishing 或经你决定采用允许细粒度令牌的发布策略。

GitHub Release 使用 Actions 自动提供的 `GITHUB_TOKEN`，不需要额外创建 GitHub PAT。

## 首次启用：提交发布流程

把本次新增的工作流和文档提交到 `main` 后，GitHub 才会出现 **Run workflow** 按钮。确认本地这些修改符合预期后执行：

```powershell
Set-Location 'E:\dsh-pugs-cj\dsh-learning-coach'
git add .github .gitattributes .gitignore docs/RELEASING.md README.md package.json test/release.test.mjs test/lecture-model-guidance.test.mjs
git commit -m "ci: automate GitHub and npm releases"
git push origin main
```

这一步只提交并推送流程配置，不创建版本标签，不发布新 npm 包。完成上面的 `NPM_TOKEN` Secret 配置后，后续按下面的日常步骤发布。

## 日常发布：推送一个新版本标签

先完成并提交本次代码修改，确保工作区干净。在 Windows PowerShell 中运行：

提交版本前同步更新记录：README「更新记录」只保留最近三次发布，其余完整历史追加到 [更新记录（历史）](CHANGELOG.md)。

```powershell
Set-Location 'E:\dsh-pugs-cj\dsh-learning-coach'
npm.cmd version patch
```

`npm version patch` 会把例如 `0.13.3` 升为 `0.13.4`，并自动创建版本提交和带注释的标签。检查输出确认版本正确，再推送：

```powershell
git push origin main --follow-tags
```

推送 `v0.13.4` 这样的标签会自动触发联合发布。查看：

[Actions → Publish GitHub and npm](https://github.com/1194868144/dsh-learning-coach/actions/workflows/release.yml)

只有正式版本标签 `v数字.数字.数字` 受支持，例如 `v0.13.4`。标签必须与该提交的包版本完全一致，不接受分支名、预发布版本或重复使用旧版本号。不要移动或重建已经发布的版本标签。

工作流配置必须先进入默认分支 `main`。不要给已发布的 `0.13.3` 改内容并重新发布；包含发布流程的后续代码请使用新的版本号。

## 手动运行或仅预检

进入上述 Actions 页面，点击 **Run workflow**：

1. **Use workflow from** 选择 `main`。
2. **tag** 填写一个已经推送的版本标签，例如 `v0.13.4`。
3. **dry_run** 默认勾选：只测试、检查打包与保留产物，不发布 npm、不创建 GitHub Release。
4. 正式发布时取消勾选 **dry_run**。

安装了 GitHub CLI 也可以执行：

```powershell
# 仅预检
 gh workflow run release.yml --repo 1194868144/dsh-learning-coach --ref main -f tag=v0.13.4 -f dry_run=true

# 正式执行
 gh workflow run release.yml --repo 1194868144/dsh-learning-coach --ref main -f tag=v0.13.4 -f dry_run=false
```

手动运行可以指定不含工作流脚本的旧标签：发布工具从本次工作流定义的固定提交加载，插件源码单独按标签检出。运行时仍会验证该版本的真实打包内容；已经公开的同版本包如内容不同，会停止，不会覆盖。不要把 **Use workflow from** 选成尚未包含新工作流的旧标签。

从包含本流程的新提交开始，仓库用 `.gitattributes` 将文本检出为 LF，避免 Windows 换行配置导致重跑产生不同的包。历史 `0.13.3` 曾从混合 LF/CRLF 的工作区发布，按原 Git 标签重新打包的文件字节可能不同；流程会安全停止，不能保证用旧标签自动补建 Release。后续请使用包含本流程的新版本。标签触发和重跑按原推送事件的提交 SHA 检出；手动运行按输入标签检出，所以手动运行之间也不得移动该标签。

## npm 令牌过期：改这里，再重跑

令牌失效不会要求重写工作流或修改版本号。

1. 在 [npm 令牌管理](https://www.npmjs.com/settings/luckyqiu/tokens) 创建新的发布令牌。
2. 打开 [GitHub Actions Secrets](https://github.com/1194868144/dsh-learning-coach/settings/secrets/actions)，编辑 **`NPM_TOKEN`**，替换为新值并保存。只改本地 npm 配置不会更新 Actions。
3. 返回失败的那次运行，选择 **Re-run all jobs**。重跑将使用更新后的 Secret。

工作流失败的运行摘要也会显示这两个入口和重跑说明。不通过普通工作流输入接收令牌；不把令牌粘贴到版本号输入、issue、聊天、源码或日志里。

错误的含义：

| 情况 | 处理 |
| --- | --- |
| 缺少 NPM_TOKEN | 在仓库添加同名 Repository secret |
| E401 / ENEEDAUTH | 检查令牌是否失效、过期或撤销，替换后重跑 |
| E403 | 检查包发布权限、Bypass 2FA、包是否禁用令牌；不一定只是过期 |
| npm 提示 processing，公开版本仍是 E404 | 等待公开处理完成；首次成功提交后工作流会最多等 10 分钟 |
| 已接收但尚未公开时重跑，上传被报同版本已存在 | 等该版本公开后再重跑；不改版本号，不当成令牌过期处理 |
| 等待 npm 公开超时 | 稍后重跑同一次运行，保持原标签与版本号 |
| npm 版本已存在但文件内容不同 | 核对标签和已发布内容；有修改时用新的版本号 |
| GitHub Release 阶段失败 | 修复权限或网络后重跑；相同 npm 包会跳过重复上传 |

## 重跑保护与发布结果

- 每次运行只打包一次，并发布这份打包产物。
- npm 上已有同版本时，先核对完整性校验；必要时下载公开包，在内存中比较文件路径与内容，忽略 gzip/tar 的时间、所有者、排序等元数据差异。不解压不可信文件到磁盘。
- 不会把已有的 npm 版本仅凭版本号就认定为相同，也不会覆盖同版本。
- 重跑旧版时，较新的 npm `latest` 保持不变，补建的 GitHub Release 不标成最新。
- 仅在 npm 显式版本和 `latest` 均已公开且符合预期后创建 Release；如果 `latest` 已经更高，则允许补建历史 Release。
- 同名 GitHub Release 已存在时，保留原正文与附件；草稿需人工核对。
- 测试和打包步骤不获得 npm 令牌；只有 npm 发布步骤注入 Secret。公开查询不携带令牌。

成功后检查 [GitHub Releases](https://github.com/1194868144/dsh-learning-coach/releases) 和 [npm 包页](https://www.npmjs.com/package/dsh-learning-coach)。运行摘要会提供对应版本链接。工作流保留 `.tgz`、打包清单和版本提交信息作为 Actions artifact，保留 14 天；不会上传令牌、npm 缓存或认证配置。

Git 提交、Git 标签、npm 上传、GitHub Release 是先后发生的远程操作，不能作为一个事务原子回滚。中途失败可安全按原标签重跑，运行摘要明确区分预检、npm 公开确认和 GitHub Release 完成。
