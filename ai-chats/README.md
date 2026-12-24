# AI chats

The FileSure brief asks for the AI conversation used to build this project.

This project was built with **Claude Code** (Claude Opus 4.8), run as an agentic
workflow: the main session wrote the code and delegated the research that needed
authoritative outside facts to a separate sub-agent.

## What's here

- **[`cin-llpin-research-agent.md`](cin-llpin-research-agent.md)** — the full run
  of the research sub-agent that gathered the CIN/LLPIN reference data: the 21-char
  structure, the ROC state-code table, the company-type-code table, the LLPIN
  format and the verified example CINs. This is the agent whose findings the
  validator in `app.js` is built on, and whose research caught two errors in an
  earlier draft (Uttarakhand `UT` → `UR`, and the `ULT` type-code meaning).

The transcript is reproduced as it ran. The only edits are redactions of local
file paths, the session URL and contact details (shown as `…`) — the technical
content is unchanged.
