# Video 1 — Google just closed the door on AI agents (Workspace MCP, 13 min)

Working title: **"Google Just Killed Your Gmail Agent"**
Target length: 13:00 · ~1,850 words at ~143 wpm · voice: cloned reference (English)

---

## 0:00 – 1:30 · HOOK (≈220 words)

If you built an agent that reads your Gmail, sorts it, drafts replies, files your Drive, I have bad news — and it is not a bug in your code.

On the twenty-fourth of November, Google published a Workspace update that most people scrolled past. Two lines of it matter. From the first of February, twenty twenty-seven, an autonomous AI agent cannot call the standard Gmail or Drive REST APIs any more. It has to go through Google's own MCP servers, or through their official command line tool.

Same data. New gatekeeper. And a meter running behind it.

Think about what your stack looks like right now. A refresh token in an environment variable, a cron job every ten minutes, a function that lists messages and posts them somewhere. That architecture is about to become a legacy system — not because it breaks on day one, but because on the first of February it becomes unsupported, and unsupported in Google terms means unenforced today, blocked tomorrow.

So the question is not whether you migrate. It is whether you migrate before your agent goes quiet in front of a customer.

And before you tell yourself this is a big-company problem, look at the shape of it. The rule does not ask how many users you have. It asks what your token claims to be. A one-person business with a mail-sorting agent is exactly as exposed as a fifty-person team, and has far less time to fix it.

---

## 1:30 – 4:30 · THE EVENT (≈430 words)

Let me show you exactly what changed, because the wording matters more than the headline.

Google's November announcement did three things at once. First, it made the Workspace MCP servers generally available. MCP is the Model Context Protocol — a standard way for an AI client to ask a service for tools, rather than the client hard-coding REST calls. Second, it shipped `gwscli`, a command line client that speaks the same protocol. Third, and this is the part people missed, it introduced a usage-tier system with a February enforcement date.

From the first of February twenty twenty-seven, agent traffic has to arrive through one of those two doors. A script that authenticates as a human and hammers the Gmail API is no longer a supported pattern. Google's language is about "agent identity" — the agent has to declare itself as an agent in the OAuth flow, carry its own scopes, and be visible to the Workspace admin.

Then comes the billing layer. There are two tiers: Standard, which keeps the free quota, and Scaled, which bills above a free allowance starting the first of April twenty twenty-seven. That is five weeks after enforcement begins. Read that sequence again — enforce first, meter second. By the time your invoice changes shape, your code already depends on the new path.

And there is a third piece that rarely makes the headline: the AI Tools Addendum. Workspace-derived data — mail bodies, file contents — cannot be retained for extended periods, and scraping is explicitly out of bounds. Google does not publish that retention number on the public post, so I am not going to invent one. What is published is the direction: the data is borrowed, not owned.

If you want the short version: Google is not banning agents. It is licensing them. The agent becomes a first-class citizen with an identity, a bill, and a supervisor. The hobbyist who was quietly reading mailboxes with a personal token is the one who loses.

---

## 4:30 – 9:30 · VISUAL BREAKDOWN (≈700 words)

Here is the old architecture, the one most builders have running.

Your agent holds a refresh token. It exchanges it for an access token. It calls `gmail.users.messages.list`, gets back message IDs, fetches each one, parses the body, and writes a summary to a database. Nothing in that chain tells Google that an automated process is involved. To the API, it looks like you — same scope, same quota, same trust.

That invisibility was the feature. It is now the problem.

The new architecture inserts two checkpoints. The first is discovery. Before your agent can touch mail, it asks the MCP server what tools exist: search, send, label, draft. The server answers with a typed list and a description of each tool's scopes. The agent cannot invent a call. If a tool is not in the manifest, it does not exist.

The second checkpoint is identity. When the agent authenticates, it says what it is. That produces an audit trail: which agent, on whose behalf, at what time, touching what. For a company that has to answer a compliance question, this is the entire value proposition. For an indie builder, it is a new object to manage.

Then the sequencing changes. In the old world, an agent could run a loop: list, read, act, repeat, forever. Under the new rules the agent has to declare intent up front, and sensitive actions — sending mail, deleting, sharing a file — are designed to pause for a human confirmation. Google's own framing is human-in-the-loop for consequential operations. In practice that means your beautiful unattended workflow becomes attended at exactly the moment it matters.

Now the terminal. If you have the CLI installed, the migration is less scary than the announcement suggests:

```
gws auth login --agent my-agent
gws gmail messages list --query "is:unread" --limit 20
gws drive files list --folder <id>
```

Three commands, and the identity is carried for you. The old Python client still works for a human-signed-in context; the difference is who the token belongs to.

The billing change is where the maths starts to bite. Today a mailbox sync costs you nothing beyond quota. Under Scaled, calls above the free allowance are metered. An agent that polls every minute — 1,440 runs a day — is a very different customer from one that wakes on a webhook. That single design choice, polling versus events, moves from an engineering preference to a line item.

Now the least glamorous slide, and the one that decides whether your migration is cheap or expensive: scope mapping.

Old scopes map to old tools. `gmail.readonly` becomes a read tool. `gmail.modify` becomes a write tool. `drive.file` becomes a file tool restricted to what your agent created. But the mapping is not one-to-one, and the gaps are where projects die. An agent that used to read a shared drive full of other people's uploads will discover that the new tool asks for a folder grant it never had. An agent that used to forward mail will discover that forwarding counts as a send, and sends are the operations that pause for confirmation.

So do not test with your own account and call it done. Test with a second account, a shared folder, and one message that must be forwarded. Those three cases will surface eighty percent of the scope problems in an afternoon, instead of on the first of February.

And this is the sentence I want you to remember from this section: the cost of an agent is no longer the model, it is the rhythm.

---

## 9:30 – 13:00 · BUSINESS IMPACT (≈500 words)

So who actually pays for this?

If you are a freelancer who sold a "Gmail automation" to a small business, your deliverable has an expiry date. The right move is not to hide it. Tell the client now, in writing, that Google changed the rules, and quote the migration as a small paid job with a fixed date. Builders who warn early keep the client. Builders who go silent in February lose them, and the story writes itself in the client's group chat.

If you run a startup with agents in production, the February date is a project, not a ticket. You need three things: inventory — every place a token is used; identity — an agent registration per workload; and rhythm — replace polling with events where the bill will hurt. Do the inventory this week. It is boring work and it is the only part that cannot be rushed in the last week of January.

For the business owner reading this, the practical question is narrower. Ask your developer one question: does our automation go through Google's MCP or CLI, or does it hold a personal token? If the answer is the second one, you have a deadline you did not know about.

And there is a bigger pattern here, one that repeats every few years. Platforms do not kill automation. They formalise it, then charge for it. The people who win are not the ones who predicted the announcement; they are the ones who had already separated their business logic from the vendor's plumbing, so the migration was a configuration change instead of a rewrite.

There is also the quiet third group: the agencies. If you maintain twenty client automations, this is not twenty migrations, it is one migration and twenty deployments — but only if you built a shared adapter. If each client's project has its own copied Gmail code, you have twenty separate Februarys.

And one honest warning about the temptation everyone feels. The moment a platform starts metering, somebody always suggests hiding the agent — spoofing the client, reusing a human token, scraping the web interface. Do not. The audit trail is the point of the change, and the penalty is not a bill, it is a suspended workspace with your client's mail inside it.

That separation is the actual skill. If your agent's brain is one file and the Gmail calls are one adapter, February costs you an afternoon. If the API calls are baked through forty functions, February costs you a quarter.

So here is what I would do this week, in order. One: list every token your automations hold. Two: pick the single workflow that would hurt most if it stopped, and move that one to the MCP path first. Three: put a date on the calendar for the rest — not "someday", a date before the first of February.

Google did not end AI agents on Workspace. It ended the era when they were invisible. Visibility costs money, and that is the whole story.

One last piece of arithmetic, because numbers settle arguments better than opinions. If your agent polls a mailbox every minute, that is one thousand four hundred and forty calls a day, forty-three thousand a month, for one inbox. Move the same job to a webhook and it becomes the number of emails that actually arrived. Same work, same result, a fraction of the meter. That is the whole migration in one sentence: stop asking, start listening.

If you want the migration checklist as a file, the link is in the description. And if your stack is already on MCP, tell me in the comments what broke first — that is the part nobody writes about.
