# Third-party notices

Most skills under `skills/`, plus the guide in `docs/guide/`, were adapted from **pstack** in [`cursor/plugins`](https://github.com/cursor/plugins/tree/main/pstack) (source commit `af458a9b16b38f5777f6961c27cd628910380dfa`). Four additional skills — `deslop`, `control-cli`, `control-ui`, and `verify-this` — were adapted from `cursor-team-kit` in the same repository at the same commit.

Modifications include renaming `poteto-mode` to `tomato-mode` and `setup-pstack` to `setup-tomato`, renaming `.pstack/models.md` to `.tomato/models.md` (and `~/.config/tomato/models.md`), removing product-specific integrations (Grok bot UI and Benny Slack automation skills), replacing Cursor-specific tools, paths, rules, model configuration, cloud agents, review bots, and automation routines with host-agnostic capabilities and local tooling, and adding generic `create-skill` and `loop` skills.

## Upstream pstack license

Copyright (c) 2026 Lauren Tan

MIT License

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## cursor-team-kit license (for deslop, control-cli, control-ui, verify-this)

Copyright (c) 2026 Cursor

MIT License

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
