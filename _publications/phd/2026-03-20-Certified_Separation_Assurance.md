---
venue_short: "DASC 2026"
venue_type: "conference"
title: "Runtime Safety Filtering for Learned Small UAS Separation Policies under GNSS Degradation"
collection: publications
layout: research-paper
paper: dasc
project: dasc
presentation: /talks/dasc-2026-runtime-safety-filtering
featured: true
thumb_figure: "runtime-safety"
figure: "/images/dasc/filter-architectures.png"
figure_caption: "Action filtering vs. observation filtering around a learned separation policy."
awards:
  - "3rd Best of Conference"
  - "Best in Track"
  - "Best in Session"
codeurl: # add the GitHub repository URL once released
feature_order: 2
tags: ["Separation Assurance", "Reinforcement Learning", "Robustness & Safety"]
authors: "**Alex Zongo**, Peng Wei"
abstract: >
  This study compares action filtering and observation filtering for learned small-UAS
  separation policies under adversarial GNSS degradation. Both approaches estimate a
  worst-case traffic state. In the reported experiments, observation filtering reduces
  near mid-air collisions by 90%, while action filtering provides negligible safety improvement.
tldr:
  - "Compares **action filtering** and **observation filtering** under GNSS degradation."
  - "Observation filtering reduces near mid-air collisions by **90% in the reported experiments**."
permalink: /publication/2026-dasc-runtime-safety-filtering
redirect_from:
  - /publication/2026-03-20-Certified_Separation_Assurance
excerpt: "Compares action and observation filtering for learned separation policies under GNSS degradation; observation filtering improves safety in the reported experiments."
date: 2026-03-20
venue: 'the Digital Avionics Systems Conference (DASC) 2026'
paperurl: #
preprinturl: 'https://arxiv.org/abs/2607.10014'
slidesurl: '/files/DASC.pdf'
bibtexurl: #
type: "accepted"
status_label: "Presented · proceedings forthcoming"
citation: 'Zongo, A., &amp; Wei, P. (2026). &quot;Runtime Safety Filtering for Learned Small UAS Separation Policies under GNSS Degradation.&quot; In <i>2026 AIAA DATC/IEEE 45th Digital Avionics Systems Conference (DASC)</i>, to appear. arXiv:2607.10014.'
bibtex: |
  @inproceedings{zongo2026runtime,
    title         = {Runtime Safety Filtering for Learned Small UAS Separation
                     Policies under GNSS Degradation},
    author        = {Alex Zongo and Peng Wei},
    booktitle     = {2026 AIAA DATC/IEEE 45th Digital Avionics Systems Conference (DASC)},
    year          = {2026},
    note          = {To appear},
    eprint        = {2607.10014},
    archivePrefix = {arXiv}
  }
---

This paper compares filtering a learned policy's actions with filtering its observations under GNSS degradation. Humbled and honored to have this work as **Best of the UAM/UAS Traffic Management and Separation Assurance session**, **Best of the Air traffic Management Track** and **3rd Best of Conference** paper awards at DASC 2026.

**Presented at DASC 2026.** [Presentation details]({{ '/talks/dasc-2026-runtime-safety-filtering' | relative_url }}).
