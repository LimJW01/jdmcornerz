# Finding and fixing a problem

When something goes wrong for a visitor, the site tells them in plain words and quietly writes the
technical details to the **problem log**. Start there.

## 1. Look in the problem log

Log in as an admin, open **Admin > Problem log**. Each report shows:

| Field | Example | Tells you |
|---|---|---|
| Message | `new row violates row-level security policy` | What went wrong |
| Where | `NewCarListingView: handleSubmit` | The file and function to open |
| Page | `/cars/new` | Where the visitor was |
| Details | `code: 42501` | The database error code, hint or stack |

The same reports are in Supabase > Table Editor > `error_reports`, where they can be filtered and
sorted. Errors also print in the browser console, labelled `[Where]`.

## 2. Open the code

The **Where** field is `File: function`. Search the project for the file name (`Ctrl+P` in VS Code),
then for the function. From a page, the trail is always the same:

```
frontend/src/modules/<module>/views/<Page>View.vue   the page the visitor was on
  -> backend/<module>/<table>Service.js             the one file that talks to that table
    -> database/migrations/*.sql                    the table, its rules and its policies
```

`docs/DATABASE.md` lists which service file belongs to which table.

## 3. Common database error codes

| Code | Meaning | Usually |
|---|---|---|
| `42501` | Blocked by a security policy | Not logged in, not the owner, or a column that may not be changed |
| `23505` | Duplicate | Saving something twice (e.g. a second pending business application) |
| `23514` | A check failed | A value too long or not allowed (see the table's `check (...)` rules) |
| `23503` | A linked row is missing | The car, part or meet was deleted meanwhile |
| `PGRST205` | Table not found | A migration has not been run yet |
| `P0001` | A rule in a trigger said no | Read the message: it is written for people |

## 4. After fixing

Clear the log on the Admin page (**Clear log**), so new reports stand out.
