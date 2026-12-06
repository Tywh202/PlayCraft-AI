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

## Course generation and regional hosting

`course-service/worker.mjs` is the model gateway. The primary installation is a managed Worker on OpenAI Sites. Bind the provider secret as `DEEPSEEK_API_KEY`, build the Worker as an ES module with a default fetch export, and publish it. The gateway calls the official DeepSeek Chat Completions endpoint with the fixed `deepseek-flash` model. Browser code uses `GET /health` and `POST /v1/lessons`. Documents and model responses are excluded from application logs. The service limits request size, concurrency and per-client requests; quotas apply per running isolate. An origin check supports browser integration. Anyone who can invoke this education endpoint can incur project model charges.

The portal checks the managed service and the regional backup, then sends the writing request to one service at a time. It favors the primary when both respond. Booting the games and playing built-in courses do not depend on either course-writing host.

- [Managed service health](https://playcraft-ai-course-service.truedough16.chatgpt.site/health) runs independently of the maintainers' computers.
- [Regional demonstration service health](https://playcraft-course-6jwj4g5xxv5f54pr-8764.app.github.dev/health) uses an isolated two-core GitHub Codespace. Its idle timeout is 240 minutes and stopped retention is 10 days. GitHub also enforces a maximum running interval. After a restart, public ports revert to private. The project owner can restore it before a demonstration. Running instances consume GitHub Codespaces compute, and storage usage continues while a stopped instance is retained. Model usage is billed separately. [GitHub lifecycle](https://docs.github.com/en/codespaces/about-codespaces/understanding-the-codespace-lifecycle) and [port security](https://docs.github.com/en/codespaces/reference/security-in-github-codespaces).

To restore the competition backup, use GitHub CLI as the owning account. A shell session starts a stopped Codespace. The command starts the narrow course process and leaves the editor untouched.

```sh
gh codespace ssh -c playcraft-course-6jwj4g5xxv5f54pr -- "bash -ilc 'bash /workspaces/PlayCraft-AI/.devcontainer/course-service/start.sh'"
gh codespace ports visibility 8764:public -c playcraft-course-6jwj4g5xxv5f54pr
```

Check the regional health endpoint anonymously, then open the portal, generate a game from a short handout and answer a question. If GitHub has removed the stopped Codespace, create a replacement using the `course-service` branch and the devcontainer in `.devcontainer/course-service/`. Grant it access to the named Codespaces secret through GitHub settings, make port 8764 public, update the regional URL in `deploy/pages/course-import.js`, and rebuild the site. A standard Node 22+ server can host the same backup using `node deploy/course-service/serve.mjs`; configure its secret and HTTPS endpoint in the hosting platform. The server's default listen address is loopback and the default port is 8764.

## Acceptance checks

The public test in `tests/release/anonymous-course.mjs` drives the published site in Chromium with a synthetic handout. It tests AI authoring, entry into each game, actual gameplay and the native save. The synthetic check in `deploy/course-service/verify.mjs` verifies the origin policy, anonymous response, two questions per accepted concept and the exact source quotation. Both tests use the public project service.

```sh
node deploy/course-service/verify.mjs
npm ci
npx playwright install chromium
node tests/release/anonymous-course.mjs
```
