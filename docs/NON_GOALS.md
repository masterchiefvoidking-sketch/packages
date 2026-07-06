# Non-Goals

`packages` is deliberately narrow. The following are explicitly out of scope.

## Not a Package Manager

- Does not install dependencies
- Does not resolve dependency trees against registries
- Does not manage `node_modules`, virtual environments, or cargo caches
- Does not run `npm install`, `pip install`, or `cargo build`

## Not a Build System

- Does not compile TypeScript, bundle JavaScript, or build Docker images
- Does not produce artifacts
- Consumes build results from the `build` machine

## Not a Test Runner

- Does not execute tests
- Consumes test results from the `testing` machine

## Not a Deployment System

- Does not deploy packages to servers, containers, or cloud platforms
- Future `deployment` machine handles that

## Not a Release System

- Does not publish to registries
- Does not create GitHub Releases
- Does not tag repositories
- Future `releases` machine handles that

## Not a Registry or Artifact Host

- Does not store or serve package tarballs
- Does not proxy npm, PyPI, or crates.io
- Does not manage Docker image registries

## Not a Repository Manager

- Does not clone, fork, or manage git repositories
- Links to repositories via URL only
- `repositories` machine owns repository metadata

## Not a Security Scanner

- Does not run vulnerability scans
- Accepts vulnerability counts as input from `qualification`
- Does not maintain a CVE database

## Not a Documentation Generator

- Does not generate README files or changelogs
- Checks for their presence via context from `documentation`

## Not a UI or Server

- No web interface
- No REST API
- No cloud dependencies
- Library-only, consumed by other engineering tools
