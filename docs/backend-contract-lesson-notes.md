# Backend contract: lesson notes

Status: **proposal, waiting for backend confirmation.**
The admin and teacher screens are built with sample data. Nothing in this document exists in the API documentation we have (copy of 4 September), except where a section says so.
Every endpoint, field, status and permission name below is **our suggestion**. Change any of them, but please tell us the final name.

## 1. What this is

Teachers write a lesson note for a class and subject. Someone who can approve checks it. Students then see the parts meant for them.
Each school decides which parts its note has, so the content of a note is not a fixed set of fields.

We suggest three stages. Each one can go live without the next.

| Stage | What it covers | Sections |
| --- | --- | --- |
| 1 | Settings, scheme of work, writing, review, edit requests, reminders | 2 to 11 |
| 2 | Reading an uploaded file with AI, and AI help while writing | 12 |
| 3 | What students see and how they did | 13 (outline only) |

### Decisions already made by the product team

1. Anyone with the approve permission **in that branch** can check a note. There is no named reviewer and no second reviewer.
2. The reviewer's title on screen ("Principal", "Head Mistress") is the one set in Settings > Result > Report Comment for the class's level.
3. A note keeps the format it was started in, even if the school changes its format later.
4. After a note is sent, the teacher can't change it without asking. Someone who can approve says yes or no, as with class reports.
5. A lesson has a week and days. It has no clock time for now.
6. While an approved note is being edited again, students keep seeing the last approved version until the new one is approved.
7. A person can't approve their own note, unless they are the only one in the branch who can approve.

## 2. Permissions

| Permission | Who usually has it | What it allows |
| --- | --- | --- |
| `view_lesson_notes` | teachers, admins | open the lesson notes pages |
| `manage_lesson_notes` | teachers | write, upload and send notes, ask to edit |
| `approve_lesson_notes` | principal, head teacher | approve, ask for changes, answer edit requests, send reminders, edit the scheme of work |
| `manage_lesson_note_settings` | admins | change the note format and the rules |

Until these exist, the screens fall back to `view_classes_subjects`, `manage_classes_subjects` and `manage_settings`. We remove the fallback when you tell us the new names are in the token.

The backend must check two more things on every call:

- A teacher can write only for a class and subject they are assigned to, and can open only their own notes.
- A person with `approve_lesson_notes` can see and answer only notes from branches they belong to. Hiding a button on our side is not enough.

## 3. Statuses

| Status | Meaning | Can the teacher edit? |
| --- | --- | --- |
| `NOT_SENT` | expected this week, nothing written yet. There is no note record, the backend works it out | yes, by starting one |
| `DRAFT` | being written, or opened again after an edit request | yes |
| `TO_REVIEW` | sent, waiting for an answer | no |
| `CHANGES_ASKED` | sent back with comments | yes, without asking |
| `APPROVED` | accepted | no |
| `EDIT_REQUESTED` | the teacher asked to change a sent or approved note | no |

| From | Action | To |
| --- | --- | --- |
| `DRAFT`, `CHANGES_ASKED` | teacher sends | `TO_REVIEW` (or `APPROVED` when the school chose that nobody checks) |
| `TO_REVIEW` | approver approves | `APPROVED` |
| `TO_REVIEW` | approver asks for changes | `CHANGES_ASKED` |
| `TO_REVIEW`, `APPROVED` | teacher asks to edit | `EDIT_REQUESTED` |
| `EDIT_REQUESTED` | approver says yes | `DRAFT` |
| `EDIT_REQUESTED` | approver says no | the status it had before the request |

Any other move returns 409.

## 4. Settings

### 4.1 Read the settings

`GET /lesson-notes/settings?branchId=1`

Needed by teachers too, not only by people who can change settings.

```json
{
  "success": true,
  "data": {
    "noteWord": "Lesson note",
    "rules": {
      "reviewer": "APPROVER",
      "dueDay": "FRIDAY",
      "dueTime": "16:00",
      "remindDayBefore": true,
      "visibility": "LESSON_DAY"
    },
    "reviewerTitles": [
      { "levelId": 5, "levelName": "Junior Secondary", "authorTitle": "HEAD_MISTRESS" },
      { "levelId": 6, "levelName": "Senior Secondary", "authorTitle": "PRINCIPAL" }
    ],
    "mainFormatId": 12,
    "previousFormatId": 9,
    "nextFormat": { "formatId": 15, "termId": 12, "week": 1 },
    "draftFormatId": 16,
    "assignments": [{ "id": 3, "branchId": null, "classId": null, "subjectId": 44, "formatId": 13 }]
  }
}
```

| Field | Values | Notes |
| --- | --- | --- |
| `reviewer` | `APPROVER`, `NOBODY` | with `NOBODY`, sending approves the note at once |
| `dueDay`, `dueTime` | day name, `HH:mm` | notes for a week are due on this day of the **week before**, in the school's time zone |
| `visibility` | `LESSON_DAY`, `ON_APPROVAL`, `AFTER_TAUGHT` | when students see an approved note (stage 3) |
| `reviewerTitles` | the five values of `authorTitle` used today | see below |
| `previousFormatId`, `nextFormat`, `draftFormatId` | may be `null` | go back to the last format, a change that starts later, and the format being edited |

`reviewerTitles` comes from the existing `GET /result-settings/principal-comment/level/{levelId}`. Today our screens call that endpoint directly. If a teacher is not allowed to call it, they see "Principal" for every level, so please return the titles here.

### 4.2 Change the settings

| Call | Body |
| --- | --- |
| `PUT /lesson-notes/settings` | `{ "noteWord", "rules" }` |
| `POST /lesson-notes/format-assignments` | `{ "branchId", "classId", "subjectId", "formatId" }` |
| `PUT /lesson-notes/format-assignments/{id}` | same |
| `DELETE /lesson-notes/format-assignments/{id}` | none |

`branchId: null` means every branch. An assignment has a class **or** a subject, or neither, which means the whole branch. There is one assignment for each combination of branch and class or subject, so saving the same combination again replaces it.

## 5. Note formats

A format is an ordered list of parts. The school names them. We rely on `type` (how it is filled in) and `role` (what it is for), never on the name.

```json
{
  "id": 12,
  "name": "Weekly class note",
  "description": "One note for the whole week",
  "per": "WEEK",
  "lessonMinutes": 40,
  "isTemplate": false,
  "retired": false,
  "parts": [
    {
      "id": "classNote",
      "name": "Class note",
      "type": "WRITE",
      "role": "STUDENT_NOTE",
      "help": "What students copy or read",
      "forStudents": true,
      "required": true,
      "aiHelp": true,
      "hidden": false,
      "columns": null,
      "minQuestions": null
    }
  ]
}
```

| Field | Values |
| --- | --- |
| `per` | `LESSON`, `WEEK`, `TOPIC` |
| `type` | `WRITE`, `LIST`, `STEPS`, `TABLE`, `QUIZ`, `OPEN_QUESTIONS`, `FILE`, `PREPARATION`, `STUDENT_NOTE` |
| `role` | `OBJECTIVES`, `PREPARATION`, `STEPS`, `STUDENT_NOTE`, `QUICK_CHECK`, `HOMEWORK`, `NONE` |
| `columns` | headings, for `TABLE` only |
| `minQuestions` | number, for `QUIZ` and `OPEN_QUESTIONS` only |

| Call | What it does |
| --- | --- |
| `GET /lesson-notes/formats` | the school's formats and the ready-made ones (`isTemplate: true`) |
| `PUT /lesson-notes/formats/draft` | create or replace the one draft format. Teachers never see it |
| `DELETE /lesson-notes/formats/draft` | throw the draft away |
| `POST /lesson-notes/formats/draft/turn-on` | body `{ "from": null }` for now, or `{ "from": { "termId": 12, "week": 1 } }` for later |
| `DELETE /lesson-notes/formats/next` | cancel a change that has not started |
| `POST /lesson-notes/formats/go-back` | swap the main format with the previous one |

Rules:

1. A part's `id` is text, is unique in its format, and never changes when the part is renamed or moved.
2. A format in use is never edited in place. Turning on a draft creates a new format, and the older one with the same name becomes `retired`.
3. Retired formats stay readable, because old notes and some assignments still use them.
4. Hiding a part does not delete what teachers wrote in it.

### 5.1 Which format a note uses

The most exact match wins, in this order: branch and subject, branch and class, branch, subject, class, then the main format. If a later format is planned, it becomes the main format from its start week.

Please decide this on the backend, so every device gets the same answer:

`GET /lesson-notes/formats/resolve?branchId=1&classId=7&subjectId=44&termId=11&week=7` returns one format.

## 6. Scheme of work

One topic for each week of a class and subject, in one term.

`GET /lesson-notes/scheme?classId=7&subjectId=44&termId=11`

```json
{
  "success": true,
  "data": {
    "weeks": [
      {
        "week": 7,
        "startDate": "2026-10-26",
        "topic": "Adding and subtracting fractions",
        "goals": ["Find a common denominator", "Add two fractions"],
        "arms": [
          { "armId": 21, "armName": "A", "taughtOn": "2026-10-26" },
          { "armId": 22, "armName": "B", "taughtOn": null }
        ]
      }
    ]
  }
}
```

| Call | Body |
| --- | --- |
| `PUT /lesson-notes/scheme/week` | `{ "classId", "subjectId", "termId", "week", "topic", "goals" }` |
| `POST /lesson-notes/scheme/copy` | `{ "classId", "subjectId", "fromTermId", "toTermId" }` |

Weeks are numbered from the term's start date. Week 1 is the week that holds the start date, and each week starts on Monday. If a term has no dates, we can't work out weeks, so please return an error with a clear message.

Changing the scheme does not change notes already started.

## 7. Notes

### 7.1 Content

`content` is an object. Each key is the `id` of a format part, and each value holds only the fields for that part's type.

| Part type | Fields |
| --- | --- |
| `WRITE` | `text` (simple HTML) |
| `LIST` | `list`: array of text |
| `STEPS` | `steps`: `{ id, name, minutes, teacherDoes, studentsDo }` |
| `TABLE` | `rows`: array of rows, each an array of text |
| `QUIZ` | `questions`: `{ id, question, options, answer }`, where `answer` is the position of the right option, starting at 0. `-1` means not chosen yet |
| `OPEN_QUESTIONS` | `openQuestions`: `{ id, question, guide }`. **`guide` is for staff only** |
| `FILE` | `files`: `{ name, url }` |
| `PREPARATION` | `priorKnowledge`, `materials` |
| `STUDENT_NOTE` | `mainIdea`, `keyWords`: `{ id, word, meaning }`, `workedExample`, `files` |

`text` can hold headings, lists, tables, links and pictures. We clean it in the browser, but the backend must clean it again before saving, because a request can skip our screen. Allow only: `p`, `div`, `br`, `h3`, `h4`, `strong`, `em`, `u`, `sub`, `sup`, `ul`, `ol`, `li`, `table`, `thead`, `tbody`, `tr`, `th` and `td` (with `colspan` and `rowspan`), `a` with an `http`, `https` or `mailto` address, and `img` from our own storage. Remove scripts, styles and event attributes.

### 7.2 One note

`GET /lesson-notes/{id}`

```json
{
  "success": true,
  "data": {
    "id": 301,
    "version": 4,
    "status": "CHANGES_ASKED",
    "branchId": 1,
    "classId": 7,
    "className": "JSS 1",
    "subjectId": 44,
    "subjectName": "Mathematics",
    "levelId": 5,
    "arms": [{ "armId": 21, "armName": "A" }],
    "teacher": { "id": 90, "name": "Teacher name" },
    "termId": 11,
    "week": 7,
    "days": ["MONDAY"],
    "topic": "Adding and subtracting fractions",
    "format": {},
    "content": { "objectives": { "list": ["Add two fractions"] } },
    "comments": [{ "partId": "steps", "text": "Give students something to do here.", "isFixed": false }],
    "editRequest": null,
    "canReview": false,
    "history": [{ "action": "SENT", "byName": "Teacher name", "message": "", "at": "2026-10-21T16:10:00Z" }],
    "updatedAt": "2026-10-21T16:10:00Z"
  }
}
```

- `format` is the full format (section 5), **copied into the note when it is started**.
- `days: []` means the whole week.
- One note can cover several arms of the same class.
- `history.action` is one of `STARTED`, `SENT`, `APPROVED`, `CHANGES_ASKED`, `EDIT_REQUESTED`, `EDIT_ALLOWED`, `EDIT_REJECTED`.

### 7.3 Start, save and send

| Call | Body | Notes |
| --- | --- | --- |
| `POST /lesson-notes` | `{ "method", "classId", "subjectId", "armIds", "termId", "week", "days", "topic", "copyFromId" }` | `method`: `BLANK`, `SCHEME`, `COPY`. Returns the note |
| `PUT /lesson-notes/{id}` | `{ "version", "topic", "armIds", "termId", "week", "days", "content", "fixedPartIds" }` | saves a draft, which may be incomplete |
| `POST /lesson-notes/{id}/send` | `{ "version", "message" }` | checks the note is complete, then locks it |
| `POST /lesson-notes/send` | `{ "notes": [{ "id", "version" }] }` | sends several weeks at once |
| `DELETE /lesson-notes/{id}` | none | drafts that were never sent only |

- `SCHEME` fills the topic from the scheme of work, and puts its goals in the part whose role is `OBJECTIVES`.
- `COPY` copies the teacher's own older note. Content moves into the current format by `role` first, then by part `id`. Content with no matching part is returned in `leftOver`, so the teacher can place it.
- `version` goes up on every save. If the version sent is old, return 409, so work done on another device is not lost.
- Sending returns 400 if a required part is empty, a `QUIZ` or `OPEN_QUESTIONS` part has too few questions, a quiz question has no answer, or the steps don't add up to the lesson length. Put the part ids in `details`.
- Sending several notes returns one result for each note, so one bad week does not stop the others.

### 7.4 Lists

| Call | Used by |
| --- | --- |
| `GET /lesson-notes/my?branchId=&termId=&week=` | the teacher's page |
| `GET /lesson-notes/my/past?classId=&subjectId=` | choosing a note to copy |
| `GET /lesson-notes?branchId=&termId=&week=&status=&teacherId=&page=0&size=20` | the approver's list, oldest first |
| `GET /lesson-notes/overview?branchId=&termId=&week=` | the approver's totals |

Each list item needs `id` (`null` for `NOT_SENT`), `status`, `topic`, `classId`, `className`, `subjectId`, `subjectName`, `teacher`, `days`, `sentAt`, `updatedAt`, `partsDone`, `partsTotal`, `commentCount` and `canReview`. Paged lists use the same `content`, `totalElements`, `page` and `size` as the rest of the API.

The overview needs:

```json
{
  "dueAt": "2026-10-23T15:00:00Z",
  "expected": 15,
  "counts": { "TO_REVIEW": 4, "NOT_SENT": 3, "CHANGES_ASKED": 2, "EDIT_REQUESTED": 1, "APPROVED": 5 },
  "teachers": [{ "id": 90, "name": "Teacher name", "sent": 4, "expected": 5 }],
  "coverage": [
    { "subjectId": 44, "subjectName": "Mathematics", "classId": 7, "className": "JSS 1", "teacherName": "Teacher name", "status": "TO_REVIEW", "noteId": 301 }
  ],
  "lastWeek": { "taught": 13, "expected": 15 }
}
```

In `counts`, a draft counts as `NOT_SENT`. The approver can see that a draft exists but can't open it, except a note they approved before, where they see the last approved version.

**How many notes are expected?** We suggest one for each class and subject that has a teacher and a topic in the scheme for that week.

## 8. Review

`POST /lesson-notes/{id}/review`

```json
{
  "version": 4,
  "decision": "CHANGES_ASKED",
  "comments": [{ "partId": "steps", "text": "Give students something to do here." }]
}
```

- `decision` is `APPROVED` or `CHANGES_ASKED`. Asking for changes needs at least one comment.
- The first answer wins. If two people answer the same note, the second gets 409 with the name of the person who answered.
- There is no undo. After approving, a note opens again only through an edit request.
- A person can't approve or send back their own note, or answer their own edit request. Return 403 with a clear message. The only exception is when nobody else in that branch has `approve_lesson_notes`.
- Return `canReview` (true or false) on each note and list item, so we can hide the buttons when the person signed in can't answer it.

## 9. Edit requests

This works like the class report. The existing `/edit-access` calls can't be reused as they are, because they find a report by arm and subject, and a lesson note needs its own id.

| Call | Body | Who |
| --- | --- | --- |
| `POST /lesson-notes/{id}/edit-requests` | `{ "reason", "additionalDetails" }` | the teacher who owns the note |
| `POST /lesson-notes/edit-requests/{requestId}/answer` | `{ "isApproved": true }` | anyone who can approve in that branch |

`editRequest` on the note:

```json
{
  "id": 71,
  "reason": "Something is wrong in the note",
  "additionalDetails": "The table lists a printer twice.",
  "teacherName": "Teacher name",
  "previousStatus": "APPROVED",
  "dateCreated": "2026-10-22T09:00:00Z"
}
```

`reason` is text. The screen offers "Something is wrong in the note", "Something is missing", "The plan for the week changed", or the teacher's own words.

Rules:

1. A note has one open request at a time. A second one returns 409.
2. If the answer is yes, the note becomes `DRAFT`, and must be sent and approved again.
3. If the answer is no, the note goes back to `previousStatus`. The teacher can ask again.
4. **If the note was approved, keep that approved version.** Students go on seeing it until the new one is approved.
5. When the school chose `NOBODY`, no request is needed. The teacher can edit, and sending again replaces what students see.

## 10. Taught, reminders and notifications

`PUT /lesson-notes/{id}/taught` with `{ "armId": 21, "taughtOn": "2026-10-26" }`, or `"taughtOn": null` to undo. It is saved for each arm, because two arms may not be at the same place. The scheme of work reads its progress from here.

`POST /lesson-notes/reminders` with `{ "branchId", "termId", "week", "teacherIds", "message" }` lets an approver remind teachers whose notes are missing.

Notifications use the existing notifications API. We suggest the existing types, plus the note's id so we can open it:

| When | Who gets it | Type |
| --- | --- | --- |
| A note is sent | everyone who can approve in that branch | `APPROVAL` |
| Approved, or changes asked | the teacher | `APPROVAL` |
| Edit access requested | everyone who can approve in that branch | `EDIT_REQUEST` |
| Edit access allowed or rejected | the teacher | `EDIT_REQUEST` |
| The day before notes are due, if `remindDayBefore` is on | only teachers with a missing note | `REMINDER` |

When several weeks are sent at once, please send one notification, not one for each week.

## 11. Errors and guarantees

Errors use the same JSON shape as the rest of the API. We show `message` to the user, so please write it in plain words.

| Code | When |
| --- | --- |
| 400 | something is missing or wrong. Part ids go in `details` |
| 401 | the session ended |
| 403 | no permission, another branch, another teacher's note, or answering your own note |
| 404 | no such note, format or request |
| 409 | old `version`, the note is locked, or someone already answered |

What the backend must guarantee:

1. A locked note can't be changed through the API, whatever the screen shows.
2. Two people answering at the same time never both succeed.
3. Changing a school's format never changes a note that already exists.
4. Every send, answer and edit request is kept in the note's history.
5. Staff-only parts, answer guides and right answers are never sent to a student or parent account.

## 12. Stage 2: reading files with AI

One file can hold one lesson or a whole term. Reading can take a while, so it should run in the background.

| Call | What it does |
| --- | --- |
| `POST /lesson-notes/imports` | `{ "fileUrls", "classId", "subjectId", "termId", "week" }`. Leave out `week` for a whole term. Returns an `importId` |
| `GET /lesson-notes/imports/{importId}` | the progress, then the result |
| `POST /lesson-notes/imports/{importId}/save` | `{ "weeks": [{ "week", "topic", "content", "noLesson" }] }`. Makes a draft note for each week, and returns their ids |
| `POST /lesson-notes/formats/import` | reads a school's own blank form and suggests a format |
| `POST /lesson-notes/{id}/ai-help` | `{ "partId", "request" }`, for example "Simpler words". Returns a suggestion and saves nothing |

The result of an import:

```json
{
  "status": "READY",
  "progress": 100,
  "message": null,
  "weeks": [
    {
      "week": 3,
      "topic": "Office documents",
      "pages": "pages 7 to 9",
      "found": true,
      "content": {},
      "parts": {
        "evaluation": { "source": "MIXED", "from": "Your questions from page 9. We added the answer guides.", "doubts": [] }
      }
    },
    { "week": 5, "topic": "Filing", "found": false }
  ]
}
```

- `status` is `WAITING`, `READING`, `READY` or `FAILED`. With `FAILED`, `message` says why in plain words.
- `source` is `FILE` (the teacher's words), `MIXED` (their words with gaps filled), `AI` (written by AI) or `NONE` (nothing found).
- `doubts` lists things in the file that don't agree with each other. The teacher decides, so please don't fix them silently.
- Weeks that are not in the file come back with `found: false`. Don't invent them.
- Files can be Word (`.doc` and `.docx`), PDF, slides, or photos of handwriting. Tables and pictures should be kept.
- AI never sends a note for review. A teacher always reads it and sends it.
- Uploaded files belong to the school and must be private. Please tell us how long you will keep them.

Today our app uploads images through its own route and sends the backend only the address. Word and PDF files need a route too. Please tell us if you prefer to receive them directly.

## 13. Stage 3: students (outline only)

The student portal is not being built now. This section is here so that stage 1 does not block it.

- Students see an approved note when `visibility` allows it, and only parts with `forStudents: true`.
- Quick check answers are marked on the backend, by the part whose role is `QUICK_CHECK`.
- Teachers see how many students read the note, how each question went, and which topic to go over again.

We will write a separate contract for this when it is planned.

## 14. Questions

1. Are the four permission names in section 2 fine, and which roles get them by default?
2. Can the settings reply return the reviewer's title for each level, so teachers need no access to result settings?
3. Do classes with the same name in different branches have different ids? If yes, how should "JSS 1 in every branch" be saved in a format assignment?
4. Do you agree on how many notes are expected each week (section 7.4)?
5. In which time zone is `dueTime` read when a school has not set one?
6. Can you keep part `id`s as text, or do you need numbers?
7. For stage 2: what are the file size and page limits, and is there a limit on how many files a school can have read each month?
