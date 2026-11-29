import assert from "node:assert/strict";
import test from "node:test";

import skillsExtension, { registerSkillAliases, skillMessage } from "./index.js";

function createPi() {
  const commands = new Map();
  const sent = [];
  const pi = {
    registerCommand(name, options) {
      commands.set(name, options);
    },
    sendUserMessage(text, options) {
      sent.push({ text, options });
    },
  };
  skillsExtension(pi);
  return { commands, sent, pi };
}

function ctx(overrides = {}) {
  const notices = [];
  return {
    notices,
    isIdle: () => true,
    ui: { notify: (msg) => notices.push(msg) },
    ...overrides,
  };
}

test("registers one command per skill", () => {
  const { commands } = createPi();
  assert.deepEqual(
    [...commands.keys()].sort(),
    ["adr", "postmortem", "repo-governance", "review"],
  );
  for (const name of commands.keys()) {
    assert.equal(typeof commands.get(name).handler, "function", name);
    assert.ok(commands.get(name).description, `${name} has a description`);
  }
});

test("a bare command expands to the skill, with prompt templates on", async () => {
  const { commands, sent } = createPi();
  await commands.get("adr").handler("", ctx());
  assert.deepEqual(sent, [
    { text: "/skill:adr", options: { expandPromptTemplates: true } },
  ]);
});

test("arguments are appended after the skill name", () => {
  assert.equal(skillMessage("adr", "  sessions in a table  "), "/skill:adr sessions in a table");
  assert.equal(skillMessage("review", ""), "/skill:review");
});

test("a busy session queues the command as a follow-up", async () => {
  const { commands, sent } = createPi();
  const context = ctx({ isIdle: () => false });
  await commands.get("review").handler("main..HEAD", context);
  assert.deepEqual(sent, [
    {
      text: "/skill:review main..HEAD",
      options: { expandPromptTemplates: true, deliverAs: "followUp" },
    },
  ]);
  assert.deepEqual(context.notices, ["/review queued as a follow-up."]);
});

test("registerSkillAliases accepts a custom command list", () => {
  const commands = new Map();
  const pi = {
    registerCommand: (name, options) => commands.set(name, options),
    sendUserMessage: () => {},
  };
  registerSkillAliases(pi, [["only", "adr", "one command"]]);
  assert.deepEqual([...commands.keys()], ["only"]);
});