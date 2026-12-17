---
title: "Order of Volatility: What to Collect First and Why"
topic: DFIR
tags: [DFIR, Evidence Handling, Chain of Custody, Hashing]
summary: "A practical walkthrough of the order of volatility, how it shapes evidence collection, and how chain of custody and hashing keep that evidence defensible."
image: /assets/img/order-of-volatility-what-to-collect-first.svg
---

<div class="tldr" markdown="1">
**TL;DR:** Collect the data that disappears fastest first. Then document every handoff and hash everything, so the evidence still means something when someone challenges it.
</div>

## Why Order Matters

Digital evidence does not all live equally long. Some of it vanishes when a process ends or a machine loses power. If you image the disk first and only then think about memory, the most valuable artifacts may already be gone.

## The Order of Volatility

| Priority | Source | Typical lifetime |
|---|---|---|
| 1 | CPU registers and cache | Nanoseconds to milliseconds |
| 2 | Routing table, ARP cache, process table, kernel statistics | Seconds to minutes |
| 3 | Memory (RAM) | Until power loss or reboot |
| 4 | Temporary files and swap | Until cleared or overwritten |
| 5 | Disk | Persistent |
| 6 | Remote logging and monitoring data | Depends on retention policy |
| 7 | Physical configuration and network topology | Long-lived |
| 8 | Archival media | Years |

In practice the first two rows are rarely reachable on a live system, so most responders start with network state and memory, then move to disk.

## Chain of Custody

Collection is only half the job. For each item, record who collected it, when, from where, how it was stored, and every person who handled it afterward. A gap in that record gives an opponent a reason to question the evidence.

## Hash Everything

Compute a cryptographic hash (SHA-256 is a sound default) when you acquire an image, and again whenever it changes hands. Matching hashes show the data has not changed. Record the algorithm and the value in your notes.

```bash
sha256sum evidence.img > evidence.img.sha256
sha256sum -c evidence.img.sha256
```

## A Short Checklist

1. Decide what is volatile and prioritize it.
2. Acquire memory and network state before touching the disk.
3. Hash each acquisition and write the value down immediately.
4. Log every transfer in the chain of custody form.
5. Work from copies, never the original.

## Reporting

A forensic report should let another examiner repeat your steps. State the tools and versions, the hashes, the timeline of actions, and clearly separate findings from interpretation.
