"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CommandButton } from "@/components/terminal/CommandButton";
import { XenobiologyEidolonPanel } from "@/components/arcane-tools/eidolon/XenobiologyEidolonPanel";
import styles from "@/components/arcane-tools/eidolon/eidolon.module.css";

type AgentSummary = {
  id: string;
  version: string;
  slug: string;
  name: string;
  shortDescription: string;
  preferredModelClass: string;
  defaultTemplateIds: string[];
};

type ModelSummary = {
  id: string;
  label: string;
  description: string;
  tier: string;
  modelClass: string;
  capabilities: { thinking: boolean; tools: boolean };
  defaults: { thinking?: boolean };
  installed?: boolean;
  available?: boolean;
};

type TemplateSummary = {
  id: string;
  version: string;
  slug: string;
  name: string;
  description: string;
  category: string;
  variables: Array<{
    key: string;
    label: string;
    type: string;
    required: boolean;
    defaultValue?: unknown;
    options?: { value: string; label: string }[];
  }>;
};

type ChatMessage = { role: "user" | "assistant"; content: string };

type ChannelState =
  | "idle"
  | "queued"
  | "initializing"
  | "streaming"
  | "complete"
  | "canceled"
  | "failed";

type Panel = "chat" | "agents" | "templates";

const STATUS_LABEL: Record<ChannelState, string> = {
  idle: "CHANNEL READY",
  queued: "CHANNEL QUEUED",
  initializing: "SYNTHETIC CORE INITIALIZING",
  streaming: "SIGNAL RECEIVED",
  complete: "CHANNEL READY",
  canceled: "CHANNEL TERMINATED",
  failed: "CHANNEL FAULT",
};

function formatDuration(ms: number): string {
  const sec = Math.round(ms / 1000);
  if (sec < 60) return `${sec}s`;
  const min = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${min}m ${rem}s`;
}

export function EidolonWorkbench() {
  const [panel, setPanel] = useState<Panel>("chat");
  const [agents, setAgents] = useState<AgentSummary[]>([]);
  const [models, setModels] = useState<ModelSummary[]>([]);
  const [templates, setTemplates] = useState<TemplateSummary[]>([]);
  const [providerHealth, setProviderHealth] = useState<string>("checking");
  const [mockMode, setMockMode] = useState(false);

  const [selectedAgent, setSelectedAgent] = useState<AgentSummary | null>(null);
  const [selectedModelId, setSelectedModelId] = useState<string>("");
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateSummary | null>(null);
  const [templateVars, setTemplateVars] = useState<Record<string, unknown>>({});
  const [templatePreview, setTemplatePreview] = useState<string>("");

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [composer, setComposer] = useState("");
  const [thinking, setThinking] = useState(false);
  const [channelState, setChannelState] = useState<ChannelState>("idle");
  const [workflowStatus, setWorkflowStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastDurationMs, setLastDurationMs] = useState<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const liveRef = useRef<HTMLDivElement | null>(null);
  const messagesRef = useRef<HTMLDivElement | null>(null);
  const stickToBottomRef = useRef(true);

  const refreshModels = useCallback(async () => {
    const modelRes = await fetch("/api/ai/v1/models");
    if (modelRes.ok) {
      const data = (await modelRes.json()) as { models: ModelSummary[] };
      setModels(data.models);
      if (!selectedModelId && data.models[0]) setSelectedModelId(data.models[0].id);
    }
  }, [selectedModelId]);

  useEffect(() => {
    void (async () => {
      const [capRes, agentRes, modelRes, templateRes] = await Promise.all([
        fetch("/api/ai/v1/capabilities"),
        fetch("/api/ai/v1/agents"),
        fetch("/api/ai/v1/models"),
        fetch("/api/ai/v1/templates"),
      ]);

      if (capRes.ok) {
        const cap = (await capRes.json()) as { provider?: { health?: string; mock?: boolean } };
        setProviderHealth(cap.provider?.health ?? "unknown");
        setMockMode(Boolean(cap.provider?.mock));
      }

      if (agentRes.ok) {
        const data = (await agentRes.json()) as { agents: AgentSummary[] };
        setAgents(data.agents);
        if (data.agents[0]) setSelectedAgent(data.agents[0]);
      }
      if (modelRes.ok) {
        const data = (await modelRes.json()) as { models: ModelSummary[] };
        setModels(data.models);
        const defaultModel = data.models.find((m) => m.id === "qwen3-4b-instruct-2507") ?? data.models[0];
        if (defaultModel) setSelectedModelId(defaultModel.id);
      }
      if (templateRes.ok) {
        const data = (await templateRes.json()) as { templates: TemplateSummary[] };
        setTemplates(data.templates);
      }
    })();
  }, []);

  useEffect(() => {
    if (!stickToBottomRef.current) return;
    liveRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, channelState]);

  const selectedModel = useMemo(
    () => models.find((m) => m.id === selectedModelId) ?? models[0],
    [models, selectedModelId],
  );

  const supportsThinking = selectedModel?.capabilities.thinking ?? false;
  const isGenerating = channelState === "queued" || channelState === "initializing" || channelState === "streaming";

  const selectAgent = useCallback((agent: AgentSummary) => {
    setSelectedAgent(agent);
    setPanel("chat");
    setMessages([]);
    setError(null);
    setChannelState("idle");
  }, []);

  const openTemplate = useCallback((template: TemplateSummary) => {
    setSelectedTemplate(template);
    setTemplateVars(
      Object.fromEntries(
        template.variables.map((v) => [v.key, v.defaultValue ?? (v.type === "boolean" ? false : "")]),
      ),
    );
    setPanel("templates");
  }, []);

  const handleMessagesScroll = () => {
    const el = messagesRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    stickToBottomRef.current = distanceFromBottom < 80;
  };

  const sendMessage = useCallback(async () => {
    if (!selectedAgent || !composer.trim()) return;
    setError(null);
    setLastDurationMs(null);
    setChannelState("initializing");
    stickToBottomRef.current = true;

    const userMessage: ChatMessage = { role: "user", content: composer.trim() };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setComposer("");

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    let assistant = "";
    let sawFirstToken = false;
    const started = Date.now();

    try {
      const res = await fetch("/api/ai/v1/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agentId: selectedAgent.id,
          agentVersion: selectedAgent.version,
          modelId: selectedModelId || undefined,
          messages: nextMessages,
          templateInvocation: selectedTemplate
            ? { templateId: selectedTemplate.id, templateVersion: selectedTemplate.version, variables: templateVars }
            : undefined,
          options: { thinking, stream: true },
        }),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        const err = (await res.json().catch(() => ({}))) as { error?: string; code?: string };
        if (err.code === "AI_QUEUE_FULL") {
          throw new Error("EID0LON channel queued — local inference core is at capacity. Try again shortly.");
        }
        if (err.code === "AI_MODEL_NOT_INSTALLED") {
          throw new Error("Selected model is offline or not installed on the local core.");
        }
        if (err.code === "AI_PROVIDER_UNAVAILABLE") {
          throw new Error("LOCAL CORE OFFLINE — intelligence provider unavailable.");
        }
        throw new Error(err.error ?? "Generation failed.");
      }

      setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.trim()) continue;
          const event = JSON.parse(line) as {
            type: string;
            content?: string;
            message?: string;
            code?: string;
            position?: number;
            meta?: { mock?: boolean };
            metrics?: { totalDurationMs?: number };
          };

          if (event.type === "meta" && event.meta?.mock) setMockMode(true);

          if (event.type === "queued") {
            setChannelState("queued");
          }

          if (event.type === "started" && !sawFirstToken) {
            setChannelState("initializing");
          }

          if (event.type === "token" && event.content) {
            if (!sawFirstToken) {
              sawFirstToken = true;
              setChannelState("streaming");
            }
            assistant += event.content;
            setMessages((prev) => {
              const copy = [...prev];
              copy[copy.length - 1] = { role: "assistant", content: assistant };
              return copy;
            });
          }

          if (event.type === "complete") {
            const duration = event.metrics?.totalDurationMs ?? Date.now() - started;
            setLastDurationMs(duration);
            setChannelState("complete");
          }

          if (event.type === "canceled") {
            setChannelState("canceled");
            return;
          }

          if (event.type === "error") {
            throw new Error(event.message ?? "Generation failed.");
          }
        }
      }

      if (!sawFirstToken) {
        setChannelState("complete");
      }
    } catch (err) {
      if ((err as Error).name === "AbortError") {
        setChannelState("canceled");
        return;
      }
      setError(err instanceof Error ? err.message : "Generation failed.");
      setChannelState("failed");
    }
  }, [composer, messages, selectedAgent, selectedModelId, selectedTemplate, templateVars, thinking]);

  const stopGeneration = () => {
    abortRef.current?.abort();
    setChannelState("canceled");
  };

  const applyTemplateToComposer = () => {
    if (!selectedTemplate) return;
    const lines = selectedTemplate.variables.map((v) => `${v.label}: ${String(templateVars[v.key] ?? "")}`);
    setTemplatePreview([`[Template: ${selectedTemplate.name}]`, ...lines].join("\n"));
    setComposer(`Use the active template context.\n\n${lines.join("\n")}`);
    setPanel("chat");
  };

  const providerLabel =
    providerHealth === "unavailable" && !mockMode ? "LOCAL CORE OFFLINE" : providerHealth;

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Underwatch Intelligence</p>
        <h1 className={styles.title}>EID0LON</h1>
        <p className={styles.subtitle}>Underwatch Synthetic Intelligence Terminal</p>
        <p className={`${styles.notice} mt-3`}>
          AI sessions may be processed by the selected model provider. Local models run on Hades Watch infrastructure.
          Do not place passwords, private keys, recovery codes, or Reliquary contents into AI conversations.
          Conversation history persistence is not yet enabled.
        </p>
      </header>

      <div className={styles.layout}>
        <aside className={styles.sidebar} aria-label="EID0LON navigation">
          <p className={styles.panelTitle}>Channel</p>
          <button type="button" className={`${styles.navButton} ${panel === "chat" ? styles.navButtonActive : ""}`} onClick={() => setPanel("chat")}>
            Conversation
          </button>
          <button type="button" className={`${styles.navButton} ${panel === "agents" ? styles.navButtonActive : ""}`} onClick={() => setPanel("agents")}>
            Agents
          </button>
          <button type="button" className={`${styles.navButton} ${panel === "templates" ? styles.navButtonActive : ""}`} onClick={() => setPanel("templates")}>
            Templates
          </button>

          <p className={`${styles.panelTitle} mt-2`}>Provider</p>
          <p className="text-xs text-muted-foreground">
            Status: {providerLabel}
            {mockMode ? <> <span className={styles.mockBadge}>Mock</span></> : null}
          </p>

          <p className={`${styles.panelTitle} mt-2`}>Quick Forge</p>
          <div className={styles.quickGrid}>
            <CommandButton onClick={() => selectAgent(agents.find((a) => a.slug === "general") ?? agents[0]!)}>General</CommandButton>
            <CommandButton
              onClick={() => {
                const t = templates.find((x) => x.slug === "mission-concept");
                if (t) openTemplate(t);
              }}
              disabled={!templates.some((t) => t.slug === "mission-concept")}
            >
              Mission
            </CommandButton>
            <CommandButton
              onClick={() => {
                const t = templates.find((x) => x.slug === "avatar-asset-prompt");
                if (t) openTemplate(t);
              }}
              disabled={!templates.some((t) => t.slug === "avatar-asset-prompt")}
            >
              Avatar
            </CommandButton>
            <CommandButton
              onClick={() => {
                const a =
                  agents.find((x) => x.id === "underwatch.xenobiologist.v2") ??
                  agents.find((x) => x.slug === "xenobiologist");
                if (a) selectAgent(a);
              }}
              disabled={!agents.some((a) => a.slug === "xenobiologist")}
            >
              Xenobiologist
            </CommandButton>
          </div>
        </aside>

        <section className={styles.main} aria-label="EID0LON workspace">
          <div className={styles.statusBar} aria-live="polite">
            Agent: {selectedAgent?.name ?? "—"} · Model: {selectedModel?.label ?? "—"} · State:{" "}
            {workflowStatus ?? STATUS_LABEL[channelState]}
            {lastDurationMs ? <> · Local model · {formatDuration(lastDurationMs)}</> : null}
          </div>

          {panel === "agents" ? (
            <div className="p-4 space-y-3">
              {agents.map((agent) => (
                <button key={agent.id} type="button" className={styles.navButton} onClick={() => selectAgent(agent)}>
                  <strong>
                    {agent.name}
                    {agent.version !== "1" ? ` v${agent.version}` : ""}
                  </strong>
                  <p className="mt-1 text-xs text-muted-foreground">{agent.shortDescription}</p>
                </button>
              ))}
            </div>
          ) : null}

          {panel === "templates" ? (
            <div className="p-4 space-y-4">
              {!selectedTemplate ? (
                templates.map((template) => (
                  <button key={template.id} type="button" className={styles.navButton} onClick={() => openTemplate(template)}>
                    <strong>{template.name}</strong>
                    <p className="mt-1 text-xs text-muted-foreground">{template.description}</p>
                  </button>
                ))
              ) : (
                <>
                  <h2 className="font-mono text-sm uppercase tracking-wide">{selectedTemplate.name}</h2>
                  <div className={styles.templateForm}>
                    {selectedTemplate.variables.map((variable) => (
                      <div key={variable.key} className={styles.field}>
                        <label htmlFor={`tpl-${variable.key}`}>
                          {variable.label}
                          {variable.required ? " *" : ""}
                          {variable.type === "textarea" ? (
                            <textarea
                              id={`tpl-${variable.key}`}
                              value={String(templateVars[variable.key] ?? "")}
                              onChange={(e) => setTemplateVars((prev) => ({ ...prev, [variable.key]: e.target.value }))}
                            />
                          ) : variable.type === "select" ? (
                            <select
                              id={`tpl-${variable.key}`}
                              value={String(templateVars[variable.key] ?? "")}
                              onChange={(e) => setTemplateVars((prev) => ({ ...prev, [variable.key]: e.target.value }))}
                            >
                              {(variable.options ?? []).map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                          ) : variable.type === "boolean" ? (
                            <input
                              id={`tpl-${variable.key}`}
                              type="checkbox"
                              checked={Boolean(templateVars[variable.key])}
                              onChange={(e) => setTemplateVars((prev) => ({ ...prev, [variable.key]: e.target.checked }))}
                            />
                          ) : (
                            <input
                              id={`tpl-${variable.key}`}
                              value={String(templateVars[variable.key] ?? "")}
                              onChange={(e) => setTemplateVars((prev) => ({ ...prev, [variable.key]: e.target.value }))}
                            />
                          )}
                        </label>
                      </div>
                    ))}
                  </div>
                  {templatePreview ? <pre className="text-xs whitespace-pre-wrap">{templatePreview}</pre> : null}
                  <div className={styles.toolbar}>
                    <CommandButton onClick={applyTemplateToComposer}>Load into composer</CommandButton>
                    <CommandButton onClick={() => setSelectedTemplate(null)}>Back</CommandButton>
                  </div>
                </>
              )}
            </div>
          ) : null}

          {panel === "chat" ? (
            <>
              {messages.length === 0 ? (
                <div className={styles.emptyState}>
                  <p>Select an Underwatch agent, invoke a field template, or open a direct synthetic-intelligence channel.</p>
                  {channelState === "queued" ? (
                    <p className="mt-2 text-sm">EID0LON channel queued — local inference core is processing another request.</p>
                  ) : null}
                  {channelState === "initializing" ? (
                    <p className="mt-2 text-sm">Waiting for first model token…</p>
                  ) : null}
                </div>
              ) : (
                <div
                  className={styles.messages}
                  role="log"
                  aria-live="polite"
                  ref={messagesRef}
                  onScroll={handleMessagesScroll}
                >
                  {messages.map((message, index) => (
                    <div
                      key={`${message.role}-${index}`}
                      className={message.role === "user" ? styles.messageUser : styles.messageAssistant}
                    >
                      {message.content}
                    </div>
                  ))}
                  {isGenerating && !messages[messages.length - 1]?.content ? (
                    <p className="text-xs text-muted-foreground">
                      {channelState === "queued"
                        ? "EID0LON channel queued — local inference core is processing another request."
                        : "Waiting for first model token…"}
                    </p>
                  ) : null}
                  <div ref={liveRef} />
                </div>
              )}

              <div className={styles.composer}>
                {selectedAgent?.id === "underwatch.xenobiologist.v2" ? (
                  <XenobiologyEidolonPanel
                    composer={composer}
                    modelId={selectedModelId}
                    onStatus={setWorkflowStatus}
                    onResetAssistant={() => {
                      setMessages((prev) => {
                        if (prev[prev.length - 1]?.role === "assistant" && !prev[prev.length - 1]?.content) {
                          return prev.slice(0, -1);
                        }
                        return [...prev, { role: "assistant", content: "" }];
                      });
                    }}
                    onAssistantDelta={(text) => {
                      setMessages((prev) => {
                        const copy = [...prev];
                        const last = copy[copy.length - 1];
                        if (last?.role === "assistant") copy[copy.length - 1] = { role: "assistant", content: text };
                        else copy.push({ role: "assistant", content: text });
                        return copy;
                      });
                    }}
                  />
                ) : null}
                <div className={styles.toolbar}>
                  <label className="text-xs">
                    Agent
                    <select
                      className={styles.select}
                      value={selectedAgent?.id ?? ""}
                      onChange={(e) => setSelectedAgent(agents.find((a) => a.id === e.target.value) ?? null)}
                      disabled={isGenerating}
                    >
                      {agents.map((agent) => (
                        <option key={agent.id} value={agent.id}>
                          {agent.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs">
                    Model
                    <select
                      className={styles.select}
                      value={selectedModelId}
                      onChange={(e) => setSelectedModelId(e.target.value)}
                      disabled={isGenerating}
                    >
                      {models.map((model) => (
                        <option key={model.id} value={model.id} disabled={model.available === false && !mockMode}>
                          {model.label}
                          {model.available === false && !mockMode ? " · OFFLINE" : ""}
                          {model.installed === false && mockMode ? "" : model.installed === false ? " · NOT INSTALLED" : ""}
                        </option>
                      ))}
                    </select>
                  </label>
                  {supportsThinking ? (
                    <label className="flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={thinking}
                        onChange={(e) => setThinking(e.target.checked)}
                        disabled={isGenerating}
                      />
                      Deep Reasoning (slower)
                    </label>
                  ) : null}
                  {isGenerating ? (
                    <CommandButton onClick={stopGeneration}>Stop</CommandButton>
                  ) : (
                    <CommandButton onClick={sendMessage} disabled={!composer.trim() || !selectedAgent}>
                      Send
                    </CommandButton>
                  )}
                </div>
                <p className="text-[10px] text-muted-foreground">
                  Model switching may add startup latency on the local core.
                </p>
                <textarea
                  className={styles.textarea}
                  aria-label="Message composer"
                  value={composer}
                  onChange={(e) => setComposer(e.target.value)}
                  placeholder="Enter a message for the selected agent..."
                  disabled={isGenerating}
                />
                {error ? (
                  <p className="text-sm text-amber-400" role="alert">
                    {error}
                  </p>
                ) : null}
                {providerHealth === "unavailable" && !mockMode ? (
                  <p className="text-sm text-muted-foreground">
                    LOCAL CORE OFFLINE. Configure Ollama on the server or enable mock mode for development.
                  </p>
                ) : null}
                <button type="button" className="text-[10px] text-muted-foreground underline" onClick={() => void refreshModels()}>
                  Refresh model availability
                </button>
              </div>
            </>
          ) : null}
        </section>
      </div>
    </div>
  );
}
