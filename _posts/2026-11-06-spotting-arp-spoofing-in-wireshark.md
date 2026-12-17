---
title: "Spotting ARP Spoofing in Wireshark: Filters and Detection Logic"
topic: Network Analysis
tags: [ARP, Wireshark, Detection, Network Analysis]
summary: "How to recognize ARP spoofing in a packet capture using a handful of Wireshark display filters, plus the logic a defender can automate."
image: /assets/img/spotting-arp-spoofing-in-wireshark.svg
---

<div class="tldr" markdown="1">
**TL;DR:** ARP has no authentication, so any host on the segment can lie. In a capture, look for one IP claiming several MAC addresses, unsolicited replies, and a gateway whose MAC suddenly changes.
</div>

## Why ARP Is Easy to Abuse

ARP maps IP addresses to MAC addresses on a local network. Hosts accept replies even when they never asked, and they cache whatever they are told. An attacker who sends forged replies can place themselves between a victim and the gateway. This note covers detection from the defender's side.

## Useful Display Filters

| Filter | What it shows |
|---|---|
| `arp` | All ARP traffic |
| `arp.opcode == 2` | ARP replies only |
| `arp.isgratuitous` | Gratuitous ARP announcements |
| `arp.duplicate-address-detected` | Packets Wireshark flags as an IP seen with more than one MAC |

## What Suspicious Traffic Looks Like

- **Two MACs, one IP.** The same IP address appears in replies from different hardware addresses.
- **Reply floods.** Many replies with no matching requests, often repeated at short intervals to keep caches poisoned.
- **Gateway change.** The default gateway's MAC differs from earlier in the capture.
- **Odd gratuitous ARP.** Frequent announcements from a host that has no reason to send them.

## Triage Workflow

1. Apply `arp.duplicate-address-detected` and open the Expert Information window.
2. Identify the contested IP and list the MACs claiming it.
3. Check which MAC belongs to the real device using your asset inventory or switch port data.
4. Note the first and last timestamps of the conflicting replies for your timeline.

## Automatable Detection Logic

A simple monitor can keep a table of IP to MAC mappings and raise an alert when an existing mapping changes, especially for the gateway. Rate-limit alerts so a noisy network does not bury the real signal.

## Prevention

- Dynamic ARP Inspection on managed switches.
- Port security and DHCP snooping.
- Static ARP entries for critical hosts such as the gateway.
- Network segmentation to limit who shares a broadcast domain.
