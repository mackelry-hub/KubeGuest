const concepts = [
  {
    title: "What Kubernetes is",
    body: "Kubernetes is a control plane for running containers across one or more machines. You describe the desired state, and Kubernetes keeps working to make the real cluster match it."
  },
  {
    title: "Why Kubernetes exists",
    body: "Containers made packaging easier, but teams still needed scheduling, health checks, scaling, rollouts, service discovery, and configuration. Kubernetes provides those primitives in a consistent API."
  },
  {
    title: "Pods",
    body: "A Pod is the smallest deployable unit. It usually wraps one application container, its network identity, and any volumes the container needs."
  },
  {
    title: "Deployments",
    body: "A Deployment manages a set of identical Pods. It creates ReplicaSets, replaces unhealthy Pods, and performs rolling updates when the Pod template changes."
  },
  {
    title: "Services",
    body: "A Service gives Pods a stable DNS name and virtual IP. The app connects to PostgreSQL through a Service instead of guessing which database Pod IP exists right now."
  },
  {
    title: "Ingress",
    body: "Ingress routes traffic from outside the cluster to internal Services. This project includes an Ingress for kubeguest.local so a browser can reach the app Service."
  },
  {
    title: "ConfigMaps",
    body: "ConfigMaps store non-secret configuration such as app names, feature flags, and environment labels. They let the same image run with different settings."
  },
  {
    title: "Secrets",
    body: "Secrets store sensitive values such as database passwords and connection strings. They are not a complete security system by themselves, but they keep secrets out of plain application code."
  },
  {
    title: "Downward API",
    body: "The Downward API lets a Pod learn safe facts about itself, such as its Pod name, namespace, and node. KubeGuest shows those values in the runtime panel and saves them with each message."
  },
  {
    title: "Volumes and persistent storage",
    body: "A PersistentVolumeClaim asks the cluster for durable storage. PostgreSQL mounts that storage so guestbook messages survive Pod restarts."
  },
  {
    title: "Cluster service communication",
    body: "Inside the cluster, the app uses the DNS name kubeguest-postgres to reach PostgreSQL. Kubernetes Services also route browser traffic across healthy app Pods."
  },
  {
    title: "Rolling deployments",
    body: "When the app Deployment changes image tags or configuration, Kubernetes gradually creates new Pods and removes old ones while keeping the Service stable."
  },
  {
    title: "Scaling",
    body: "The app Deployment can run multiple replicas because it is stateless. When scaled, different requests may be handled by different Pods. PostgreSQL is stateful, so scaling it requires replication, backups, failover, and stronger operational design."
  },
  {
    title: "Why databases are harder in Kubernetes",
    body: "Databases care about disk identity, consistency, backups, restore testing, and failover timing. A demo Deployment is useful for learning, but production teams often use managed databases or database operators."
  },
  {
    title: "Mapping to production",
    body: "This project mirrors production basics: a container image, an app Deployment, Services for discovery, Secrets for credentials, ConfigMaps for settings, probes for health, and persistent storage for state."
  }
];

export default function LearnPage() {
  return (
    <main className="page-shell">
      <section className="hero" aria-labelledby="learn-title">
        <div>
          <p className="eyebrow">Kubernetes fundamentals</p>
          <h1 id="learn-title">Learn by following the request.</h1>
          <p className="hero-copy">
            A guestbook message starts in the browser, moves through a Service-backed
            Next.js Deployment, and lands in PostgreSQL on persistent storage.
          </p>
        </div>
      </section>

      <div className="learn-grid">
        <aside className="learn-callout">
          <h2>This project in one path</h2>
          <ol className="architecture-list">
            <li>Browser sends a message to the app.</li>
            <li>Ingress forwards traffic to the app Service.</li>
            <li>The Service routes to a healthy app Pod.</li>
            <li>The API validates input and calls Prisma.</li>
            <li>Prisma writes to PostgreSQL through its Service.</li>
            <li>PostgreSQL stores data on a PVC-backed volume.</li>
          </ol>
        </aside>

        <section className="content-panel">
          <h2>Concept map</h2>
          <div className="concept-list">
            {concepts.map((concept) => (
              <section key={concept.title}>
                <h3>{concept.title}</h3>
                <p>{concept.body}</p>
              </section>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
