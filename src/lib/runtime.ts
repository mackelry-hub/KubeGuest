const FALLBACK_RUNTIME = {
  podName: "local-runtime",
  podNamespace: "local",
  nodeName: "local-node",
  appVersion: "0.1.0"
} as const;

export type RuntimeMetadata = {
  podName: string;
  podNamespace: string;
  nodeName: string;
  appVersion: string;
  isKubernetes: boolean;
};

type RuntimeEnvironment = Record<string, string | undefined>;

function readRuntimeValue(
  environment: RuntimeEnvironment,
  key: keyof typeof FALLBACK_RUNTIME,
  envName: string
) {
  const value = environment[envName]?.trim();
  return value && value.length > 0 ? value : FALLBACK_RUNTIME[key];
}

export function getRuntimeMetadata(
  environment: RuntimeEnvironment = process.env
): RuntimeMetadata {
  const podName = readRuntimeValue(environment, "podName", "POD_NAME");
  const podNamespace = readRuntimeValue(
    environment,
    "podNamespace",
    "POD_NAMESPACE"
  );
  const nodeName = readRuntimeValue(environment, "nodeName", "NODE_NAME");
  const appVersion = readRuntimeValue(environment, "appVersion", "APP_VERSION");

  return {
    podName,
    podNamespace,
    nodeName,
    appVersion,
    isKubernetes: Boolean(
      environment.POD_NAME || environment.POD_NAMESPACE || environment.NODE_NAME
    )
  };
}

export function getMessageRuntimeFields(environment?: RuntimeEnvironment) {
  const runtime = getRuntimeMetadata(environment);

  return {
    handledByPod: runtime.podName,
    podNamespace: runtime.podNamespace,
    nodeName: runtime.nodeName,
    appVersion: runtime.appVersion
  };
}
