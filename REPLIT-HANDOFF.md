# Replit handoff before the Vercel move

Repository: `baldjc/attraction-by-video`, branch `main`.

This is a point-in-time inventory taken before the GitHub sync. Development and
production were inspected separately. No deployment was published, no data was
modified, and no application behavior was changed for this handoff.

**Security:** Environment and secret names are listed below, never their values.
Obtain required credentials through a secure transfer outside Git. This file is
not a credential export. Git does not transfer the database or Object Storage.

## 1. Secrets and environment variables

### Configured Replit secrets

The workspace reports these eight configured secret names:

| Name | Use |
| --- | --- |
| `DEFAULT_OBJECT_STORAGE_BUCKET_ID` | Default Object Storage bucket; used for this storage inventory and storage tooling. |
| `GITHUB_PERSONAL_ACCESS_TOKEN` | Repository administration/tooling; not read by the site application. |
| `PRIVATE_OBJECT_DIR` | Root used by the backend's object upload/entity routes. |
| `PUBLIC_OBJECT_SEARCH_PATHS` | Search roots used by the backend's public-object route. |
| `RESEND_API_KEY` | Backend email delivery for speaking inquiries. |
| `SESSION_SECRET` | Authorizes writes to the local admin site-config endpoint through `x-admin-token`. |
| `VITE_CLARITY_ID` | Build-time browser analytics identifier; browser-visible, despite being stored in Replit Secrets. |
| `YOUTUBE_API_KEY` | Backend YouTube channel lookup. |

`DATABASE_URL` is a separate Replit-managed runtime credential, described below;
it is not one of the eight user-configured secrets returned by the inventory.
Do not copy a Replit-managed database connection to another host without
confirming its reachability and access policy.

### Other names explicitly used by application code or project configuration

| Name | Use |
| --- | --- |
| `BASE_PATH` | Vite base path for the website and component-preview artifact. |
| `BASE_URL` | Vite-generated `import.meta.env.BASE_URL`, derived from its base-path setting; not a separately configured secret. |
| `CI` | Replit production post-build configuration. |
| `LOG_LEVEL` | Optional backend log-level override. |
| `NEXT_PUBLIC_GHL_ADVISOR_WEBHOOK` | Advisor registration webhook, embedded into the browser bundle by Vite configuration. It was not listed as a configured workspace secret/environment override in this inspection. |
| `NODE_ENV` | Backend logging/build/runtime behavior and development-only Vite plugins. |
| `PORT` | Backend listener and Vite development/preview port; supplied per service. |
| `REPL_ID` | Enables Replit-only Vite development plugins when applicable. |
| `npm_config_user_agent` | Root preinstall check enforcing pnpm. |

`VITE_CLARITY_ID` and `NEXT_PUBLIC_GHL_ADVISOR_WEBHOOK` must be available when
building if those integrations are required. Browser-bundled settings are public;
do not place privileged credentials in them.

### Runtime-managed database and platform names

Database/runtime names observed in the workspace include `DATABASE_URL`,
`PGDATABASE`, `PGHOST`, `PGPASSWORD`, `PGPORT`, `PGUSER`, and `REPLIT_DB_URL`.
The application explicitly passes `DATABASE_URL` to `pg`; the other names are
platform/library support, not separate application configuration requirements.

For completeness, the following additional environment names were present in the
workspace process. These are an inventory of Replit, shell, package-manager,
proxy, and operating-system support, **not a list to recreate on Vercel**.
No values are included:

```text
COLORTERM
CONNECTORS_HOSTNAME
CURL_CA_BUNDLE
DISPLAY
DOCKER_CONFIG
EDITOR
GH_ENTERPRISE_TOKEN
GH_HOST
GITLAB_HOST
GITLAB_TOKEN
GIT_ASKPASS
GIT_CONFIG_COUNT
GIT_CONFIG_GLOBAL
GIT_CONFIG_KEY_0
GIT_CONFIG_SYSTEM
GIT_CONFIG_VALUE_0
GIT_EDITOR
GIT_OPTIONAL_LOCKS
GIT_PAGER
GIT_SSL_CAINFO
GIT_TERMINAL_PROMPT
GLIBC_TUNABLES
GOPROXY
GOSUMDB
HISTCONTROL
HISTFILE
HISTFILESIZE
HISTSIZE
HOME
LANG
LD_AUDIT
LIBGL_DRIVERS_PATH
LOCALE_ARCHIVE
NIXPKGS_ALLOW_UNFREE
NIX_CONFIG
NIX_PATH
NIX_REMOTE
NODE_OPTIONS
NPM_CONFIG_REGISTRY
PAGER
PATH
PIP_INDEX_URL
PIP_TRUSTED_HOST
PROMPT_DIRTRIM
PUBLIC_OBJECT_SEARCH_PATHS
PWD
PYTHONPATH
PYTHONUSERBASE
PYTHON_LD_LIBRARY_PATH
REPLIT_AGENT_GIT_PROXY_GITCONFIG
REPLIT_ARTIFACT_ROUTER
REPLIT_ASKPASS_PID2_SESSION
REPLIT_BASHRC
REPLIT_CLI
REPLIT_CLUSTER
REPLIT_CONNECTORS_HOSTNAME
REPLIT_CONNECTOR_TOOLS_PATH
REPLIT_CONTAINER
REPLIT_DEV_DOMAIN
REPLIT_DOMAINS
REPLIT_ENVIRONMENT
REPLIT_EXPO_DEV_DOMAIN
REPLIT_GENERATED_SSL_CERT_DIR
REPLIT_GITHUB_CLI_PROXY
REPLIT_GIT_PROXY
REPLIT_GIT_PROXY_SOURCE_ORIGINS
REPLIT_HELIUM_ENABLED
REPLIT_HELIUM_USER_QUOTA_BYTES
REPLIT_LD_AUDIT
REPLIT_LD_LIBRARY_PATH
REPLIT_NIX_CHANNEL
REPLIT_NIX_PACKAGE_STORE_ROOT
REPLIT_PID1_NIX_BIN_DIR
REPLIT_PID1_VERSION
REPLIT_PID2
REPLIT_PLAYWRIGHT_CHROMIUM_EXECUTABLE
REPLIT_PROJECT_GIT_PROXY
REPLIT_PYTHONPATH
REPLIT_RIPPKGS_INDICES
REPLIT_RTLD_LOADER
REPLIT_RUN_PATH
REPLIT_SEMGREP_RUNTIME_PATH
REPLIT_SESSION
REPLIT_USER
REPLIT_USERID
REPLIT_USER_RUN
REPL_HOME
REPL_IDENTITY
REPL_IDENTITY_KEY
REPL_IN_MICROVM
REPL_LANGUAGE
REPL_ORG_ID
REPL_ORG_IS_ENTERPRISE
REPL_ORG_TYPE
REPL_OWNER
REPL_OWNER_ID
REPL_PUBKEYS
REPL_SLUG
REQUESTS_CA_BUNDLE
SHLVL
SSL_CERT_DIR
TERM
TZDIR
UV_PROJECT_ENVIRONMENT
XDG_CACHE_HOME
XDG_CONFIG_HOME
XDG_DATA_DIRS
XDG_DATA_HOME
YARN_NPM_REGISTRY_SERVER
YARN_REGISTRY
_
__EGL_VENDOR_LIBRARY_FILENAMES
npm_config_prefix
npm_config_registry
```

## 2. Database inventory

Exact `COUNT(*)` queries were run against every non-catalog base table returned
by `information_schema.tables`. Production queries were read-only and used
Replit's production replica; counts reflect that snapshot.

| Environment | Schema | Table | Rows |
| --- | --- | --- | ---: |
| Development | `public` | `site_config` | 1 |
| Production | `public` | `site_config` | 0 |
| Production | `_system` | `replit_database_migrations_v1` | 1 |

No other non-catalog base tables were returned in either environment. PostgreSQL's
internal catalog tables are excluded. The `_system` table is Replit migration
metadata, not site content; do not treat it as an application table to migrate.

### Current `site_config` contents

Production has **no rows**.

Development contains this single row, including its stored timestamp:

```json
{
  "key": "webinar",
  "value": {
    "date": "May 14th 2026",
    "link": "",
    "name": "5 YouTube Mistakes Keeping You Invisible to Your Best Clients",
    "time": "11:00 AM MST",
    "group": "",
    "price": "Absolutely FREE!",
    "offerLink": "",
    "replayLink": "",
    "bookingLink": "",
    "calendarLink": "",
    "spotsAvailable": true,
    "registrationOpen": true
  },
  "updated_at": "2026-03-31T02:17:20.624996"
}
```

This is the stored development value, not an instruction to replace live
webinar settings. The live endpoint normally obtains its settings upstream.

## 3. Object Storage inventory

The default bucket and the bucket roots referenced by `PUBLIC_OBJECT_SEARCH_PATHS`
and `PRIVATE_OBJECT_DIR` resolve to **one distinct bucket**. Its complete object
listing contained:

| Folder | Files excluding folder markers | Folder-marker objects | Bytes |
| --- | ---: | ---: | ---: |
| `public/` | 0 | 1 | 0 |
| **Total** | **0** | **1** | **0** |

There are no stored content files or other returned folders. The only object is
the zero-byte `public/` folder marker. Total storage size, including that marker,
is **0 bytes**. Bucket identifiers and configured root values are intentionally
not included.

Images and screenshots under repository directories such as
`artifacts/abv-landing/public/` and `attached_assets/` are Git/filesystem assets,
not Object Storage files.

## 4. Admin Video and current live-site dependencies

The active public deployment was verified at
`https://www.attractionbyvideo.com` and reports an autoscale deployment.
Its health, video-config, and site-config endpoints responded successfully
during inspection.

### Admin Video today

`artifacts/abv-landing/src/pages/AdminVideo.tsx` implements `/admin/video` only as
a client-side redirect to:

```text
https://members.attractionbyvideo.com/admin/settings
```

It no longer provides a local video editor or upload interface and does not
write video settings into this project's database or Object Storage. It sends
the administrator to the separate members site's settings interface.

### Video playback

- The frontend requests `/api/public/video-config`.
- `artifacts/api-server/src/routes/video-config.ts` proxies the separate members
  site's `/api/public/site-videos` endpoint.
- The proxy normalizes upstream localhost URLs to the public members domain and
  uses the audit video when a separate homepage video is absent.
- The live homepage and audit video-config values inspected both point to
  `vz-5a85d6ff-933.b-cdn.net` (Bunny CDN), not this project's Object Storage routes.
- This video-config route does not read the local database or Object Storage.

### Database: still a fallback dependency

**Yes, a local database read path remains in the live application's code.**
Webinar pages call `/api/public/site-config`. The backend first requests the
separate members site's `/api/public/site-config`; only if that upstream request
fails does it query this project's `site_config` row with key `webinar`, then
fall back to code defaults.

The current production table is empty, so it has no stored override to supply.
The successful live endpoint response alone does not prove a database query
occurred on that request. It must not be interpreted as showing the database
dependency has been removed.

Additionally, the backend imports `@workspace/db`, which requires `DATABASE_URL`
at startup even when the upstream settings service succeeds. The local
`POST /api/admin/site-config` route still writes fallback settings and is
protected by `SESSION_SECRET`.

### Object Storage: no current site-content dependency found

**No current frontend content reads from this project's Object Storage were
found.** Its bucket has no content files, and the inspected live video URLs use
Bunny CDN. Backend storage endpoints remain implemented:

```text
POST /api/storage/uploads/request-url
GET  /api/storage/public-objects/*
GET  /api/storage/objects/*
```

Those routes still depend on Replit's storage integration if used directly.
Their authentication uses a Replit-local sidecar and is not automatically
portable to Vercel. This inventory does not make claims about the separate
members project's own storage or database.

### Preserve the backend when moving

A static-only upload is not equivalent to the current site. Existing API routes
also handle video configuration, webinar settings, YouTube channel lookup, and
speaking-inquiry email. Preserve their routing and server-side behavior on the
new host. No Vercel handlers, rewrites, database changes, or storage replacements
were implemented during this sync.

## 5. Exact current production build and run configuration

Production commands are defined per artifact in
`artifacts/*/.replit-artifact/artifact.toml`. The root `.replit` config selects
the application router and autoscale target. The workspace declares Node.js 24
and uses pnpm with `pnpm-lock.yaml`.

The following are the checked-in production service commands; they are not the
development workflows or a newly tested Vercel deployment.

### Website: `artifacts/abv-landing`

Build from the repository root:

```sh
pnpm --filter @workspace/abv-landing run build
```

That package script runs:

```sh
vite build --config vite.config.ts
```

Production serves the generated directory:

```text
artifacts/abv-landing/dist/public
```

**Production run command: none.** The artifact is served as static files by
Replit, with `/*` rewritten to `/index.html`. The package's `serve` script
(`vite preview --config vite.config.ts --host 0.0.0.0`) exists but is **not**
the configured published run command.

### API: `artifacts/api-server`

Build from the repository root:

```sh
pnpm --filter @workspace/api-server run build
```

That package script runs:

```sh
node ./build.mjs
```

Published run command, from the repository root:

```sh
node --enable-source-maps artifacts/api-server/dist/index.mjs
```

The production build injects `NODE_ENV`; production runtime injects `NODE_ENV`
and `PORT`. Their configured values are omitted from this environment-name
inventory. The service is routed under `/api` and its startup health path is
`/api/healthz`.

### Global post-build hook

The root `.replit` file configures:

```sh
pnpm store prune
```

It injects the `CI` environment variable. This is a post-build hook, not the
website or API build command.

### Other artifact and root script

- `artifacts/mockup-sandbox` is the design/component-preview artifact. It has a
  development command but no configured production build or run command.
- Root `pnpm run build` runs type checks and recursive workspace builds. It is
  not the per-service published build command shown above.

## 6. GitHub handoff scope

At the initial fetch, GitHub main had no commits missing from local main;
local main was 82 commits ahead. The sync preserves that history and uses a
normal, non-force push. The handoff commit message is:

```text
Sync Replit to GitHub before Vercel move
```

Existing ignores for dependencies, generated outputs, caches, and Replit's
local tooling are preserved; ignored runtime files and secret stores are not
force-added. All non-ignored project changes are included. Credential-pattern
checks were performed on outgoing text history; this is not a guarantee that
all historical or image-embedded sensitive information can be detected.

This sync does not publish, change domains, remove the Replit deployment,
or migrate external members-site services.
