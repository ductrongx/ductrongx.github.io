---
title: "Cloud Platform Automated Failover"
summary: "A multi-region Google Cloud deployment with health-based traffic failover and Cloud SQL replication, provisioned with Terraform."
codeurl: "https://github.com/ductrongx/Cloud-Platform-Automated-Failover"
---

From April to May 2026, I built a Google Cloud architecture designed to keep a containerized application available during a regional failure.

[View the source code]({{ page.codeurl }})

## Multi-region architecture

Cloud Run hosts the application across regions. Global Load Balancing uses health checks to route requests to a healthy region if the active deployment becomes unavailable. Cloud SQL replication supports database availability across regions.

## Infrastructure and monitoring

I used Terraform to provision the regional resources, replication, load balancing, health checks, failover routing, and monitoring. Defining these resources in code makes the deployment repeatable.
