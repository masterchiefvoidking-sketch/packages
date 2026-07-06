# Decisions

Architecture and design decisions for the `packages` engineering machine.

## D-001: TypeScript-first

**Decision:** Implement in TypeScript with strict mode.

**Rationale:** The personal digital ecosystem is TypeScript-first. Strong typing ensures package models are well-defined and consumable by other TS machines.

## D-002: npm as first ecosystem

**Decision:** Fully model npm manifests; define placeholders for Python, Rust, Docker, GitHub Release, and static artifacts.

**Rationale:** npm is the primary ecosystem for the engineering toolchain. Other parsers can be added incrementally without changing core types.

## D-003: Immutable-friendly functions

**Decision:** All mutation functions (`addVersionToRecord`, `updatePackageStatus`) return new objects.

**Rationale:** Predictable data flow for downstream machines. Records can be safely passed between machines without side effects.

## D-004: External context for readiness

**Decision:** Publish readiness checks require context from other machines (build, testing, documentation).

**Rationale:** `packages` models and evaluates — it does not perform builds, tests, or file system scans. This preserves single responsibility.

## D-005: Simplified version range matching

**Decision:** Support caret, tilde, exact, gte, and wildcard ranges only.

**Rationale:** Full semver range resolution is complex and belongs in a dedicated resolver. The simplified model covers common npm patterns for compatibility reporting.

## D-006: Flat dependency graphs

**Decision:** `buildDependencyGraph` produces one-level graphs from root to direct dependencies.

**Rationale:** Transitive resolution requires registry access and is out of scope. Future work may add recursive graph building from lockfiles.

## D-007: No file I/O

**Decision:** All functions accept in-memory objects. No file reading or writing.

**Rationale:** Callers (CLI tools, other machines) handle I/O. The library remains pure and testable.

## D-008: ISO 8601 timestamps

**Decision:** All timestamps are ISO 8601 strings.

**Rationale:** Consistent with other engineering machines. No Date object serialization concerns across process boundaries.

## D-009: Generated IDs

**Decision:** Package record IDs are generated internally, not supplied by callers.

**Rationale:** Prevents ID collisions and ensures uniqueness within the machine.

## D-010: Library-only, no server

**Decision:** No HTTP server, no CLI, no UI.

**Rationale:** `packages` is a machine consumed by other tools. Interfaces (CLI, API) belong in `workbench` or `engineering`.

## D-011: Vitest for testing

**Decision:** Use Vitest as the test runner.

**Rationale:** Fast, native ESM support, consistent with ecosystem tooling choices.

## D-012: Validation returns issues, not throws

**Decision:** `validatePackageRecord` and `validatePackageManifest` return `ValidationResult` with issues array.

**Rationale:** Callers can inspect all issues at once rather than catching exceptions one at a time.
