"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CommandButton } from "@/components/terminal/CommandButton";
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
  capabilities: { thinking: boolean };
  defaults: { thinking?: boolean };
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

type Panel = "chat" | "agents" | "templates";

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
  const [status, setStatus] = useState<string>("idle");
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const liveRef = useRef<HTMLDivElement | null>(null);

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
        if (data.models[0]) setSelectedModelId(data.models[0].id);
      }
      if (templateRes.ok) {
        const data = (await templateRes.json()) as { templates: TemplateSummary[] };
        setTemplates(data.templates);
      }
    })();
  }, []);

  useEffect(() => {
    liveRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, status]);

  const selectedModel = useMemo(
    () => models.find((m) => m.id === selectedModelId) ?? models[0],
    [models, selectedModelId],
  );

  const supportsThinking = selectedModel?.capabilities.thinking ?? false;

  const selectAgent = useCallback((agent: AgentSummary) => {
    setSelectedAgent(agent);
    setPanel("chat");
    setMessages([]);
    setError(null);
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

  const sendMessage = useCallback(async () => {
    if (!selectedAgent || !composer.trim()) return;
    setError(null);
    setStatus("generating");

    const userMessage: ChatMessage = { role: "user", content: composer.trim() };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setComposer("");

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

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
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(err.error ?? "Generation failed.");
      }

      let assistant = "";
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
          const event = JSON.parse(line) as { type: string; content?: string; meta?: { mock?: boolean } };
          if (event.type === "token" && event.content) {
            assistant += event.content;
            setMessages((prev) => {
              const copy = [...prev];
              copy[copy.length - 1] = { role: "assistant", content: assistant };
              return copy;
            });
          }
          if (event.type === "meta" && event.meta?.mock) setMockMode(true);
        }
      }

      setStatus("complete");
    } catch (err) {
      if ((err as Error).name === "AbortError") {
        setStatus("canceled");
        return;
      }
      setError(err instanceof Error ? err.message : "Generation failed.");
      setStatus("failed");
    }
  }, [composer, messages, selectedAgent, selectedModelId, selectedTemplate, templateVars, thinking]);

  const stopGeneration = () => {
    abortRef.current?.abort();
    setStatus("canceled");
  };

  const applyTemplateToComposer = () => {
    if (!selectedTemplate) return;
    const lines = selectedTemplate.variables.map((v) => `${v.label}: ${String(templateVars[v.key] ?? "")}`);
    setTemplatePreview([`[Template: ${selectedTemplate.name}]`, ...lines].join("\n"));
    setComposer(`Use the active template context.\n\n${lines.join("\n")}`);
    setPanel("chat");
  };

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
            Status: {providerHealth}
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
                const a = agents.find((x) => x.slug === "xenobiologist");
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
            Agent: {selectedAgent?.name ?? "—"} · Model: {selectedModel?.label ?? "—"} · State: {status}
          </div>

          {panel === "agents" ? (
            <div className="p-4 space-y-3">
              {agents.map((agent) => (
                <button key={agent.id} type="button" className={styles.navButton} onClick={() => selectAgent(agent)}>
                  <strong>{agent.name}</strong>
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
                </div>
              ) : (
                <div className={styles.messages} role="log" aria-live="polite">
                  {messages.map((message, index) => (
                    <div
                      key={`${message.role}-${index}`}
                      className={message.role === "user" ? styles.messageUser : styles.messageAssistant}
                    >
                      {message.content}
                    </div>
                  ))}
                  <div ref={liveRef} />
                </div>
              )}

              <div className={styles.composer}>
                <div className={styles.toolbar}>
                  <label className="text-xs">
                    Agent
                    <select
                      className={styles.select}
                      value={selectedAgent?.id ?? ""}
                      onChange={(e) => setSelectedAgent(agents.find((a) => a.id === e.target.value) ?? null)}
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
                    <select className={styles.select} value={selectedModelId} onChange={(e) => setSelectedModelId(e.target.value)}>
                      {models.map((model) => (
                        <option key={model.id} value={model.id}>
                          {model.label} · {model.tier}
                        </option>
                      ))}
                    </select>
                  </label>
                  {supportsThinking ? (
                    <label className="flex items-center gap-2 text-xs">
                      <input type="checkbox" checked={thinking} onChange={(e) => setThinking(e.target.checked)} />
                      Deep reasoning (slower)
                    </label>
                  ) : null}
                  {status === "generating" ? (
                    <CommandButton onClick={stopGeneration}>Stop</CommandButton>
                  ) : (
                    <CommandButton onClick={sendMessage} disabled={!composer.trim() || !selectedAgent}>
                      Send
                    </CommandButton>
                  )}
                </div>
                <textarea
                  className={styles.textarea}
                  aria-label="Message composer"
                  value={composer}
                  onChange={(e) => setComposer(e.target.value)}
                  placeholder="Enter a message for the selected agent..."
                />
                {error ? (
                  <p className="text-sm text-amber-400" role="alert">
                    {error}
                  </p>
                ) : null}
                {providerHealth === "unavailable" && !mockMode ? (
                  <p className="text-sm text-muted-foreground">
                    Intelligence provider unavailable. Configure Ollama on the server or enable mock mode for development.
                  </p>
                ) : null}
              </div>
            </>
          ) : null}
        </section>
      </div>
    </div>
  );
}
