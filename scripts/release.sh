#!/usr/bin/env bash
# 一次改版 = 一条命令。用法：
#   scripts/release.sh "一句话说清这次改了什么"
#
# 它做四件事：bump patch → 提交并打 tag → 推 GitHub → 发 npm。
# 发 npm 那一步会要求 2FA（浏览器点 Approve + 终端回车），推不上去就停下，
# 不会留下“tag 推了但包没发”的半截状态：先推 GitHub，再发 npm。

set -euo pipefail

MSG="${1:-}"
if [ -z "$MSG" ]; then
  echo "用法: scripts/release.sh \"这次改了什么\"" >&2
  exit 1
fi

cd "$(dirname "$0")/.."
BRANCH=$(git rev-parse --abbrev-ref HEAD)
if [ "$BRANCH" != "main" ]; then
  echo "当前分支是 $BRANCH，发布只在 main 上做。" >&2
  exit 1
fi
if [ -n "$(git status --porcelain)" ]; then
  echo "工作区不干净，先提交或 stash：" >&2
  git status --short >&2
  exit 1
fi

NAME=$(node -p "require('./package.json').name")
NEW=$(npm version patch --no-git-tag-version --silent)
echo "→ $NAME $NEW"

# 公开形态（手绘图标、零 Mojang 像素）；postpack 会把本地构建还原成真贴图版
node build.mjs --public
node test/smoke.mjs

git add -A
git commit -q -m "Release $NEW: $MSG"
git tag -a "v$NEW" -m "$NEW"
git push -q origin "$BRANCH"
git push -q origin "v$NEW"
echo "→ 已推 GitHub: v$NEW"

npm publish --registry=https://registry.npmjs.org
echo "→ npm: $(npm view "$NAME" version --registry=https://registry.npmjs.org)"

# 本地回到真贴图版，免得下次打开界面看到手绘图
if [ -d assets/items ] && [ -n "$(ls -A assets/items 2>/dev/null)" ]; then
  node build.mjs >/dev/null
  echo "→ 本地已还原为原版贴图构建"
fi
