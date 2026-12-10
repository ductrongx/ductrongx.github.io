---
summary: "Compare precision, recall, and F1 at three decision thresholds."
cover: /images/content/blog/choosing-a-classification-threshold/cover.jpg
cover_alt: "A laptop, notebooks, and printed charts on a desk."
title: "Choosing a classification threshold"
date: 2026-12-11 00:00:00 +0700
permalink: /blog/choosing-a-classification-threshold/
excerpt: "A worked example of how precision, recall, and the F1 score change as we adjust a classifier's decision threshold."
math: true
tags:
  - model evaluation
  - machine learning
---

A binary classifier gives each example a score. A **decision threshold** turns that score into an action. If we're flagging examples for manual review, lowering the threshold catches more positives and may also give reviewers more false alarms.

This sample uses **100 fictional validation examples**, including 20 positives, to show how that trade-off works.

## From scores to decisions

Let \\(s(x)\\) be the model score for example \\(x\\), and let \\(\tau\\) be the decision threshold. The classifier predicts a positive when the score meets or exceeds the threshold.

$$
\hat{y} =
\begin{cases}
1 & \text{if } s(x) \ge \tau, \\
0 & \text{otherwise.}
\end{cases}
$$

```mermaid
---
config:
  theme: base
  themeVariables:
    primaryColor: "#e5f2ed"
    primaryTextColor: "#173b32"
    primaryBorderColor: "#528275"
    lineColor: "#77948a"
    edgeLabelBackground: "#e5f2ed"
---
flowchart TD
    accTitle: How a score becomes a decision
    accDescr: Examples with scores at or above the threshold are flagged for review. All others stay unflagged.
    A["Validation example"] --> B["Model score"]
    B --> C{"At threshold or higher?"}
    C -->|Yes| D["Flag for review"]
    C -->|No| E["Leave unflagged"]
```

## Compare candidate thresholds

**Precision** answers how many flagged examples are actually positive. **Recall** answers how many of the actual positives we caught. Here, TP is the count of true positives, FP is false positives, and FN is false negatives.

$$
P = \frac{\mathrm{TP}}{\mathrm{TP} + \mathrm{FP}},
\qquad
R = \frac{\mathrm{TP}}{\mathrm{TP} + \mathrm{FN}}.
$$

| Cutoff | TP | FP | Precision | Recall | F1 |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 0.30 | 18 | 22 | 45.0% | 90.0% | 0.600 |
| 0.50 | 16 | 8 | 66.7% | 80.0% | **0.727** |
| 0.70 | 12 | 3 | 80.0% | 60.0% | 0.686 |

At 0.30, reviewers see 40 flags and catch 18 positives. At 0.70, they see 15 flags and catch 12. The stricter threshold reduces the review workload and misses six additional positives.

## Pick a threshold for the task

If precision and recall matter equally, the F1 score summarizes them using their harmonic mean.

$$
F_1 = \frac{2PR}{P + R}
    = \frac{2\,\mathrm{TP}}{2\,\mathrm{TP} + \mathrm{FP} + \mathrm{FN}}.
$$

```python
def f1_score(tp, fp, fn):
    total = 2 * tp + fp + fn
    return 2 * tp / total if total else 0.0


rows = [
    (0.30, 18, 22),
    (0.50, 16, 8),
    (0.70, 12, 3),
]
for threshold, tp, fp in rows:
    score = f1_score(tp, fp, fn=20 - tp)
    print(f"{threshold:.2f}: {score:.3f}")
```

Among these three candidates, **0.50** gives the highest F1. If reviewers could handle only 15 flags per batch, **0.70** would be the candidate that fits that constraint.

> Choose the threshold on validation data, then evaluate that fixed choice on a separate test set.
