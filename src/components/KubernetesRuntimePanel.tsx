"use client";

import { Boxes, GitBranch, Network, Server } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

type RuntimeMetadata = {
  podName: string;
  podNamespace: string;
  nodeName: string;
  appVersion: string;
  isKubernetes: boolean;
};

const fallbackRuntime: RuntimeMetadata = {
  podName: "local-runtime",
  podNamespace: "local",
  nodeName: "local-node",
  appVersion: "0.1.0",
  isKubernetes: false
};

export function KubernetesRuntimePanel() {
  const [runtime, setRuntime] = useState<RuntimeMetadata>(fallbackRuntime);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  const loadRuntime = useCallback(async () => {
    try {
      const response = await fetch("/api/runtime", { cache: "no-store" });

      if (!response.ok) {
        throw new Error("Failed to load runtime metadata.");
      }

      const payload = (await response.json()) as { runtime: RuntimeMetadata };
      setRuntime(payload.runtime);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadRuntime();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadRuntime]);

  const runtimeCards = [
    {
      label: "Current pod",
      value: runtime.podName,
      icon: Server
    },
    {
      label: "Namespace",
      value: runtime.podNamespace,
      icon: Boxes
    },
    {
      label: "Node",
      value: runtime.nodeName,
      icon: Network
    },
    {
      label: "App version",
      value: runtime.appVersion,
      icon: GitBranch
    }
  ];

  return (
    <section className="runtime-panel" aria-labelledby="runtime-title">
      <div className="runtime-header">
        <div>
          <p className="eyebrow">Live cluster identity</p>
          <h2 id="runtime-title">Kubernetes Runtime</h2>
        </div>
        <span className="runtime-mode">
          {runtime.isKubernetes ? "Kubernetes pod" : "Local runtime"}
        </span>
      </div>

      <div className="runtime-card-grid">
        {runtimeCards.map(({ label, value, icon: Icon }) => (
          <div className="runtime-card" key={label}>
            <div className="runtime-card-icon" aria-hidden="true">
              <Icon size={18} />
            </div>
            <span>{label}</span>
            <strong>{status === "loading" ? "Loading..." : value}</strong>
          </div>
        ))}
      </div>

      <div className="runtime-explain-grid">
        <div className="runtime-note">
          <strong>Replicas</strong>
          <span>Scale the app and new requests can land on different Pods.</span>
        </div>
        <div className="runtime-note">
          <strong>Service routing</strong>
          <span>Kubernetes Services spread traffic across healthy app Pods.</span>
        </div>
      </div>

      {status === "error" ? (
        <p className="runtime-error">Runtime metadata is using safe fallback values.</p>
      ) : null}
    </section>
  );
}
