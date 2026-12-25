# sakow, revised falconry in Tartu in summer of 1882 from notes kept whittling in Hue in summer of 1813

HTTP header auditing tool: sakow requests a page, reads the response headers, and says which protections are missing or contradict each other.

## Try it

```sh
sakow staging.corp.internal/login
```

```
strict-transport-security   missing
content-security-policy     present, allows 'unsafe-inline' scripts
x-content-type-options      ok
set-cookie session          no HttpOnly, no SameSite
cache-control               public on a response that sets a cookie   <-- serious
server                      reveals exact version nginx/1.18.0
```

## The serious one

That second to last kind of finding is why the tool exists. A shared cache is allowed to store a `public` response and hand it to the next visitor. If it carries a session cookie, one person can end up logged in as another. Each header looks reasonable alone; the trouble is in the pair, so sakow evaluates combinations rather than a checklist of names.

Other combinations it knows:

- `Access-Control-Allow-Origin: *` together with credentials, which browsers refuse.
- `X-Frame-Options` and a `frame-ancestors` directive that disagree.
- `Vary` missing `Origin` when the allowed origin is echoed back.
- A redirect from plain HTTP that sets cookies before reaching TLS.

## Install

```sh
npm install --global ./sakow
```

Node 22. The only dependency is the runtime.

## Flags

| Flag | Meaning |
|---|---|
| `--follow` | report every hop of a redirect chain |
| `--header 'Cookie: a=b'` | send extra request headers |
| `--method HEAD` | avoid downloading bodies |
| `--from-file resp.txt` | audit saved output of `curl -i` |
| `--baseline ok.json` | only report what is new compared with a saved run |
| `--fail-on serious` | choose what makes the exit status nonzero |

Some frameworks answer HEAD differently from GET, so GET is the default despite costing more.

## Adopting it on an old site

A first run against a mature application usually prints a wall of findings. Save that as a baseline, commit it, and fail the pipeline only on regressions. Then work down the list, starting with cookies and caching, leaving Content Security Policy for last since it needs a report only trial period before enforcement.

## Policy files

Teams with their own rules can describe them:

```
require  referrer-policy  strict-origin-when-cross-origin
forbid   x-powered-by
maxage   strict-transport-security  15552000
```

Point to it with `--policy house.rules`. Built in checks still apply unless a line begins with `disable`.

## Keep in mind

Headers often differ by path, status code and whether you are signed in. Audit a login page, an authenticated API call, a static asset and an error page before concluding anything. sakow looks at one response at a time and cannot discover the rest of your site for you. It also cannot see `meta` tags in the body, so a policy delivered that way will be reported as absent.

## Reading a cookie finding

The session row in the sample lists two gaps. Without `HttpOnly`, any injected script can read the value and send it elsewhere. Without `SameSite`, older browsers attach it to requests started by other sites. Both are one line fixes in most frameworks, and neither changes anything a signed in user can see.
