# Hallmark upstream

This directory vendors the project-scoped Hallmark design skill.

| Field | Value |
| --- | --- |
| Repository | <https://github.com/nutlope/hallmark> |
| Version | 1.1.0 |
| Commit | `aeb42fb354ff4efa36ab475773a082315a3af2ce` |
| Canonical source | `skills/hallmark/SKILL.md` and all files below `skills/hallmark/references/` |
| License | MIT; see [`LICENSE`](./LICENSE) |
| Retrieved | 2026-07-18 |

`SKILL.md` and `references/**` are unmodified upstream files. `LICENSE` and
this file are local provenance files and are not part of the canonical folder.
The demo site and unrelated repository documentation are intentionally not
vendored.

## Update procedure

1. Choose and record an immutable upstream commit and the version declared in
   `skills/hallmark/SKILL.md`.
2. Download the archive for that commit from
   `https://github.com/nutlope/hallmark/archive/<commit>.tar.gz`.
3. Replace only this directory's `SKILL.md` and `references/` with the upstream
   archive's `skills/hallmark/SKILL.md` and `skills/hallmark/references/`.
4. Compare those paths recursively against the extracted archive. Every file
   path and byte must match; exclude only local `LICENSE` and `UPSTREAM.md`.
5. Review the upstream `LICENSE`. Update the local notice if its text or
   copyright changes, then update this file's version, commit, and date.
6. Run the repository's custom-agent reference checks and native QA/build
   commands before committing.

Example parity check from the repository root after extracting an archive:

```bash
diff -qr \
  extracted-hallmark/skills/hallmark/SKILL.md \
  .github/skills/hallmark/SKILL.md
diff -qr \
  extracted-hallmark/skills/hallmark/references \
  .github/skills/hallmark/references
```
