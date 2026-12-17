---
title: "Argus: A Streaming Apache Log Analyzer for the Blue Team"
topic: Projects
tags: [Go, Apache, Log Analysis, Open Source]
summary: "Why I built Argus, an open-source Go CLI that parses Apache logs as a stream, handles UTF-16 and BOM files automatically, and lets analysts browse results interactively."
image: /assets/img/argus-streaming-apache-log-analyzer.svg
---

<div class="tldr" markdown="1">
**TL;DR:** Argus is an open-source Go command-line tool for Blue Team Apache log analysis. It streams logs instead of loading them whole, detects UTF-16 and BOM encodings on its own, colors the output, and has an interactive browse mode.
</div>

## The Problem

Web server logs are often the first evidence an analyst sees in an incident. They are also awkward to work with: files get large, exports from Windows hosts arrive as UTF-16, and `grep` alone does not give you structure. I wanted a single tool that opens a log, understands it, and gets out of the way.

## What Argus Does

- **Streaming parser.** Lines are read and parsed one at a time, so memory use stays flat even on very large files.
- **Automatic encoding detection.** UTF-16 and BOM-prefixed files are detected and decoded without extra flags.
- **Colorized output.** Status codes, methods and paths are visually separated so anomalies stand out when scanning.
- **Interactive browse mode.** Move through parsed entries in the terminal instead of re-running commands.

## Design Choices

### Stream first

Incident response rarely happens on a tidy laptop with spare RAM. A streaming design means the same tool works on a small sample and on a multi-gigabyte export.

### Fix encoding at the door

Silent encoding problems produce silent missed evidence. Detecting UTF-16 and BOM up front removes a whole class of "why does this look empty?" moments.

## Known Issue

<div class="callout" markdown="1">
**Open bug:** URLs that contain unencoded spaces are currently mis-parsed without any warning. Until this is fixed, treat entries with unusual request lines as suspect and verify them against the raw log.
</div>

Writing this down matters: a detection tool that fails quietly is worse than one that fails loudly, so the fix is high on the list.

## What Is Next

The immediate goal is correct handling of malformed request lines, with a visible warning when a line cannot be parsed. Contributions and issues are welcome on the project repository.
