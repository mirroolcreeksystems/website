# Mirrool Creek Systems Multi-Page Website v3

This package converts the earlier single-page demonstration into a multi-page static website suitable for GitHub Pages.

## Canonical deployment path

Repository:

`https://github.com/mirroolcreeksystems/website`

Current nested site folder:

`mirrool/`

Public base URL:

`https://mirroolcreeksystems.github.io/website/mirrool/`

The HTML deliberately uses the canonical base path `/website/mirrool/`.

## Site map

- `/mirrool/` - Home
- `/mirrool/systems/` - System catalogue
- `/mirrool/engines/` - Working browser engines
- `/mirrool/architecture/` - Interactive architecture
- `/mirrool/about/` - Brand and attribution
- `/mirrool/systems/dal/`
- `/mirrool/systems/temporal-engineering/`
- `/mirrool/systems/power-twin/`
- `/mirrool/systems/haim/`
- `/mirrool/systems/rsqs/`
- `/mirrool/systems/digital-dual/`

## Working engines

The Engines page includes:

1. DAL Decision Engine
2. Temporal State Engine
3. Provenance Ledger
4. Reachability Engine

The Temporal State Engine and Provenance Ledger persist demonstration data in browser `localStorage`. The ledger can also export JSON locally.

## Deployment

Upload the entire `mirrool` folder into the root of the `website` repository, replacing the previous `mirrool` folder.

GitHub Pages should remain:

- Source: Deploy from a branch
- Branch: `main`
- Folder: `/(root)`

Because the site itself is nested in the repository under `mirrool`, its public URL is:

`https://mirroolcreeksystems.github.io/website/mirrool/`

Do not add `tree/main` to a GitHub Pages URL.

## Technology

No package manager, framework, build step, external JavaScript library, external font, analytics service or remote image asset is required.

## Attribution

Copyright (c) Greg Adamson.

Intellectual property managed by Adamson IP Holding Trust.

Adamson Institute Pty Ltd is the authorised licensee and commercialisation entity.

Published under the Mirrool Creek Systems software and systems brand.
