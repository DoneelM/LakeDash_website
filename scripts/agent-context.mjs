import { appAnnual, fabricAnnual, hostingEstimate, operatingHours, PRICING, usd } from '../src/cost-model.js';

const project = 'https://github.com/DoneelM/LakeDash';
const website = 'https://lakedash.dev/';
const websiteRepo = 'https://github.com/DoneelM/LakeDash_website';
const guide = (name) => `${project}/blob/main/docs/${name}.md`;
const number = new Intl.NumberFormat('en-US');

export function renderAgentContext(verifiedDate) {
  const dashboards = PRICING.defaultDashboards;
  const always = hostingEstimate(dashboards, 'always');
  const business = hostingEstimate(dashboards, 'business');
  const fabricChange = (from, to, basis) => usd(Math.abs(fabricAnnual(to, basis) - fabricAnnual(from, basis)));

  return `# LakeDash

LakeDash is an open-source framework for hosting multiple custom dashboards in one Databricks App. Each dashboard has its own folder in Git under src/dashboards/. Use one portal for a team and environment, or separate portals for departments that need independent deployment, sizing and access.

Project: ${project}
Showcase: ${website}
License: Apache 2.0

## Architecture and governance

- LakeDash is agent-first. AGENTS.md (imported by CLAUDE.md for Claude Code) gives every coding agent the same rules and one shared workflow, docs/DASHBOARD_WORKFLOW.md: establish the brief, discover the data, build the folder, then prove the work and open a pull request.
- A dashboard folder contains a dashboard.yml manifest, read-only SQL and an HTML view. Prove it with python scripts/check.py --static and python -m pytest -q (again with another PORTAL_ENV), then a local run. Every hosted number comes from SQL in the dashboard folder; preserve Genie’s Show code SQL from prototypes and reconcile the results. Agent-independent authoring is accepted (decision 0012), not proof of identical agent output.
- People keep the go-live: the data team records a review of the page and shared SQL (scripts/approve.py), and merges into develop, release and main deploy dev, test and prod through CI/CD, with an approval for prod. Agents never deploy, grant access or start apps themselves.
- By default, queries run as the signed-in viewer. Unity Catalog applies that viewer's grants, row filters and column masks at query time. LakeDash caches results separately per viewer and filter combination by default.
- A dataset can opt into app authorization. Unity Catalog applies the app service principal's grants and policies, and approved viewers may share the cached result. Viewer-specific policies do not govern the shared result. Use shared caching only when the permitted audience can see the same data.
- The freshness panel shows the underlying source tables, cache timing and known source changes. This signal can help users decide whether to rerun a query.
- Databricks Genie One MCP can help authors find approved data. In-app Ask Genie is an optional feature backed by a configured Genie Agent and uses viewer authorization: a button at the bottom right opens a docked side panel on wide screens (an overlay below 900px and full width below 640px). The dashboard's filters go with each question; this is separate from Genie One MCP authoring (decision 0022).
- Dashboard actions are built in and opt-in (decision 0026): an actions: block lets people set a status, owner and note per row. The app writes them to Lakebase (Postgres) as its service principal, records the person from their sign-in, and checks every action against the viewer's own query result. Dashboard datasets in Unity Catalog stay read-only. Deployed to dev, test and prod with separate Lakebase branches; a browser-initiated save was observed in dev only. Browser-initiated Lakebase writes on test and prod remain unverified.
- Query review (decision 0023) attributes statement history by lakedash_kind, lakedash_env and lakedash_dataset API tags first, then SQL comments and text; reports per-dataset performance by environment, including datasets with zero runs. Tags work even when statement text is masked; older untagged runs may need PII-authorized access.
- Usage logging (decision 0024) records page events and successful parameterized viewer dataset loads, including cache hits, with bound filter values after defaults. Data events are deduplicated per person, dashboard and filter set for 30 minutes. Warming, app-authorized datasets, unparameterized datasets, draft snapshots and failed/refused loads are excluded. The optional usage table needs a detail STRING column; restrict access because filter values can be sensitive.
- App Python dependencies are locked to exact versions with hashes in src/requirements.txt, including the web server, from src/requirements.in; dev tools are pinned separately in requirements-dev.txt. The dependency audit runs pip-audit weekly, on demand and on PRs changing dependency inputs (decision 0027). SECURITY.md defines private reporting and response targets; owner-controlled settings must be enabled separately. CHANGELOG.md and annotated tags on main define releases after human review of the prod deploy; this does not claim v1.0.0 has been tagged. The audit does not cover all pre-installed runtime packages or guarantee a vulnerability-free deployment.

## LakeDash or Databricks AI/BI dashboards

- Choose AI/BI dashboards when analysts build and change dashboards themselves in the workspace without code, the built-in charts, tables and filters answer the question, and you want nothing to deploy and no app to run.
- Choose LakeDash when the design matters (any layout, custom d3 charts, your brand and dark mode), the page needs its own interactions, many dashboards should share one branded portal, agents build and people review the page and SQL in pull requests, or a Power BI report is being replaced with reconciled numbers.
- The trade-off: someone writes and reviews code, and a Databricks App runs while people use it. Both can query the same Unity Catalog data.

## Worked cost example

The project began when a Fabric capacity upgrade from F128 to F256 was needed and the reporting source data was already in Databricks. Hosting each report in its own Databricks App would add an app cost for every report.

Azure Australia East public list-price snapshot, ${verifiedDate} (NZ date). Amounts are annual USD estimates before tax.

| Fabric scenario | Pay as you go | One-year reservation |
| --- | ---: | ---: |
| F128 to F256 (additional capacity cost) | ${fabricChange(128, 256, 'payg')} | ${fabricChange(128, 256, 'reserved')} |
| F128 to F64 (potential capacity savings) | ${fabricChange(128, 64, 'payg')} | ${fabricChange(128, 64, 'reserved')} |

The pilot has since moved its most capacity-hungry Power BI dataset to LakeDash, and most new reports now start there. That puts F64 within reach, but the capacity has not been reduced yet. Verify that the remaining Fabric workload fits before counting the savings.

| ${dashboards}-dashboard hosting scenario | 24/7 | Weekdays 08:00–18:00 |
| --- | ---: | ---: |
| ${dashboards} separate Medium apps | ${usd(always.separateAnnual)} | ${usd(business.separateAnnual)} |
| One shared Medium app | ${usd(always.sharedAnnual)} | ${usd(business.sharedAnnual)} |
| Four Medium department apps | ${usd(appAnnual('medium', 4))} | ${usd(appAnnual('medium', 4, 'business'))} |

Weekday scheduling models ${number.format(operatingHours('business'))} running hours per year. The shared-app example assumes the workload fits one Medium instance. Existing warehouse spend stays common to both scenarios. Budget for differences in query use, app warm-up and job execution.

[Pricing sources and assumptions](${websiteRepo}/blob/main/docs/COSTS_AND_GOVERNANCE.md) · [Interactive calculator](${website}#costs)

## Evaluate or build

- [Feature overview](${website}features/) and [how each feature works](${website}features/how-it-works/)
- [Project README and quickstart](${project}#quickstart-about-10-minutes)
- [Agent instructions (AGENTS.md)](${project}/blob/main/AGENTS.md) and [the shared workflow](${guide('DASHBOARD_WORKFLOW')})
- [Dashboard authoring contract](${guide('AUTHORING')})
- [Business users and Genie One](${guide('BUSINESS_AUTHORS')})
- [Power BI migration and metric reconciliation](${guide('MIGRATION')})
- [Access, caching and operations](${guide('OPERATIONS')})

For a Power BI migration, start with one report, document its metrics and filters, and reconcile the output with the original. Review and provision any Unity Catalog metric views or Genie Agents separately. LakeDash hosts the resulting dashboard folders. The sample gallery uses example data.
`;
}
