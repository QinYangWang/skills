// Pi package extension for QinYangWang/skills.
//
// Pi discovers the skills in `skills/` from package.json (`"pi": { "skills": [...] }`).
// This file adds the slash entry points, so each skill is one command away instead
// of a phrase the model has to recognise on its own:
//
//   /repo-governance   set up this repository's agent docs
//   /review            code review, or a period review of a commit range
//   /adr               record a decision (explicit by design)
//   /postmortem        turn a repeat mistake into a check
//
// The commands are thin: they send `/skill:<name> <args>` with
// `expandPromptTemplates`, because `pi.sendUserMessage` does not expand skill
// commands on its own (the same reason ponytail's aliases use it).

const COMMANDS = [
  ["repo-governance", "repo-governance", "Write this repo's agent docs: index, contributing, ADRs, review checks, postmortems"],
  ["review", "review", "Code review against ADRs and recorded checks, or a period review of a commit range"],
  ["adr", "adr", "Record a decision as an ADR — explicit: run it when asked"],
  ["postmortem", "postmortem", "Turn a repeat mistake into the check that catches it"],
];

export function skillMessage(skillName, args) {
  const rest = String(args || "").trim();
  return rest ? `/skill:${skillName} ${rest}` : `/skill:${skillName}`;
}

export function registerSkillAliases(pi, commands = COMMANDS) {
  for (const [command, skill, description] of commands) {
    pi.registerCommand(command, {
      description,
      handler: (args, ctx) => {
        const text = skillMessage(skill, args);

        // A busy session cannot take a new user message; queue it as a follow-up
        // so the command still lands after the current turn.
        if (ctx?.isIdle?.() === false) {
          pi.sendUserMessage(text, {
            expandPromptTemplates: true,
            deliverAs: "followUp",
          });
          ctx?.ui?.notify?.(`/${command} queued as a follow-up.`, "info");
          return;
        }

        pi.sendUserMessage(text, { expandPromptTemplates: true });
      },
    });
  }
}

export default function skillsExtension(pi) {
  registerSkillAliases(pi);
}