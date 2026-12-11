window.SR = {
 "NPM_SAMPLE": "{\n  \"name\": \"billing-service\",\n  \"version\": \"3.4.0\",\n  \"private\": true,\n  \"dependencies\": {\n    \"express\": \"^4.19.2\",\n    \"request\": \"^2.88.2\",\n    \"request-promise\": \"^4.2.6\",\n    \"moment\": \"^2.29.4\",\n    \"node-uuid\": \"^1.4.8\",\n    \"querystring\": \"^0.2.1\",\n    \"body-parser\": \"^1.20.2\",\n    \"pg\": \"^8.11.3\",\n    \"lodash\": \"^4.17.21\",\n    \"winston\": \"^3.11.0\"\n  },\n  \"devDependencies\": {\n    \"node-sass\": \"^9.0.0\",\n    \"tslint\": \"^6.1.3\",\n    \"babel-eslint\": \"^10.1.0\",\n    \"istanbul\": \"^0.4.5\",\n    \"mocha\": \"^10.2.0\",\n    \"typescript\": \"^5.3.3\"\n  }\n}\n",
 "PYPI_SAMPLE": "# reporting-worker\nDjango>=4.2,<5\nrequests==2.31.0\ncelery[redis]==5.3.6\npytz==2023.3\npython-jose==3.3.0\npycrypto==2.6.1\nFlask-Script==2.0.6\nnose==1.3.7\nmock==5.1.0\n",
 "npm": {
  "format": "package.json",
  "filename": "package.json",
  "scannedAt": "2026-12-11T18:35:16.511Z",
  "notes": [],
  "results": [
   {
    "ecosystem": "npm",
    "name": "babel-eslint",
    "spec": "^10.1.0",
    "dev": true,
    "risk": "critical",
    "reasons": [
     "Marked deprecated by its maintainers: \"babel-eslint is now @babel/eslint-parser. This package will no longer receive updates.\"",
     "No release for 6.8 years (last: 2020-02-26)."
    ],
    "successor": "@babel/eslint-parser",
    "latest": "10.1.0",
    "lastRelease": "2020-02-26T00:13:23Z",
    "repo": null,
    "link": "https://www.npmjs.com/package/babel-eslint"
   },
   {
    "ecosystem": "npm",
    "name": "istanbul",
    "spec": "^0.4.5",
    "dev": true,
    "risk": "critical",
    "reasons": [
     "Marked deprecated by its maintainers: \"This module is no longer maintained, try this instead:\n  npm i nyc\nVisit https://istanbul.js.org/integrations for other alternatives.\"",
     "No release for 10.3 years (last: 2016-08-21)."
    ],
    "successor": "nyc or c8",
    "latest": "0.4.5",
    "lastRelease": "2016-08-21T20:02:09Z",
    "repo": null,
    "link": "https://www.npmjs.com/package/istanbul"
   },
   {
    "ecosystem": "npm",
    "name": "node-sass",
    "spec": "^9.0.0",
    "dev": true,
    "risk": "critical",
    "reasons": [
     "Marked deprecated by its maintainers: \"Node Sass is no longer supported. Please use `sass` or `sass-embedded` instead.\"",
     "No release for 3.6 years (last: 2023-05-20)."
    ],
    "successor": "sass (Dart Sass)",
    "latest": "9.0.0",
    "lastRelease": "2023-05-20T06:03:42Z",
    "repo": null,
    "link": "https://www.npmjs.com/package/node-sass"
   },
   {
    "ecosystem": "npm",
    "name": "node-uuid",
    "spec": "^1.4.8",
    "dev": false,
    "risk": "critical",
    "reasons": [
     "Marked deprecated by its maintainers: \"Use uuid module instead\"",
     "No release for 9.7 years (last: 2017-03-22)."
    ],
    "successor": "uuid",
    "latest": "1.4.8",
    "lastRelease": "2017-03-22T00:30:38Z",
    "repo": null,
    "link": "https://www.npmjs.com/package/node-uuid"
   },
   {
    "ecosystem": "npm",
    "name": "querystring",
    "spec": "^0.2.1",
    "dev": false,
    "risk": "critical",
    "reasons": [
     "Marked deprecated by its maintainers: \"The querystring API is considered Legacy. new code should use the URLSearchParams API instead.\"",
     "No release for 5.8 years (last: 2021-02-15)."
    ],
    "successor": "URLSearchParams",
    "latest": "0.2.1",
    "lastRelease": "2021-02-15T14:38:16Z",
    "repo": null,
    "link": "https://www.npmjs.com/package/querystring"
   },
   {
    "ecosystem": "npm",
    "name": "request",
    "spec": "^2.88.2",
    "dev": false,
    "risk": "critical",
    "reasons": [
     "Marked deprecated by its maintainers: \"request has been deprecated, see https://github.com/request/request/issues/3142\"",
     "No release for 6.8 years (last: 2020-02-11)."
    ],
    "successor": "Node 18+ built-in fetch, or undici / got / axios",
    "latest": "2.88.2",
    "lastRelease": "2020-02-11T16:35:36Z",
    "repo": null,
    "link": "https://www.npmjs.com/package/request"
   },
   {
    "ecosystem": "npm",
    "name": "request-promise",
    "spec": "^4.2.6",
    "dev": false,
    "risk": "critical",
    "reasons": [
     "Marked deprecated by its maintainers: \"request-promise has been deprecated because it extends the now deprecated request package, see https://github.com/request/request/issues/3142\"",
     "No release for 6.4 years (last: 2020-07-22)."
    ],
    "successor": "Node 18+ built-in fetch, or got / axios",
    "latest": "4.2.6",
    "lastRelease": "2020-07-22T01:41:07Z",
    "repo": null,
    "link": "https://www.npmjs.com/package/request-promise"
   },
   {
    "ecosystem": "npm",
    "name": "tslint",
    "spec": "^6.1.3",
    "dev": true,
    "risk": "critical",
    "reasons": [
     "Marked deprecated by its maintainers: \"TSLint has been deprecated in favor of ESLint. Please see https://github.com/palantir/tslint/issues/4534 for more information.\"",
     "No release for 6.4 years (last: 2020-07-31)."
    ],
    "successor": "ESLint with typescript-eslint",
    "latest": "6.1.3",
    "lastRelease": "2020-07-31T17:25:07Z",
    "repo": null,
    "link": "https://www.npmjs.com/package/tslint"
   },
   {
    "ecosystem": "npm",
    "name": "body-parser",
    "spec": "^1.20.2",
    "dev": false,
    "risk": "ok",
    "reasons": [
     "Released 50 day(s) ago; no sunset signal."
    ],
    "successor": null,
    "latest": "2.4.0",
    "lastRelease": "2026-10-22T11:39:38Z",
    "repo": null,
    "link": "https://www.npmjs.com/package/body-parser"
   },
   {
    "ecosystem": "npm",
    "name": "express",
    "spec": "^4.19.2",
    "dev": false,
    "risk": "ok",
    "reasons": [
     "Released 63 day(s) ago; no sunset signal."
    ],
    "successor": null,
    "latest": "5.3.0",
    "lastRelease": "2026-10-09T12:56:54Z",
    "repo": null,
    "link": "https://www.npmjs.com/package/express"
   },
   {
    "ecosystem": "npm",
    "name": "lodash",
    "spec": "^4.17.21",
    "dev": false,
    "risk": "ok",
    "reasons": [
     "Released 253 day(s) ago; no sunset signal."
    ],
    "successor": null,
    "latest": "4.18.1",
    "lastRelease": "2026-04-01T21:01:20Z",
    "repo": null,
    "link": "https://www.npmjs.com/package/lodash"
   },
   {
    "ecosystem": "npm",
    "name": "mocha",
    "spec": "^10.2.0",
    "dev": true,
    "risk": "ok",
    "reasons": [
     "Released 71 day(s) ago; no sunset signal."
    ],
    "successor": null,
    "latest": "12.0.3",
    "lastRelease": "2026-10-01T04:37:57Z",
    "repo": null,
    "link": "https://www.npmjs.com/package/mocha"
   },
   {
    "ecosystem": "npm",
    "name": "moment",
    "spec": "^2.29.4",
    "dev": false,
    "risk": "ok",
    "reasons": [
     "Released 87 day(s) ago; no sunset signal."
    ],
    "successor": null,
    "latest": "2.31.0",
    "lastRelease": "2026-09-15T01:07:26Z",
    "repo": null,
    "link": "https://www.npmjs.com/package/moment"
   },
   {
    "ecosystem": "npm",
    "name": "pg",
    "spec": "^8.11.3",
    "dev": false,
    "risk": "ok",
    "reasons": [
     "Released 72 day(s) ago; no sunset signal."
    ],
    "successor": null,
    "latest": "8.23.1",
    "lastRelease": "2026-09-30T15:39:58Z",
    "repo": null,
    "link": "https://www.npmjs.com/package/pg"
   },
   {
    "ecosystem": "npm",
    "name": "typescript",
    "spec": "^5.3.3",
    "dev": true,
    "risk": "ok",
    "reasons": [
     "Released 0 day(s) ago; no sunset signal."
    ],
    "successor": null,
    "latest": "7.0.2",
    "lastRelease": "2026-12-11T08:07:39Z",
    "repo": null,
    "link": "https://www.npmjs.com/package/typescript"
   },
   {
    "ecosystem": "npm",
    "name": "winston",
    "spec": "^3.11.0",
    "dev": false,
    "risk": "ok",
    "reasons": [
     "Released 369 day(s) ago; no sunset signal."
    ],
    "successor": null,
    "latest": "3.19.0",
    "lastRelease": "2025-12-07T07:37:16Z",
    "repo": "github.com/winstonjs/winston",
    "link": "https://www.npmjs.com/package/winston"
   }
  ],
  "counts": {
   "critical": 8,
   "high": 0,
   "medium": 0,
   "unknown": 0,
   "ok": 8
  },
  "pending": 0,
  "truncated": 0,
  "calls": 18
 },
 "pypi": {
  "format": "requirements.txt",
  "filename": "requirements.txt",
  "scannedAt": "2026-12-11T18:35:16.860Z",
  "notes": [],
  "results": [
   {
    "ecosystem": "pypi",
    "name": "flask-script",
    "spec": "==2.0.6",
    "dev": false,
    "risk": "critical",
    "reasons": [
     "Source repository is archived (read-only).",
     "No release for 9.3 years (last: 2017-09-06).",
     "OpenSSF Scorecard \"Maintained\" 0/10 (project is archived)."
    ],
    "successor": "Flask built-in CLI (click)",
    "latest": "2.0.6",
    "lastRelease": "2017-09-06T11:24:31Z",
    "repo": "github.com/smurfix/flask-script",
    "link": "https://pypi.org/project/flask-script/"
   },
   {
    "ecosystem": "pypi",
    "name": "nose",
    "spec": "==1.3.7",
    "dev": false,
    "risk": "high",
    "reasons": [
     "No release for 11.5 years (last: 2015-06-02)."
    ],
    "successor": "pytest",
    "latest": "1.3.7",
    "lastRelease": "2015-06-02T09:12:40Z",
    "repo": null,
    "link": "https://pypi.org/project/nose/"
   },
   {
    "ecosystem": "pypi",
    "name": "pycrypto",
    "spec": "==2.6.1",
    "dev": false,
    "risk": "high",
    "reasons": [
     "No release for 12.5 years (last: 2014-06-20)."
    ],
    "successor": "pycryptodome or cryptography",
    "latest": "2.6.1",
    "lastRelease": "2014-06-20T08:10:20Z",
    "repo": null,
    "link": "https://pypi.org/project/pycrypto/"
   },
   {
    "ecosystem": "pypi",
    "name": "mock",
    "spec": "==5.1.0",
    "dev": false,
    "risk": "medium",
    "reasons": [
     "OpenSSF Scorecard \"Maintained\" 0/10 (0 commit(s) and 0 issue activity found in the last 90 days)."
    ],
    "successor": "unittest.mock (standard library)",
    "latest": "5.2.0",
    "lastRelease": "2025-03-03T12:31:41Z",
    "repo": "github.com/testing-cabal/mock",
    "link": "https://pypi.org/project/mock/"
   },
   {
    "ecosystem": "pypi",
    "name": "python-jose",
    "spec": "==3.3.0",
    "dev": false,
    "risk": "medium",
    "reasons": [
     "OpenSSF Scorecard \"Maintained\" 0/10 (0 commit(s) and 0 issue activity found in the last 90 days)."
    ],
    "successor": "PyJWT or joserfc",
    "latest": "3.5.0",
    "lastRelease": "2025-05-28T17:31:52Z",
    "repo": "github.com/mpdavis/python-jose",
    "link": "https://pypi.org/project/python-jose/"
   },
   {
    "ecosystem": "pypi",
    "name": "celery",
    "spec": "==5.3.6",
    "dev": false,
    "risk": "ok",
    "reasons": [
     "Released 36 day(s) ago; no sunset signal."
    ],
    "successor": null,
    "latest": "5.7.0",
    "lastRelease": "2026-11-05T15:14:17Z",
    "repo": null,
    "link": "https://pypi.org/project/celery/"
   },
   {
    "ecosystem": "pypi",
    "name": "django",
    "spec": ">=4.2,<5",
    "dev": false,
    "risk": "ok",
    "reasons": [
     "Released 9 day(s) ago; no sunset signal."
    ],
    "successor": null,
    "latest": "6.1.4",
    "lastRelease": "2026-12-02T12:55:05Z",
    "repo": null,
    "link": "https://pypi.org/project/django/"
   },
   {
    "ecosystem": "pypi",
    "name": "pytz",
    "spec": "==2023.3",
    "dev": false,
    "risk": "ok",
    "reasons": [
     "Released 43 day(s) ago; no sunset signal."
    ],
    "successor": null,
    "latest": "2026.6.0",
    "lastRelease": "2026-10-29T09:05:45Z",
    "repo": null,
    "link": "https://pypi.org/project/pytz/"
   },
   {
    "ecosystem": "pypi",
    "name": "requests",
    "spec": "==2.31.0",
    "dev": false,
    "risk": "ok",
    "reasons": [
     "Released 210 day(s) ago; no sunset signal."
    ],
    "successor": null,
    "latest": "2.34.2",
    "lastRelease": "2026-05-14T19:25:26Z",
    "repo": null,
    "link": "https://pypi.org/project/requests/"
   }
  ],
  "counts": {
   "critical": 1,
   "high": 2,
   "medium": 2,
   "unknown": 0,
   "ok": 4
  },
  "pending": 0,
  "truncated": 0,
  "calls": 11
 },
 "issue": {
  "summary": "Replace deprecated dependency request (npm)",
  "description": {
   "type": "doc",
   "version": 1,
   "content": [
    {
     "type": "paragraph",
     "content": [
      {
       "type": "text",
       "text": "Sunset Radar rated npm package "
      },
      {
       "type": "text",
       "text": "request",
       "marks": [
        {
         "type": "code"
        }
       ]
      },
      {
       "type": "text",
       "text": " as CRITICAL."
      }
     ]
    },
    {
     "type": "bulletList",
     "content": [
      {
       "type": "listItem",
       "content": [
        {
         "type": "paragraph",
         "content": [
          {
           "type": "text",
           "text": "Marked deprecated by its maintainers: \"request has been deprecated, see https://github.com/request/request/issues/3142\""
          }
         ]
        }
       ]
      },
      {
       "type": "listItem",
       "content": [
        {
         "type": "paragraph",
         "content": [
          {
           "type": "text",
           "text": "No release for 6.8 years (last: 2020-02-11)."
          }
         ]
        }
       ]
      }
     ]
    },
    {
     "type": "paragraph",
     "content": [
      {
       "type": "text",
       "text": "Suggested successor: "
      },
      {
       "type": "text",
       "text": "Node 18+ built-in fetch, or undici / got / axios"
      }
     ]
    },
    {
     "type": "paragraph",
     "content": [
      {
       "type": "text",
       "text": "Links: "
      },
      {
       "type": "text",
       "text": "registry page",
       "marks": [
        {
         "type": "link",
         "attrs": {
          "href": "https://www.npmjs.com/package/request"
         }
        }
       ]
      }
     ]
    },
    {
     "type": "paragraph",
     "content": [
      {
       "type": "text",
       "text": "Found in: package.json"
      }
     ]
    },
    {
     "type": "paragraph",
     "content": [
      {
       "type": "text",
       "text": "Data: deps.dev (Open Source Insights) and OpenSSF Scorecard. Check the suggestion before migrating."
      }
     ]
    }
   ]
  }
 }
};
