---
title: "Ego-Lane Boundary Detection on CULane"
cover: /images/content/projects/culane/curvature-sweep.png
cover_alt: "Charts comparing lane-boundary accuracy and detection failures as road curvature increases."
summary: "A curved lane model gained 12.66 percentage points in Acc@5 over the baseline on 502 CULane images."
codeurl: "https://github.com/ductrongx/culane-ego-lane-detection"
redirect_from:
  - /portfolio/culane-ego-lane-detection/
---

This project studies whether combining lane-marking evidence with a curved pair of boundaries improves ego-lane detection from a front-facing camera.

[Source code and demo]({{ page.codeurl }})

## Method

Compare a straight-line baseline with a model that fits a pair of curved boundaries using lane-marking evidence. Both methods predict the left and right boundaries of the vehicle's current lane.

## Evaluation

The test set contains **502 CULane images** separated by source clip from the development set. Acc@5 measures the share of annotated boundary points that the model places within five horizontal pixels of the label.

| Method | Acc@5 |
| --- | ---: |
| Straight-line baseline | 52.47% |
| Curved-boundary model | **65.13%** |

The curved-boundary model improved by **12.66 percentage points** on this test set. The repository includes results broken down by road curvature and a side-by-side demo.
