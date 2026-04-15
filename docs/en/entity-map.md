# Entity Map

```text
UserGoal
    |
    v
DeepAgent
    |
    v
RuntimeLoop
    |
    +---> Tools
    |
    +---> FilesystemLayer
    |
    +---> Subagents
    |
    +---> LongTermMemory
    |
    +---> PermissionsAndHITL
    |
    +---> LangSmithTracing
```

Use this map while reading chapters to identify where each new mechanism lives.

## Troubleshooting Mapping

| Symptom | Check First | Typical Root Cause |
|---|---|---|
| No tool call is triggered | model capability, tool schema | model/tool-calling mismatch |
| Interrupted run cannot resume | checkpointer, thread_id | missing checkpoint or wrong thread lane |
| File operations fail unexpectedly | backend root/sandbox policy | path scope or isolation mismatch |
| Governance has no effect | permission rules and interrupt config | rule coverage too weak |
