# How Zero-AR works

An AI job can outlast a model session. A person may add evidence, another may
approve an action, and the process may stop. Zero-AR keeps that work in one
run, with its history and current position intact. The agent calls the
selected models and tools within declared limits. A result receives the
status *verified* only when its named checks pass.

> This page describes the Zero-AR version 0.8.1 release candidate. Publication
> is a separate release step. It uses controlled English based
> on ASD-STE100, but it is not certified ASD-STE100. Commands and field names
> are in a monospace font.

## Terms

These words have specific meanings on this page.

| Term | Meaning |
|---|---|
| Run | One piece of work toward one goal, from its start to its result. A run continues across restarts, waits and changes of model or person. |
| Goal | The work that a run must do. An open goal has no task contract, so the agent writes its own plan and checks. |
| Accountable owner | The named person responsible for a run and its result. Publishing an agent does not by itself make someone its owner. |
| Task contract | Optional acceptance rules chosen by the accountable owner. Each rule names the check that decides it. |
| Budget | The limits of a run: model tokens, tool calls, bytes, compute time, human attention and model turns. |
| Work item | One part of a run's work. An application supplies the items for a contract run; an open-goal agent lists them in its plan. |
| Validator | A check that examines a result against a declared rule. |
| Effect | A change to an outside system, for example a sent message or a changed record. |
| Grant | A permission from a named approver. It lets one agent do one operation on one target until a stated time. |
| Receipt | The answer of an outside system that shows what happened to a sent effect. A proposal that was never sent has no receipt. |
| Workspace | A container for one run. It has a shell, files that stay for the full run, and a list of the network hosts it can reach. |
| Rebuild | Recreate the current state of a run from its history, without calling a model or tool again. |
| Replay | Start a new, linked run from the saved inputs of an earlier run. A replay calls models again, and effects are disabled in it. |
| Verified | The status of a result that passed its named checks. The status does not mean that the result is true in all conditions. |

## Where Zero-AR operates

Zero-AR has two deployments. The `zeroar` commands and the API are the same
for both.

| Deployment | For | Data store |
|---|---|---|
| Local Lite | One owner on one machine | SQLite |
| Full Cell | A hosted service with many tenants | PostgreSQL |

In each deployment, the W0 Kernel runs the work, the Quality Plane decides
whether the work is verified, and the optional Effect Plane holds the
authority to change outside systems.

## What version 0.8.1 includes

| Capability | What it does | Condition |
|---|---|---|
| Recovery without a person | After a restart, work in progress continues without an operator command. | A run that a person paused, or that waits for a person, continues to wait. |
| Open goals | An agent can write a plan, name its checks, do the work, repair it and propose completion without an owner task contract. | Zero-AR, not the agent, decides whether the named checks passed. A result with no plan cannot be verified: Zero-AR asks for a plan once, and a second proposal without one ends unverified. |
| Workspace commands | `workspace.exec` runs commands in a container that belongs to the run. Its files stay for the full run. | The operator must configure a digest-pinned workspace image and Docker host capacity. |
| Reversible effect dispatch | A configured HTTP target can receive a reversible change under an active grant. Zero-AR reports the change as done only when the target gives a definite answer. | The target, the change, its reversal and the grants must all match. |
| Pause and budget addition | A person can pause a run and add budget to it. | Work in progress finishes before the pause. Resume is a separate command. |
| Fork with working state | A fork starts a new run that keeps the plan and the last saved workspace files. | Plan items start again in the new run. Files changed after the last save are not in the fork. Grants and credentials do not transfer. |
| Images to models | An admitted image or workspace screenshot goes to a model that accepts images. Other models receive a text note. | The number, size and cost of images stay within limits. |
| Browser workspace | A Chromium workspace gives the agent a `web` command in a real browser. | The browser image is a separate artifact. The operator must build it, publish it, pin its digest and configure it. |
| Large sources | An agent can work with sources that are too large for one model call, and it can open the exact passage that it needs. | The published agent must name a context policy. |
| Portable run bundles | An auditor can export a run and rebuild its current state without the server, its database or new model calls. | Protected workspace, memory and publication state needs separate authority to transfer. |
| Controlled continuation | A compatible destination can import a run and continue it one time. | The destination decides whether it is compatible. Import authority and resume authority are both necessary. |
| Operator validators and questions | A Full Cell can run the validators of an operator outside the runtime. A validator can ask a person a question about one item during the work. | The publication names the validators. It does not upload validator code. |
| Web search and page fetch | `web.search` sends up to three queries to one search provider at the same time. `web.fetch` reads one page and keeps it as a Markdown artifact that expires. | Local Lite needs a configured provider and its key, from the Keychain or an environment variable. A hosted tenant needs a configured `web_search` block. The run history keeps no query text and no page text. |
| Handoff between cells | A suspended run can move to a second Full Cell that shares nothing with the first. The first cell signs the run over to one named cell and stops it, and only that cell continues it, once. | The source signs for one destination, which checks its key and the receipts it receives. A plain export or Local Lite cannot take over committed outside actions. |
| Waiting for replies and decisions | A run that acts through an effect target can wait for a reply at no cost, and a reply that a product posts to the run wakes it. While an action waits for a person's decision, the run continues with work that does not depend on it. The agent reads what became of each action before its next step. | A decision window withdraws an action that no person decides. The window is 72 hours unless the operator sets another, and never extends past the grant. |
| Attachments | `document.extract` reads a PDF, JPEG or PNG file of the run, such as an attachment on a reply, with the extractor that the run pins. The checks of the run read the pages it extracted. | The run needs a source binding that pins the extractor. |
| Actions through your application | A Full Cell sends the actions of an agent to HTTPS endpoints that your application implements. Each action goes out one time, under a grant, an approval of that exact action, or a follow-up that an approver allowed. When an answer does not say what occurred, Zero-AR asks the endpoint before it sends the action again. | Each endpoint must pass `zeroar target check`, and the tenant must be configured to send actions. Signed calls are the default. An existing bearer endpoint must be selected explicitly. Local Lite records proposed actions and sends none. |
| Follow-ups | An approver can approve one action and, in the same decision, allow later actions of the same type in the same run. The agent can then answer the next reply without a new approval. | The follow-up names the endpoint, the operation, the permitted values, a number of uses and an end time that is not after the approval. |
| Budgets before tool work | Every tool call reserves its time, returned data and declared costs before it runs. A call that cannot be funded makes no outside request. | Work, checks and human review each need their declared headroom. |
| Recovery after faults | Work retries temporary provider and preparation faults. After a restart, Zero-AR checks jobs that were already in progress. | Attempts are bounded. A change whose outcome is unknown is not automatically sent again. |
| Sub-runs | An agent can delegate part of its objective. Its sub-runs use tools and budget the parent already holds, and receive its steer, redirect and cancel instructions. | A sub-run gains no new permission. The parent waits for its findings without keeping a worker busy. |
| Skills | Agents find skills by name and summary, then read the text they need. They see when a skill expired or did not fit, and checks can read the same pinned text. | Policy skills have a fixed share of the window. Large entries get a warning when published. |
| Concurrent reads | Up to eight consecutive read-only calls can run together. Results return to the correct call, including after cancellation or restart. | Every call needs its own budget. Changes and control instructions remain ordered. |
| Knowledge without an index | Agents search up to 20,000 documents in each source by literal words, with ranked results continued across calls. They open bounded passages and reuse unchanged document text. | Sources remain read-only. Retention and access limits still apply. Passages cited for an open item remain available until it verifies. |
| Several Full Cells | Several cells can serve one shared database, with one cell changing a run at a time. A follower receives durable events on its next stream heartbeat. | A decision sent while another cell holds the run returns HTTP 409 to retry. Participant credentials are not forwarded between cells. |
| Reversal of verified work | A person can record that verified work was wrong after the run ended, for the whole run or for named items. The history keeps both what the checks found and what the person found. | Only a run that finished verified can be reversed. The person needs permission to reverse work. A reversal cannot be withdrawn. |
| Network limits per run | Each new run can reach only the hosts of its own model, its fallback models and its tools. A call to another host is refused before it costs anything. | Actions through your application and the cell's own storage use the deployment's settings. A copy or sub-run of a run cannot reach more than that run. |
| Learning from verified work | People review the work of runs, record usage rights and export the reviewed work of verified runs as a training dataset. | Only runs that finished verified, and were not reversed or erased, export. Only explicit reviews give training targets. Each step needs its own permission. |
| Specialist training and release | A training request reserves its cost cap from a dollar limit before Zero-AR calls the trainer you registered. A model trained outside Zero-AR comes back as a release package, and only the task owner approves it after it passes a frozen evaluation. | Zero-AR does not train models. Every training cost it shows is the trainer's own report. |
| Reuse of a verified decision | A new run can be verified from the decision of an earlier verified run without a model call. | This works only for one item with no tools, actions, sources, memory or human input, and with fixed checks that run without network access. |
| Imports across 1.x | A run exported by 0.6.0 or a later release imports with the same status and result, and without model calls, tools or actions. | Continuing an imported run is not promised. |
| Files written by the agent | An agent can write files and finish a run with a summary and a named list of output files. The result says how much of each file the checks examined. | The agent must opt in. Files are text, Markdown, CSV, HTML, SVG or JSON, up to 5 MB each. Every file is a download, and HTML and SVG are not shown as pages. |
| Tenant changes while a cell serves | A Full Cell adds, suspends and removes a tenant when the operator edits its configuration file and sends a signal. Other tenants continue to get answers. | A new tenant that needs a signing key, or a provider key the cell did not load at start, needs a restart. |
| Model lists from providers | An operator can ask a connected OpenAI, Anthropic or OpenRouter account which models it offers, and prepare a file with the selected models. | A Full Cell with a provider connection. A listed model stays unavailable to runs until an operator records and enables it. OpenAI does not state token limits, so the operator supplies them. |

## Who uses Zero-AR

Seven types of person use Zero-AR. Most end users never see it. They use a
product, and the product uses Zero-AR.

| Person | What they do | Surface |
|---|---|---|
| End user | Uses the product that contains the agent. | The product |
| Agent developer | Defines an agent and publishes it for hosted use. | `zeroar publish` and the TypeScript SDK |
| Application developer | Starts runs from a product and reads the results. | The client, the HTTP API or the MCP server |
| Operator | Watches runs. Steers, pauses, redirects, answers and cancels them, adds budget, and forks a run. | The `zeroar` CLI and the operator routes |
| Approver | Approves or refuses one exact effect. | The effect decision route |
| Auditor | Exports or imports a run and rebuilds its state without doing the work again. Can start a separate replay for comparison, which calls models again. Reads records, receipts and check results. | `zeroar export`, `import`, `records` and `replay` |
| Platform administrator | Deploys Zero-AR. Sets the tenants, providers, grants, workspace image and limits. | The deployment configuration |

The accountable owner is a person named on the run, not another product
surface. An agent developer can publish the contract of the owner without
being that owner.

**Figure 1.** Who uses Zero-AR, and through which surface. Requests go down.
Status and results come back up on the arrows with two heads. A sent effect
also returns a receipt when its target gives a definite answer. An end user
reaches Zero-AR only through a product.

```mermaid
flowchart TB
    subgraph People["People and their products"]
        direction LR
        AgentDev["Agent developer"]
        AppDev["App developer"]
        EndUser["End user"]
        Operator["Operator"]
        Approver["Approver"]
        Auditor["Auditor"]
        Admin["Platform admin"]
    end

    subgraph Surfaces["Surfaces"]
        direction LR
        CliSdk["CLI and SDK<br/>zeroar publish"]
        Client["Client and API<br/>HTTP, MCP, client"]
        Product["Product app<br/>holds the agent"]
        OpsSurf["Operator surfaces<br/>zeroar CLI, operator routes, exports"]
        Deploy["Deployment<br/>config and grants"]
    end

    Runtime["Zero-AR runtime<br/>Local Lite or Full Cell"]

    subgraph Outside["Outside systems"]
        direction LR
        Models["Model providers<br/>called within the budget"]
        Tools["Tools and data<br/>called within the budget"]
        WsHost["Workspace host<br/>Docker, operator proxy"]
        Targets["Effect targets<br/>answer or reconcile"]
        Validators["Validator hosts<br/>domain checks"]
    end

    AgentDev --> CliSdk
    AppDev --> Client
    EndUser --> Product
    Product --> Client
    Operator --> OpsSurf
    Approver --> OpsSurf
    Auditor --> OpsSurf
    Admin --> Deploy

    CliSdk --> Runtime
    Client <--> Runtime
    OpsSurf <--> Runtime
    Deploy --> Runtime

    Runtime --> Models
    Runtime --> Tools
    Runtime --> WsHost
    Runtime --> Targets
    Runtime --> Validators

    classDef people fill:#EAE7FB,stroke:#4B3EA6,color:#2E2573
    classDef zr fill:#DCEFE9,stroke:#0B6B5A,color:#06473B
    classDef ext fill:#E9EDEB,stroke:#7D8A85,color:#26302D
    class AgentDev,AppDev,EndUser,Operator,Approver,Auditor,Admin,Product people
    class CliSdk,Client,OpsSurf,Deploy,Runtime zr
    class Models,Tools,WsHost,Targets,Validators ext
```

## What a run guarantees

- A run does not start a model or tool call that its remaining budget cannot
  cover.
- The agent cannot give its own work the status *verified*. The named checks
  decide.
- A change to an outside system needs a matching grant. Zero-AR reports the
  change as done only when it has a receipt.
- An unknown outcome stays visible, and it prevents verified completion until
  someone resolves it.
- After a restart, the work continues without a person.
- A person can steer, pause or cancel a run at any time, and can answer each
  question that the agent asks.

## What Zero-AR does when a problem occurs

Zero-AR tries to continue without a person. When it cannot, it suspends the
run and records the reason.

| Problem | What Zero-AR does |
|---|---|
| A model provider does not answer. | Zero-AR tries again, with a longer wait before each try. If the provider still does not answer, the run suspends until a person resumes it. |
| The agent makes no progress. | The agent reviews its own work. If that does not help, the run suspends and gives the reason. A person can steer or redirect, then resume. |
| The budget is empty. | The call does not start. The run suspends and gives the reason. A person can add budget, then resume the run. |
| An answer needs human attention budget, but none is left. | Zero-AR refuses the answer before it records it, and the item continues to wait. An authorized operator can add attention budget and send the answer again. |
| The agent asks a question. | The run suspends until a person answers. |
| An effect waits for a person's decision. | The run keeps working on anything that does not depend on it. When nothing else is left, it waits at no cost until the decision arrives or the decision window closes. A closed window withdraws the effect, nothing is sent, and the agent reads why. |
| The agent waits for a reply. | The run sleeps at no cost until a reply is posted to it, a decision lands, or the time the agent chose runs out, and then continues with what arrived. |
| The authority service does not answer. | Zero-AR does not send the effect. Nothing goes to the outside system. |
| An effect may have been sent, but the target does not answer. | Zero-AR records an unknown outcome. It does not claim a receipt, and it does not send the effect again until it finds out what the target did. An unknown outcome prevents verified completion. |
| The process stops. | On restart, Zero-AR recovers the state of each run and continues the work in progress. A run that a person paused, or that waits for a person, continues to wait. |
| The process stops while Zero-AR saves a workspace. | Zero-AR repairs the workspace before a run uses it again. If the repair fails, Zero-AR refuses to attach the workspace and gives the reason. |

## What a person can do during a run

A person can send these commands at any time. Only `cancel` ends the run.

| Command | Result |
|---|---|
| `steer` | Adds direction. The agent reads it before its next step, and the run continues. |
| `pause` | Suspends the run before the next step of the agent, or at once if the run is already suspended. The step in progress finishes first. Only a person's `resume` continues the run. |
| `redirect` | Stops the current step. The run continues in the new direction. |
| `answer` | Answers a question from the agent. |
| `resume` | Continues a suspended run. |
| `cancel` | Ends the run. Zero-AR closes the work that is still open first. |
| `budget` | Adds model tokens, tool calls, bytes, compute time, human attention or model turns to a run that has not ended. A run that ran out of budget continues after `resume`. |
| `fork` | Starts a new run from a point in the history of an earlier run, with new budgets if you send them. The fork keeps the history up to that point, the plan with every item started again, and the last saved workspace. |
| Effect decision | Approves or refuses one exact effect that waits for a person. An approval can also allow a set number of later effects of the same kind in the same run, for the values it names, until a stated time. |
| `inspect`, `records`, `result` | Show the current state, the records and the result. |

A `resume-deferred` sent after a `pause` gives a pause that ends at a set
time. A pause never stops work in progress. To stop the current step now, use
`redirect` or `cancel`.

## What Zero-AR does not replace

- Model providers.
- A planner for many separate goals. One run has one goal.
- A workflow engine for business processes.
- An identity provider or a secret store.
- The outside systems where effects occur.

## Known limits in 0.8.1

- Controls and budget additions record the application that sent them, not
  the end user it acted for.
- A fork of a run that is still in progress starts from the last saved
  workspace of that run, which can be older than its live files.
- The egress proxy of the operator enforces the workspace network allowlist.
  Zero-AR checks that the workspace network is internal, but it does not
  check which hosts the proxy lets through.
- The workspace runs on Docker only.
- Actions go only to endpoints that pass `zeroar target check` and to the
  reversible HTTP target. Actions through tool gateways are not sent.
- The browser workspace is a separate reference image. An operator must build
  it, pin its digest and configure it.
- A tool that cannot state a limit for its own bytes or compute time can use
  more of them than the budget allows. Zero-AR reports that the use of that
  tool is not fully bounded.
- A run moves to another Full Cell only through a signed handoff that names
  that cell. The cell that hands it over needs an integrity signer, and any
  other cell refuses the run and says why.
- Some behavior is in the code but not yet proven through a shipped
  deployment. One example is artifact provenance through a real environment.
- The hosted Full Cell does not yet record environment cost totals.
- Learning, training requests, specialist releases and decision reuse are
  tested on Local Lite only. They are not yet tested on a Full Cell database.
- A file that an agent writes is a download only. No surface shows an HTML
  or SVG file as a page. Word and Excel files are not written.
- A run that finished with named output files cannot be the source of a
  reused decision.

---

This page describes Zero-AR version 0.8.1. It describes what Zero-AR does and
what it guarantees. The commands and names on this page are those of the
public API and the `zeroar` command.
