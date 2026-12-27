# Retro

I built this with Claude Code. It wrote nearly all of the code, the tests and the documents, including the first draft of this page. Question 4 says exactly who did what. The other answers describe what happened in the project, not only what I did by hand.

## 1. The hardest bug

The brief's own example broke it. "A nightly job that tags 200k tickets" came back from the model as 6,000,000 requests a month. In a tool about saving money that is a bad place to be wrong: a bill 30 times too big promises savings that do not exist.

It showed up when Claude Code ran 10 example descriptions through the real model. The suspicion was that the model saw "nightly" and multiplied by 30, although the text never says the 200k is per night.

The first fix was an instruction: when a period is unclear, read it as monthly. That worked, until an unrelated edit to the same prompt, about reusing a model named for another job, brought the 6 million back. An instruction the model follows most of the time was not enough for a number everything else is built on.

So the job was split. The model now reports only the amount, the period and the exact words they came from. Code does the sum. "A nightly job" names a schedule, so 200k stays 200k. "Each night" is a rate, so it is multiplied.

The first version of that code was wrong as well. It searched for "a night" and found it at the start of "a nightly job". A test failed and showed it. After that, the two trickiest descriptions gave the right answer in six runs out of six.

This is the lesson I am keeping from the project: let the model copy the number, and let code calculate with it.

## 2. A decision that was reversed

At first a benchmark score counted in full, even when its page did not say how hard the model had been allowed to think.

Then the engine priced an example support chat running on GPT-4o and recommended GLM-5.3 Flash. The bill fell from $460 a month to $18. That recommendation rested on a chat ranking that does not say what effort the model ran at. If the score came from a long and expensive reasoning run, a team switching at normal settings would get a weaker model than the one we had promised.

Now a score reached only at high effort, or at an effort nobody stated, counts one tier lower. The same example comes out at about $200 a month instead of $18.

The change has a cost. The tool shows smaller savings than it could, and some models may deserve better than the tier they get. MODEL_TIERS.md says so for GLM-5.3 Flash: a ranking at a known effort would settle it. I still prefer this mistake to the other one. If we understate a saving, someone pays a little more than they had to. If we overstate it, they ship a worse product because of our advice. The brief asks for the same thing when it says not to invent savings.

What I learned from it is to ask how a score was measured before asking how high it is.

## 3. How the intake prompt evolved

The input that broke it was the brief's example, which describes a chat assistant and "a nightly job that tags 200k tickets".

**Version 1** asked for requests per month. The nightly job came back as 6,000,000.

**Version 2** told the model to read an unclear period as monthly. That fixed the volume and left a quieter problem. In 4 of 11 jobs it claimed that 40% to 60% of the input repeats between calls, when nothing in the text said so. Repeated input is what makes caching pay, so that was an invented saving.

**Version 3** asked for the exact words that show repetition. Code checks that the quote really is in the description. If it isn't, the share becomes 0. Every invented share disappeared.

**The next version** used the same idea for volume, after the 6 million came back: amount, period and quote from the model, arithmetic in code.

The pattern is the same each time. The prompt started by asking for an answer and ended by asking for evidence, and the code around it became stricter.

Two things are still not solved. Token sizes are typical values unless the person gives them, and they move between runs: the chat in the same example came back as 1,500, 2,500 and 3,000 input tokens in three runs. It also assumes five model calls per chat. Neither can be read from the text, so the form marks both as our estimate and asks the person to check them.

## 4. How I used AI tools

One tool: Claude Code. It planned the build, wrote nearly all of the code and tests, collected prices and benchmark scores from the official pages, wrote the documents and opened the pull requests. My part was small by comparison: I gave it the brief, told it when to go on and when to publish, and answered for the things only I could know. I would rather say that than let the commit history suggest otherwise.

What I did not leave to it: my hours, my days off and my ratings below are my own answers. There were no customer conversations, and none were made up to fill the gap.

It was wrong several times. I did not catch these myself. Tests and its own later checks did:

- Its rule for reading volumes matched "a night" inside "a nightly job". A test failed.
- It trusted a benchmark score with no stated effort and recommended a weak model for customer chat. It corrected that in a later pass.
- Some tests that start a database stopped at their time limit on a busy laptop, although nothing was wrong with the code. A full run today showed it.

That is why the repo leans on automated checks. The prompt, the schema and the price sources in the documents are compared with the code, so a change in one place and not the other fails the build. With this much code written by a tool, I trust those checks more than a quick read.

## 5. Self-rating

- **Discipline: 5/10.** I worked on 3 days out of 7, and most of the project landed on one of them. The brief asked for steady work across the week and for three customer conversations. I delivered neither: there was a gap from the 21st to the 25th.
- **Code quality: 8/10.** Every outside input goes through a schema, prices without a source are refused, and 228 tests pass in CI. I hold back two points because Claude Code wrote nearly all of it, so this rates the result more than my own typing.
- **Design sense: 7/10.** The page does one job, marks what it guessed, and lets the reader correct it. It is plain, and I have no feedback on it from anyone who would use it.
- **Problem-solving: 8/10.** The fixes that mattered removed the cause, such as taking arithmetic away from the model, instead of patching one example.
- **Product thinking: 6/10.** The tool says so when there is little to save, which I think a buyer would trust. But that is my guess: no customer has told me whether it is what they need.
