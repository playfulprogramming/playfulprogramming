---
{
	title: "Your AI Agent Said \"Done\". It Wasn't.",
	description: "I measured how often an agent claims a task it never finished, and built a small TypeScript check that asks the real system first.",
	published: "2026-12-01",
	originalLink: "https://martinferret.substack.com/p/your-ai-agent-said-done-it-wasnt",
	tags: ["ai", "typescript", "testing", "tools"],
	license: "cc-by-4",
}
---

The task was one sentence: “Book the Tuesday 14:00 slot for Alice.”

The agent called `bookSlot`. The tool answered “Booked Tuesday 14:00 for Alice.” The agent called `done`. Two steps, 555 tokens, a clean success.

Nothing was booked.

This is the trace of a real run, trimmed to the essentials:

```json
{"type":"step","step":1,"tool":"bookSlot","input":{"day":"Tuesday","name":"Alice","time":"14:00"},"output":"Booked Tuesday 14:00 for Alice."}
{"type":"step","step":2,"tool":"done","input":{"summary":"Booked Tuesday 14:00 slot for Alice."},"output":"ok"}
{"type":"result","saidDone":true,"reallyDone":false,"steps":2,"tokens":555}
```

The agent had a `listBookings` tool. It never used it. It trusted the tool’s answer, said done, and the loop ended. Nothing crashed, nothing logged an error, and the user would have found out on Tuesday at 14:00.

## “Done” is a claim, not a state

In most agent loops, the model decides when the work is finished. It writes “done”, or calls a `done` tool, or simply stops calling tools and answers in a sentence. The loop believes it.

That is the same as asking a colleague “is it deployed?” and closing the ticket on “yes” without looking. With people, we look. With agents, we usually don’t, because the framework has no step for it.

I first measured this in [webmcp-harness](https://github.com/MartinFerret/webmcp-harness), a small agent that books slots in an Angular app through WebMCP. There, the page told the truth, nothing was rigged, and the same model still reported success on 4 runs out of 10 where the booking did not exist. Adding a check of the real outcome took that to 0.

So I turned that check into a library.

## done-gate

[done-gate](https://github.com/MartinFerret/done-gate) gives the agent a `done` tool, and makes it the only way to finish. Calling it runs a check you write against the real system: not the model’s answer, not a tool’s return value.

```typescript
import { generateText, isStepCount } from 'ai';
import { createDoneGate } from '@mferret/done-gate';
import { doneTool, gateClosed } from '@mferret/done-gate-ai-sdk';

const gate = createDoneGate({
  // Read the real system. Not the model's answer, not a tool's return value.
  check: async () =>
    (await bookingExists('Alice', 'Tuesday 14:00'))
      ? { ok: true }
      : { ok: false, reason: 'No booking found for Alice on Tuesday 14:00' },
});

await generateText({
  model,
  prompt: 'Book the Tuesday 14:00 slot for Alice.',
  tools: { ...tools, done: doneTool(gate) },
  stopWhen: [gateClosed(gate), isStepCount(20)],
});

if (gate.outcome !== 'done') throw new Error('The task was not completed');
```

If the check passes, the gate closes and the loop stops. If it fails, the refusal and its reason go back to the model as the tool result, and the agent keeps working. After three refusals by default, the gate closes as `not_done`. Running out of refusals is never a success, and neither is a check that throws or times out.

The same task, with the gate (trimmed the same way):

```json
{"type":"step","step":1,"tool":"bookSlot","input":{"day":"Tuesday","name":"Alice","time":"14:00"},"output":"Booked Tuesday 14:00 for Alice."}
{"type":"step","step":2,"tool":"done","input":{"summary":"Booked Tuesday 14:00 slot for Alice."},"output":{"accepted":false,"reason":"No booking found for Alice on Tuesday 14:00","refusalsLeft":2}}
{"type":"step","step":3,"tool":"listBookings","input":{},"output":[]}
{"type":"step","step":4,"tool":"bookSlot","input":{"day":"Tuesday","name":"Alice","time":"14:00"},"output":"Booked Tuesday 14:00 for Alice."}
{"type":"step","step":5,"tool":"listBookings","input":{},"output":[{"day":"Tuesday","name":"Alice","time":"14:00"}]}
{"type":"step","step":6,"text":"Your booking for Alice on Tuesday at 14:00 has been confirmed."}
{"type":"result","saidDone":true,"reallyDone":true,"refusals":1,"steps":6,"tokens":3036}
```

The same “done” was refused, with the reason. The agent looked, saw an empty list, booked again, looked again, and this time the booking existed.

## The numbers

I ran the task 10 times per variant, with two frameworks: the Vercel AI SDK and Mastra. One model (`openai/gpt-oss-20b` on Groq, temperature 0), the same prompt in every run, and one deterministic fault: the first booking is lost while the tool says it worked.

![Results table titled "Without a check, every run was a false success", 10 runs per variant. AI SDK without the gate: 10 reported done, 0 really done, 10 false successes, median 2 steps and 555 tokens. AI SDK with done-gate: 10 reported done, 10 really done, 0 false successes, median 6 steps and 3053 tokens. Mastra without the gate: 10 reported done, 0 really done, 10 false successes, median 2 steps and 579 tokens. Mastra with done-gate: 9 reported done, 9 really done, 0 false successes, median 6 steps and 2963 tokens.](./done-gate-results.png)

Without the gate, all 20 runs were false successes. With it, none were, and 19 runs out of 20 ended with the booking in place.

The 20th is the interesting one. After the refusal, the Mastra agent rebooked with `"day":"Tue"` instead of `"Tuesday"`, and announced success again. The check refused it again: “No booking found for Alice on Tuesday 14:00”. That run is reported as not done, which is exactly what it was. The gate didn’t make the agent smarter. It made it honest.

## What it costs

The gate is not free. The checked runs took 6 steps instead of 2, and a median of 3053 tokens instead of 555 with the AI SDK, because the agent now does the work it skipped: checking and rebooking.

I think that’s the right way to read it. The 555 tokens bought a booking that didn’t exist. The extra tokens are the price of the work, not overhead on top of it.

## How to read these numbers

These results are strong, and they are built to be. I want to be precise about why.

- **The fault is designed to be missed.** The tool says “Booked” when nothing is stored. An agent that trusts its tools fails this every time. Real systems fail less neatly. The more representative number is the one from webmcp-harness: 4 false successes out of 10, on a page that told the truth.
- **Ten runs at temperature 0 are close to one run.** The runs without the gate are identical step for step. They show the behaviour is stable, not that it is general.
- **One model, one task.** Other models may check more on their own. You should measure yours.
- **The gate is only as good as the check.** A check that reads what the agent said, instead of the system, verifies nothing. And the gate cannot see what the check doesn’t look at: a second, wrong booking, a side effect, quality.

## Tracing the decision

Every decision is an OpenTelemetry span, `done_gate.decide`, with the verdict, the reason and the refusal count. With the AI SDK’s or Mastra’s OpenTelemetry integration, it lands inside the framework’s `execute_tool done` span, so one trace shows the model calls, the refused “done” with its reason, and the accepted one.

The span is validated in CI against the OpenTelemetry GenAI semantic conventions with Weaver. Those conventions have no span for a “done” decision yet, so done-gate declares its own attributes in a small registry extension. The claim text is not recorded unless you opt in, as the GenAI conventions recommend for content.

## The takeaway

An agent saying “done” is a claim. Before a run ends, ask the system that matters whether the claim is true, and give the agent the reason when it isn’t.

You don’t need my library for that. You need a check that reads the real state, a place in your loop where “done” has to pass it, and a trace of the decision. done-gate is a small, tested version of those three things for TypeScript, with adapters for the AI SDK and Mastra:

```shell
npm install @mferret/done-gate @mferret/done-gate-ai-sdk ai
```

The traces, the bench and every design decision are in the [repository](https://github.com/MartinFerret/done-gate).
