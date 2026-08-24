# Xenobiology AI Authority Boundary

**The LLM enrichment layer cannot automatically alter Xenobiology identity, fingerprint, discovery attribution, canonical naming state, or deterministic generation recipe.**

## Authority matrix

| Concern | Authority |
|---------|-----------|
| Generator recipe / seed | Synthesis Engine |
| Identity candidate | Synthesis Engine |
| Fingerprint | Existing sealing workflow |
| Field record persistence | User explicit save |
| Discovery / publication / naming | Separate user workflows |
| Constraint translation | EID0LON (intent only) |
| Field prose / explanations | EID0LON (enrichment) |

## Forbidden flows

- LLM → identityPayload → fingerprint
- Model tool → automatic DB write
- Model tool → seal / publish / name

## Required flow

```text
LLM intent → validated constraints → generator → identityCandidate → human review
```
