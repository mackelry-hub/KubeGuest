import { describe, expect, it } from "vitest";
import { getMessageRuntimeFields, getRuntimeMetadata } from "@/lib/runtime";

describe("runtime metadata", () => {
  it("returns safe fallback values outside Kubernetes", () => {
    expect(getRuntimeMetadata({})).toEqual({
      podName: "local-runtime",
      podNamespace: "local",
      nodeName: "local-node",
      appVersion: "0.1.0",
      isKubernetes: false
    });
  });

  it("reads Kubernetes Downward API values when present", () => {
    expect(
      getRuntimeMetadata({
        POD_NAME: "kubeguest-app-7d9f8c9b6f-x2abc",
        POD_NAMESPACE: "kubeguest",
        NODE_NAME: "minikube",
        APP_VERSION: "0.1.0"
      })
    ).toEqual({
      podName: "kubeguest-app-7d9f8c9b6f-x2abc",
      podNamespace: "kubeguest",
      nodeName: "minikube",
      appVersion: "0.1.0",
      isKubernetes: true
    });
  });

  it("maps runtime metadata to message fields", () => {
    expect(
      getMessageRuntimeFields({
        POD_NAME: "pod-a",
        POD_NAMESPACE: "namespace-a",
        NODE_NAME: "node-a",
        APP_VERSION: "2026.07.03"
      })
    ).toEqual({
      handledByPod: "pod-a",
      podNamespace: "namespace-a",
      nodeName: "node-a",
      appVersion: "2026.07.03"
    });
  });
});
