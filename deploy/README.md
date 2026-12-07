# Publishing PlayCraft AI

The public portal and all three games run on GitHub Pages. The original game code runs with FastAPI and SQLite in a Python Web Worker. Each browser stores its own game progress in IndexedDB. The clean sample database contains only the built-in games and course readings.

- [PlayCraft AI](https://tywh202.github.io/PlayCraft-AI/) opens the public portal.
- [Course upload](https://tywh202.github.io/PlayCraft-AI/course/) accepts 1–4 TXT, Markdown, DOCX, PPTX or searchable PDF files, up to 24 MiB per file. Images and scans without a text layer need an OCR pass first. Long PDF and slide decks use up to 80 evenly spaced pages. The sampler takes up to 180 representative text fragments across each upload. Games therefore cover a selection from long course collections.
- The hosted model reads excerpts, writes plain-language notes and two application questions per accepted concept, and returns a literal quotation. The course service checks each quotation against the supplied passage. The source labels are used to reattach filenames and page or paragraph numbers. The browser creates a native basketball game, expedition or matrix campaign.
- The three built-in courses are available without a model call. The optional custom-provider form also supports a participant's own provider. Project credentials belong in the hosted service's secret store.

## Build and publish the static games

Run the following from the repository root in the project Python environment. The build downloads Pyodide and pinned wheels, generates eight built-in expedition books for each difficulty and language, and prepares the clean database. The output directory should be empty or a separate Pages checkout.

```sh
python -m pip install -r requirements-dev.txt
python deploy/pages/build.py --out artifacts/pages/PlayCraft-AI
```

Publish the contents of that output folder, including the hidden `.nojekyll` file, to the root of the `gh-pages` branch. In GitHub Pages settings choose the root of that branch. The path prefix in `deploy/pages/build.py` and `bridge.js` is `/PlayCraft-AI`. Keep the prefix aligned with the repository name. For public deployment the source service's allowed origin is `https://tywh202.github.io`. Production files and source belong on separate branches.

## Deploy the course service on Tencent SCF

The three games share the `playcraft-course` Web Function in Guangzhou (`ap-guangzhou`, `default` namespace). The browser checks [service readiness](https://1552943095-2h85ln3llr.ap-guangzhou.tencentscf.com/health) and sends course excerpts to `POST /v1/lessons`. The function starts on demand and calls the official DeepSeek Chat Completions endpoint with `deepseek-flash`. Its first request after an idle period can take longer.

1. From the repository root, build the ZIP with the command below. It contains the Node HTTP server, the shared model worker and an executable Linux startup script. The script listens on port 9000. Generated packages go under `artifacts/`.
2. In the Tencent Cloud **SCF** console, select Guangzhou (`ap-guangzhou`), create a **Web Function**, choose Node.js 18.15 and upload the ZIP. Select 256 MiB, a 120-second timeout and shared outbound internet access. The model request and any formatting retry share one 90-second budget. For API deployments, use the default HTTP protocol, set `EipConfig.EipStatus` to `DISABLE` under `PublicNetConfig`, and set `AutoCreateClsTopic` and `AutoDeployClsTopicIndex` to `FALSE` to deploy without a dedicated logs topic.
3. In the function configuration, add `DEEPSEEK_API_KEY` as a server-side environment variable. Use the project provider key. To rotate it on `$LATEST`, change that variable in the console, save and wait for the update to become active. A URL bound to an immutable version needs a new version and an updated alias. Run the checks below after a rotation.
4. Enable a public **Function URL** with open access on the intended version or alias. The Node service handles CORS, including OPTIONS, and allows the project Pages origin. Keep the URL's separate CORS override disabled so responses have one set of CORS headers. Use the assigned HTTPS URL for review testing. For a production release, follow Tencent's custom-domain guidance. [Function URL settings](https://cloud.tencent.com/document/product/583/100227), [domain configuration](https://cloud.tencent.com/document/product/583/110861).
5. After the anonymous service check succeeds, put the verified HTTPS service base in `serviceBases` in `deploy/pages/course-import.js`, rebuild Pages and run the browser check. Future code updates can upload a fresh ZIP to the same function while preserving its URL. Anyone able to invoke the public writing endpoint can consume model credits. The worker applies per-instance request and concurrency limits.

```sh
python deploy/course-service/scf/package.py --out artifacts/playcraft-course.zip
```

SCF uses the executable bit on `scf_bootstrap`. The packager writes that bit and LF line endings even from a Windows checkout. [Web Function startup contract](https://cloud.tencent.com/document/product/583/56126), [SCF runtime and execution limits](https://cloud.tencent.com/document/api/583/18586).

## Acceptance checks

The local test extracts the actual ZIP, starts the packaged server and uses an in-process model stub. It verifies health, anonymous generation from a synthetic handout, the exact quoted source, two questions, the Pages preflight and rejection of an unrelated origin. The deadline tests exercise a stalled provider and client disconnection.

```sh
python -m pytest -q tests/test_scf_course.py
node --test deploy/course-service/timeout.test.mjs
```

For live checks, set `COURSE_URL` to the assigned HTTPS service base with no trailing slash. The API check generates a short course using the configured provider. After publishing the frontend, set `PLAYCRAFT_COURSE_ENDPOINT` to the full lessons URL. The browser test opens the public portal as a signed-out visitor, uploads a handout for each game and checks real gameplay and the saved course. It requires successful generation from that specific endpoint.

```powershell
$env:COURSE_URL = 'https://1552943095-2h85ln3llr.ap-guangzhou.tencentscf.com'
node deploy/course-service/verify.mjs
npm ci
npx playwright install chromium
$env:PLAYCRAFT_COURSE_ENDPOINT = "$env:COURSE_URL/v1/lessons"
node tests/release/anonymous-course.mjs
```
