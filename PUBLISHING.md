# 发布到 GitHub / npm

包名 `dsh-skill-hub`，版本见 `package.json`。仓库根目录 = 本目录（`packages/dsh-skill-hub`）。

## 1. 先补三个字段

`package.json` 里把 `xiaoen-07` 换成你的 GitHub 用户名（我留了占位，不替你编）：

```json
"repository": { "type": "git", "url": "git+https://github.com/xiaoen-07/dsh-skill-hub.git" },
"homepage": "https://github.com/xiaoen-07/dsh-skill-hub#readme",
"bugs": { "url": "https://github.com/xiaoen-07/dsh-skill-hub/issues" }
```

## 2. 推到 GitHub

```bash
cd packages/dsh-skill-hub
git init
git add -A
git commit -m "feat: skill hub panel for DeepSeek Harness 0.4.3"
git branch -M main
git remote add origin git@github.com:xiaoen-07/dsh-skill-hub.git
git push -u origin main
```

### 从 GitHub 安装（不需要 npm）

DSH 的安装器认得四种 git 写法（`@deepseek-ai/dsh-plugin-manager` 的 `parseInstallSpec`）：

```bash
dsh plugin add github:xiaoen-07/dsh-skill-hub          # 简写
dsh plugin add git+https://github.com/xiaoen-07/dsh-skill-hub.git
dsh plugin add https://github.com/xiaoen-07/dsh-skill-hub      # hosted URL
dsh plugin add git+ssh://git@github.com/xiaoen-07/dsh-skill-hub.git
```

要钉版本就加 `#v0.4.3` 或 `#<commit>`。GitHub 源会先做连通性检查再跑 pnpm，私有仓库用 SSH 形式。

从 git 安装时 pnpm 会按 `files` 字段打包仓库内容（实测：装完只有 11 个运行时文件，`.github`、`PUBLISHING.md` 都不会进去），所以 `files` 依然生效；但 `dist/`、临时产物这类东西仍不该提交，`.gitignore` 已经挡了。

## 3. 发到 npm（可选，但用户安装最省事）

```bash
npm login
npm publish --access public
```

之后任何人：`dsh plugin add dsh-skill-hub`。

- `prepublishOnly` 不需要：本包没有构建步骤，`index.js` / `client.js` 就是源文件。
- 版本号遵循 semver：改 Host/Client 行为 → minor 或 patch；改 `cordis.patch.yml` 的 row id → major。
- 打完包想先自检：`npm pack` 看 `Tarball Contents` 是否是 13 个文件。

`.github/workflows/publish.yml` 已经备好：在 GitHub 建 `NPM_TOKEN` secret，打 tag（`git tag v0.4.3 && git push --tags`）就会自动发布。

## 4. 直接分发 tarball（不走 registry、不走 git）

```bash
npm pack            # 或 pnpm pack --pack-destination dist
dsh plugin add /绝对路径/dsh-skill-hub-0.4.3.tgz
```

安装器把 `.tgz` 当 tarball spec（本地路径或 `https://…/x.tgz` 都行）。

## 5. 一个必须知道的坑

用本地目录安装（`link:` / `dsh plugin add .`）时，**在「插件」页或本插件面板里删除它，pnpm 会清空那个源目录**。开发期想移除本地安装，改用：

```bash
dsh plugin remove dsh-skill-hub   # 若已发布
# 或者手动编辑 profile 的 package.json / cordis.patch.yml 摘掉依赖
```

本插件面板对 `source: link:…` 的行会打「本地链接目录」徽章，确认删除时红字警告会清空哪个目录——但最稳的做法还是开发期只用 `link:` 安装、不要点删除。
