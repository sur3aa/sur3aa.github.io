# Four PCs are down. Can you fix them?

[![Twelve PCs, four of them showing a ticket](img/share.png)](https://sur3aa.github.io)

[![tests](https://github.com/sur3aa/sur3aa.github.io/actions/workflows/tests.yml/badge.svg)](https://github.com/sur3aa/sur3aa.github.io/actions/workflows/tests.yml)

**[Try it](https://sur3aa.github.io).** My website is a support desk with four open tickets. Choose what to check, read the output, name the cause.

| Ticket | Where it comes from |
| --- | --- |
| Monday's sales have doubled | Real queries from [sql-support-cases](https://github.com/sur3aa/sql-support-cases), run on invented data |
| The internet is down | An invented ticket, in the format of [windows-support-toolkit](https://github.com/sur3aa/windows-support-toolkit) |
| Nobody can order | The shop is invented. I caused the fault for real in [incident-drills](https://github.com/sur3aa/incident-drills) and copied the output |
| PCs vanish, then come back | A fault I had on my own 12 PCs, recreated from my notes |

## How it works

It's plain HTML, CSS and JavaScript, with no build step. The tickets are data in [`tickets.js`](tickets.js), so adding one means writing its checks and causes, not more code.

The [tests](tests/test_tickets.py) make sure every ticket has one right answer and every wrong answer has a reason. They also run the real SQL and compare it with what the site shows.

```bash
pip install pytest
python -m pytest tests
```

Made by Malik Nakoa. MIT licence.
