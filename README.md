# Geography Atlas 1.0.0-rc.1

[中文说明](README.zh-CN.md) · [Release manifest](RELEASE-MANIFEST.md) · [MIT](LICENSE) · [Third-party rights](THIRD_PARTY)

Explore a globe, test physical and human geography models and compare regional interventions in English or Chinese. This release candidate runs offline in a single HTML file. No account, server, subscription or external API is required.

**Try a paired investigation.** Press **7**, choose a region, inspect its terrain and population, then place a facility. Compare the untreated and managed maps under the same weather. Check who benefits, where risk moves and what the plan costs before exporting your conclusion.

## Install, build and run

1. Run `git clone https://github.com/fy2v5tpzk4-create/geography-atlas.git` and `cd geography-atlas`, or extract the source archive and open the directory containing `build.py`. Use Python 3.12 with the standard library.
2. Run `python3 build.py` on macOS or Linux, or `py -3.12 build.py` on Windows. If Python is named `python`, use `python build.py`. No dependency downloads are required to build or run.
3. Open `dist/Geography-Atlas.html` in a modern browser that permits local JavaScript. Use a browser rather than a file preview. For classroom distribution keep LICENSE, THIRD_PARTY, licenses/ and docs/Earth.md alongside the application.

Keys **1–6** open the globe, lab, sandbox, governance, fieldwork/GIS and study centre. **7** opens paired investigations. Select flood, urban heat or landslide, or append `#flood`, `#heat` or `#slide` to the local file URL. Switch languages from the top bar. Export a project JSON before changing browser or file location. Browser storage can be cleared, and project files are unencrypted.

## Public scope and limitations

- The globe has 25 switches including derived layers. Natural Earth map files and NOAA NCEI ETOPO1 are historical and generalized. The global grid and virtual regions are separate. Disputed boundaries and control lines can be incomplete. No navigation, warning, engineering or emergency use.
- The private World Bank series, time comparison, project case archive and case comparison are excluded. The public app has no teacher report edition, teacher calculation sheets, saved answers, worked layouts or sample reports. Public self-check exercises still calculate their answers locally. These are study aids, unsuitable for secret assessments.
- The lab includes idealized relations and a shared annual two-region model. The 12 generated regional grids and three paired investigations are synthetic. Results show model behaviour under assumptions, without field calibration. No endorsement by Cambridge or data providers is implied.
- WebKit can stutter. No physical iPad Safari, Windows or macOS qualification, target frame-rate guarantee, native Office/PDF layout verification or independent teacher certification is claimed. Managed browsers can prohibit local files. Older projects referencing removed material may lose those views. Keep separate backups.

## Tests and maintenance

[GitHub Actions](https://github.com/fy2v5tpzk4-create/geography-atlas/actions/workflows/check.yml) records results for each commit. [SHA256SUMS.txt](SHA256SUMS.txt) lists all tracked files except itself. In a clean checkout, run `python tests/release_check.py` to verify the inventory, licences and application bytes.

The following commands use `python` for Python 3.12. The default suite also requires Node 24 and runs offline. See [the test guide](docs/Build.md) for optional Playwright checks and CI. The tests deliberately exclude private answer fixtures.

    python build.py
    python tests/public_check.py
    python check.py

[Earth data](docs/Earth.md) · [Models](docs/Lab.md) · [Governance](docs/Engine.md) · [Paired investigations](docs/StudyEngine.md) · [Fieldwork](docs/Field.md) · [Security](SECURITY.md) · [Contributing](CONTRIBUTING.md)

Original software and accompanying documentation are under the standard MIT licence. Third-party content retains its own terms. See [THIRD_PARTY](THIRD_PARTY) before redistribution.
