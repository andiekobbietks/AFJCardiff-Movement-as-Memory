# Local development server security

The Vite development server binds to `0.0.0.0` so it can be reached from a local network when explicitly needed. It must retain Vite's default host validation.

Do not set `server.allowedHosts: true`. That disables the Host-header allowlist and can expose a developer's local dev server to DNS-rebinding attacks when a malicious page causes the browser to send requests to a local address.

If a trusted custom hostname is required for a specific development workflow, add only that exact hostname to Vite's `server.allowedHosts` list. Do not use a wildcard or globally disable the check. This is a development-server control; it does not change the static GitHub Pages deployment.
