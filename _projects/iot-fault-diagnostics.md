---
title: "IoT Fault Diagnostic & Resolution Agent"
summary: "A real-time industrial IoT pipeline that detects anomalous sensor readings and uses a multi-agent system to assist root-cause analysis."
codeurl: "https://github.com/ductrongx/IoT-Fault-Diagnostic-Resolution-Agent"
redirect_from:
  - /portfolio/iot-fault-diagnostics/
---

This SEAL Hackathon Summer 2026 team project explores how a system can turn anomalous industrial sensor readings into a diagnosis that an operator can review.

[Source code and architecture]({{ page.codeurl }})

## Method

An ONNX model detects anomalies in streaming MQTT sensor data. A LangGraph supervisor coordinates agents that gather evidence, propose a likely cause, and draft a response.

## Operator workflow

The dashboard presents the original alert alongside the evidence and suggested actions. The operator can review the diagnosis and decide how to respond.
