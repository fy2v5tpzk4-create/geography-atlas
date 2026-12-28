# Changelog

## 1.0.0-rc.1 · public source snapshot

- Preserves the existing candidate number. Adopts the standard MIT text for original software and keeps third-party notices separate.
- Selects distributable maps and gazetteers from verified Natural Earth and NOAA NCEI ETOPO1 inputs. Removes unconfirmed indicator and case collections and their controls.
- Removes teacher-only solutions, marked examples, worked scenario fixtures and legacy project artifacts. Retains public practice, synthetic models, student report generation, model tests and CI.
- Uses a history-free source package. No functionality has been added. See RELEASE-MANIFEST.md for verification scope.

- Adds a tracked-file manifest check, a Chromium local file test, dependency and Git history audits, and a pinned upstream fix for the optional map tool. Application source stays byte-identical to the reviewed snapshot.

公开快照保持候选版号，不沿用私有 Git 历史。发布整理补充文件清单、浏览器本地启动和供应链检查，应用源码保持原样。
