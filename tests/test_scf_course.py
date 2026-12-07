import os
import shutil
import subprocess
import sys
import time
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen
from zipfile import ZipFile

import pytest


SERVICE = Path(__file__).resolve().parents[1] / "deploy" / "course-service"


def test_scf_course_package(tmp_path):
    bundle = tmp_path / "playcraft-course.zip"
    subprocess.run(
        [sys.executable, SERVICE / "scf" / "package.py", "--out", bundle], check=True
    )
    folder = tmp_path / "function"
    with ZipFile(bundle) as archive:
        assert set(archive.namelist()) == {"scf_bootstrap", "serve.mjs", "worker.mjs"}
        bootstrap = archive.getinfo("scf_bootstrap")
        script = archive.read(bootstrap)
        assert bootstrap.external_attr >> 16 & 0o777 == 0o755
        assert script.startswith(b"#!/bin/bash\n") and b"\r" not in script
        assert b"HOST=0.0.0.0 PORT=9000" in script
        assert b"/var/lang/node18/bin/node /var/user/serve.mjs" in script
        archive.extractall(folder)

    # Let the OS choose a free port and report it as soon as Node starts listening.
    preload = tmp_path / "simulation.cjs"
    preload.write_text("""
const http = require('node:http');
const assert = require('node:assert/strict');
const listen = http.Server.prototype.listen;
http.Server.prototype.listen = function(...args) {
  this.once('listening', () => require('node:fs').writeFileSync(process.env.PORT_FILE, String(this.address().port)));
  return listen.apply(this, args);
};
globalThis.fetch = async (url, init) => {
  assert.equal(url, 'https://api.deepseek.com/chat/completions');
  assert.equal(init.headers.Authorization, 'Bearer unit-test');
  const request = JSON.parse(init.body);
  assert.equal(request.model, 'deepseek-flash');
  const input = JSON.parse(request.messages[1].content);
  const answers = ['Reduces the deviation', 'Widens the deviation', 'Records the date', 'Resets the clock'];
  const questions = ['How does feedback affect a deviation?', 'What does a thermostat do below its target?']
    .map(prompt => ({prompt, options: answers, answer: 0, hint: 'Consider the target.',
                    explanation: 'The controller counteracts deviations.'}));
  const lessons = [{term: 'Feedback', definition: 'The controller counteracts a deviation.',
    example: 'A thermostat switches heating on.', source_index: 0,
    quote: input.passages[0].text.slice(0, 36), questions}];
  return new Response(JSON.stringify({choices: [{message: {content: JSON.stringify({lessons})}}]}));
};
""", encoding="utf8")
    node = shutil.which("node")
    assert node, "Node.js is required for this service"
    env = {name: os.environ[name] for name in ("PATH", "SystemRoot") if name in os.environ}
    port_file = tmp_path / "port"
    with subprocess.Popen(
        [node, "--require", preload, folder / "serve.mjs"],
        env={**env, "DEEPSEEK_API_KEY": "unit-test", "PORT": "0", "HOST": "127.0.0.1",
             "PORT_FILE": str(port_file)}
    ) as server:
        try:
            deadline = time.monotonic() + 8
            while not port_file.is_file() or not port_file.stat().st_size:
                assert time.monotonic() < deadline and server.poll() is None, "Service startup failed"
                time.sleep(0.05)
            base = "http://127.0.0.1:" + str(int(port_file.read_text()))
            subprocess.run(
                [node, SERVICE / "verify.mjs"], check=True, timeout=12,
                env={**env, "COURSE_URL": base}
            )
            foreign = Request(base + "/v1/lessons", method="POST", headers={"Origin": "https://example.org"})
            with pytest.raises(HTTPError) as denied:
                urlopen(foreign, timeout=4)
            assert denied.value.code == 403
        finally:
            server.terminate()
