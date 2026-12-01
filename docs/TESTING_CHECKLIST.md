# Evaluation Test Checklist

Run `npm run seed` and `npm run dev` before the checks.

| # | Actor | Action | Expected result |
|---:|---|---|---|
| 1 | Public | Open `/api/health` | API responds with `success: true` |
| 2 | Student | Log in with demo student | JWT and student profile are returned |
| 3 | Student | Browse opportunities with filters | Filtered, sorted and paginated records are returned |
| 4 | Student | Save an opportunity | Saved state changes and is shown in saved list |
| 5 | Student | Apply to an opportunity | Application is created with `Submitted` status |
| 6 | Student | Apply to the same opportunity again | API rejects the duplicate application |
| 7 | Student | Open own applications | Only the signed-in student's applications are returned |
| 8 | Recruiter | Log in with demo recruiter | JWT and recruiter profile are returned |
| 9 | Recruiter | Review applicants for own listing | Candidate applications are returned |
| 10 | Recruiter | Update application status | Status changes and student notification is stored |
| 11 | Student + Recruiter | Open same application chat in two browser sessions | Messages are delivered live and persisted |
| 12 | Unrelated user | Join another application's chat | Server rejects access |
| 13 | Admin | View user directory | Searchable list of users is returned |
| 14 | Admin | Deactivate a test account | Account status changes; future authentication is blocked |
| 15 | Unauthenticated | Call a protected endpoint without a token | API returns 401 |

The Postman collection covers the HTTP flow. Socket.IO chat should be demonstrated with two logged-in browser sessions.
| 16 | Any signed-in user | Create, pin, edit and delete a private note | Only the owner's note is returned and modified |
| 17 | Another signed-in user | Request a note ID owned by a different account | API returns 404 without exposing the note |
| 18 | Server console | Make API requests | Custom logger prints method, path, HTTP status and elapsed time |
