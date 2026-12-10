---
title: "Observability & Log Monitoring System"
summary: "A real-time telemetry platform that handled bursts of 500 logs every two seconds, with anomaly detection, AI-assisted incident analysis, and alert deduplication."
codeurl: "https://github.com/ductrongx/log-monitoring-system"
---

I built this system as a Software Engineering Trainee in the Viettel Digital Talent Program from May to August 2026. It collects application logs and helps operators investigate incidents as they happen.

[View the source code]({{ page.codeurl }})

## Telemetry pipeline

The system uses Spring Boot and Kafka to ingest application logs, ClickHouse and PostgreSQL for storage, and Prometheus for monitoring. It handled bursts of **500 logs every two seconds**.

## Incident detection and alerts

Rule-based checks flag anomalies, and AI-assisted incident analysis helps operators investigate likely causes. Redis deduplicates repeated alerts, limiting delivery to about **one notification per minute when the same issue occurs 100 times in that minute**. Notifications are delivered in real time through WebSocket and Telegram.
