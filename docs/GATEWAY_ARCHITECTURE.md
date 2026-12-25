# Gateway architecture

A real gateway will authenticate authorized sessions, isolate receiver traffic, enforce limits, block private-LAN destinations, and record aggregate usage. Android `VpnService` alone is not a gateway: forwarding support must be implemented and tested separately.

No gateway forwarding is implemented in the current Phase 1 foundation.
