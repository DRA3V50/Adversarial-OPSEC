# Scenario — Network Evidence Correlation

## Case
**Case ID:** NETA-2026-017  
**Organization:** Meridian Design Cooperative (fictional)  
**Endpoint:** ENG-WS-042  
**Endpoint address:** `10.44.8.23`  
**Resolver:** `10.44.8.10`  
**Evidence window:** 17 November 2026, 14:30–14:33 UTC

## Situation
The fictional security operations team received an alert concerning an outbound TCP session from ENG-WS-042 to `198.51.100.44` on destination port `8080`. The team supplied one packet capture and two related records: a DNS resolver export and a perimeter firewall export. The records are synthetic and were assembled for this exercise.

The firewall export also contains a denied outbound SMB attempt to `203.0.113.9` on port `445`. Determine what the supplied records establish about that event, and what they do not establish. Do not assume that all records describe one connection.

## Objectives
1. Establish the DNS resolution relevant to the flagged endpoint connection.
2. Reconstruct the packet-level sequence for the TCP session, including any visible application-layer information.
3. Correlate the PCAP observations with DNS and firewall records using time, addresses, ports, and identifiers.
4. Distinguish directly observed facts from hypotheses about purpose, authorization, or impact.
5. Produce a concise, evidence-referenced incident report with confidence and limitations.

## Questions to answer
- Which hostname is associated with `198.51.100.44` in the supplied DNS evidence?
- What protocol, source/destination ports, and application request are visible in the packet capture?
- Which firewall record corresponds most closely to that session? Explain the correlation.
- What does the denied SMB record show, and is a matching completed SMB session present in the supplied PCAP?
- Does the evidence prove malware, data theft, or unauthorized activity? Explain the limits of the evidence.

## Scope
All evidence is synthetic. Public documentation address ranges (`192.0.2.0/24`, `198.51.100.0/24`, and `203.0.113.0/24`) are used intentionally. Hostnames use the reserved `.example` suffix. Analyze only the distributed files. No DNS lookups, scans, connections, exploitation, or other interaction with external systems is required or permitted.
