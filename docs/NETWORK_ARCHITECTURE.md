# Network architecture

Three modes are planned:

- Local: compatible devices on an approved shared network.
- Direct: ICE/STUN negotiation with a connectivity check.
- Relay: authorized relay transport without provider confusion.

A coordination server cannot create Internet access. The provider supplies the upstream path and the receiver must independently verify connectivity before success is displayed.
