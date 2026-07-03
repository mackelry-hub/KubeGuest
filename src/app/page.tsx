"use client";

import Link from "next/link";
import { Boxes } from "lucide-react";
import { useState } from "react";
import { GuestbookForm } from "@/components/GuestbookForm";
import { GuestbookList } from "@/components/GuestbookList";
import { KubernetesRuntimePanel } from "@/components/KubernetesRuntimePanel";

export default function HomePage() {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <main className="page-shell">
      <section className="hero" aria-labelledby="page-title">
        <div>
          <p className="eyebrow">Engineering Portfolio Series — Project 02 of 12</p>
          <h1 id="page-title">KubeGuest</h1>
          <p className="hero-copy">
            A small guestbook built to make Kubernetes fundamentals concrete:
            containers, services, configuration, persistence, probes, and a
            database-backed workload.
          </p>
          <Link className="learn-link" href="/learn">
            <Boxes size={18} aria-hidden="true" />
            Kubernetes learning guide
          </Link>
        </div>

        <aside className="cluster-panel" aria-label="Kubernetes deployment preview">
          <div className="cluster-title">
            <span>Cluster model</span>
            <span className="status-dot" aria-hidden="true" />
          </div>
          <div className="cluster-grid">
            <div className="node-row">
              <span className="node-label">Ingress</span>
              <div className="pod">HTTP traffic to app Service</div>
            </div>
            <div className="node-row">
              <span className="node-label">App pods</span>
              <div className="pod-strip">
                <div className="pod">Next.js pod</div>
                <div className="pod">Next.js pod</div>
              </div>
            </div>
            <div className="node-row">
              <span className="node-label">Data</span>
              <div className="pod database">PostgreSQL + PVC</div>
            </div>
          </div>
        </aside>
      </section>

      <KubernetesRuntimePanel />

      <section className="app-grid" aria-label="Guestbook application">
        <GuestbookForm onMessageCreated={() => setRefreshKey((key) => key + 1)} />
        <GuestbookList refreshKey={refreshKey} />
      </section>
    </main>
  );
}
