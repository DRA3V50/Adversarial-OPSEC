# Execution Instructions

## Requirements
- A local copy of this challenge package.
- Wireshark 4.x (required for the primary GUI workflow). Record the exact installed version in your report.
- TShark 4.x is optional and may be used as a command-line alternative where available.
- No internet connection is required.

## Integrity check
From the repository root, run the framework's evidence verification command after the package is present:

```powershell
aopsec verify-evidence challenges\BLUE-NET-001
```

On Ubuntu/Linux:

```bash
aopsec verify-evidence challenges/BLUE-NET-001
```

The package validator checks the manifest, declared evidence paths, file sizes, and SHA-256 digests. Do not edit evidence files; any modification invalidates their recorded hashes.

## Wireshark workflow
1. Open `evidence/pcap/edge-traffic.pcap` in Wireshark.
2. Confirm the capture's displayed time zone and use UTC when documenting timestamps.
3. Begin with the display filter `dns || ip.addr == 198.51.100.44 || tcp.port == 8080`.
4. Inspect the DNS query/response and identify the returned A record.
5. Follow the TCP stream for the `10.44.8.23` to `198.51.100.44:8080` session. Record only the relevant request/response facts.
6. Compare the observed flow with the DNS resolver and firewall CSV records.
7. Review the denied SMB firewall event separately. Do not assume it appears in the PCAP.

## Optional TShark workflow
If TShark is installed, the following read-only commands may assist: 

```powershell
tshark -r challenges\BLUE-NET-001\evidence\pcap\edge-traffic.pcap -Y "dns || ip.addr == 198.51.100.44 || tcp.port == 8080"
```

```bash
tshark -r challenges/BLUE-NET-001/evidence/pcap/edge-traffic.pcap -Y 'dns || ip.addr == 198.51.100.44 || tcp.port == 8080'
```

These commands read the supplied file only. They do not send network traffic.

## Analysis requirements
- Cite packet numbers and log record identifiers where practical.
- Use UTC consistently.
- Separate observations from inferences.
- Do not infer maliciousness, attribution, or data theft solely from a DNS answer, destination port, or HTTP POST.
- Note that the SMB deny event is present in firewall records but is not represented as a completed SMB connection in the supplied capture.
