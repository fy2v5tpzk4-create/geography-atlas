# 构建与核验 / Build and checks

Use Python 3.12 in the source root. The application bundles local assets into a single HTML file. No server, npm installation, test archives or internet connection is required for this build.

    python build.py
    python tests/public_check.py

`python check.py` adds the default offline tests with Node 24. It compiles twice and compares the byte streams. Optional `--browser` runs the Chromium components and integration tests. `--webkit` adds WebKit integration. These optional checks use Python Playwright. Browser provisioning may require network access and system dependencies. A POSIX setup example follows.

    python -m pip install -r requirements-browser.txt
    python -m playwright install --with-deps chromium webkit
    export CHROMIUM=$(python -c 'from playwright.sync_api import sync_playwright; print(sync_playwright().start().chromium.executable_path)')
    python tests/startup.py
    python tests/startup.py --file
    python tests/startup.py --webkit
    python check.py --browser --webkit
    python tools/privacy_check.py --no-git dist/Geography-Atlas.html

Chromium exercises both an intercepted in-memory origin and a direct local file. WebKit opens the file directly. Each rejects external requests. On Windows set CHROMIUM to an installed Chromium executable and use Python UTF-8 mode. To scan an actual Git checkout and its object store, omit `--no-git`. Never include private saves, downloaded inputs, answer keys or historical objects in a source archive. Matching patterns cannot guarantee confidentiality.

## Release checks

In a Git checkout run `python tests/release_check.py` and `python tools/privacy_check.py dist/Geography-Atlas.html`. The first checks tracked paths, the SHA-256 inventory and reviewed licence and source digests. The second scans the tree, all local Git objects, embedded image data and the build. CI checks out full history and requests read-only access. It does not deploy. See the [workflow](../.github/workflows/check.yml).

Python and Node use their standard libraries for the default suite. No npm packages are installed. In a fresh environment, audit the PyPI dependency graph for browser testing and optional map conversion with the commands below. The separate source build of Pillow is checked against its upstream Git revision, outside the PyPI version audit.

    python -m pip install pip-audit==2.10.1
    python -m pip_audit --strict -r requirements-browser.txt -r tools/requirements-maps.txt

CI 在完整 Git 历史上检查隐私、清单和许可文件，运行两次构建、数值测试、Chromium 与 WebKit 回归。依赖检查覆盖浏览器测试和可选地图工具的 PyPI 包。另行验证 Pillow 上游修复提交。浏览器测试只代表所列软件环境。

## Optional map regeneration

The published data file needs no regeneration. To reproduce it, use the 12 original Natural Earth ZIP basenames and uncompressed ETOPO1 grid named `topo` listed in Earth-inputs.sha256. See Earth.md for paths, scales and dates. Check all hashes before use. The inputs themselves are excluded. Map conversion uses NumPy, SciPy, Pillow and pyshp. Source or codec revisions can change the byte stream.

The optional converter requires a separate Python 3.12 environment, Git, C build tools and JPEG and zlib development headers. Pillow 13.0.0 has an [ImageMath advisory](https://github.com/advisories/GHSA-rr9w-vmjp-9cg9). The converter does not call ImageMath. Use the [upstream fix](https://github.com/python-pillow/Pillow/commit/f1d7ae17507a9131ee5f7599dd045a6ef4d40e08) pinned in the second file until a patched stable version has been reviewed. This source dependency is never packaged in the offline application.

    # Debian / Ubuntu
    sudo apt-get update
    sudo apt-get install -y --no-install-recommends build-essential libjpeg-dev zlib1g-dev
    python -m pip install -r tools/requirements-maps.txt -r tools/requirements-pillow.txt
    python tests/map_dependencies.py
    python tools/earth_data.py MAP_INPUT_DIRECTORY regenerated.js

For the public snapshot only, compare regenerated.js with src/earth-data.js. Do not automatically replace files following a mismatch. A metadata-only verification of the original archives can also be performed with `sha256sum -c PATH/TO/docs/Earth-inputs.sha256` from the input directory.

## 最小检查

默认构建读取随包的预处理地图，离线完成。运行程序不依赖浏览器自动化工具。完整默认测试需要 Node 24，浏览器脚本另需 Playwright。测试用实际程序进行启动检查，Chromium 分别使用内存入口和本地文件，WebKit 直接读取本地文件。已执行项目、未测平台及历史资料的界限写在发布清单内。

在解压目录执行 `sha256sum -c SHA256SUMS.txt` 可校验源文件。Windows 可用 PowerShell 的 `Get-FileHash -Algorithm SHA256` 核对单个文件。校验表不列自身和编译输出。
