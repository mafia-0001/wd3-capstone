# MoneyMaker Architecture

## Request flow

```mermaid
flowchart LR
  Browser[React + Vite UI] -->|HTTP / JSON + JWT| Express[Express API]
  Browser <-->|Socket.IO + JWT| Socket[Socket.IO server]
  Express --> Auth[Auth and RBAC middleware]
  Auth --> Routes[Modular route handlers]
  Routes --> Models[Mongoose models]
  Models --> Mongo[(MongoDB)]
  Routes --> Events[Node EventEmitter]
  Events --> Notify[Notification listener]
  Notify --> Mongo
  Socket --> Models
```

## Main entities

```mermaid
erDiagram
  USER ||--o{ OPPORTUNITY : creates
  USER ||--o{ APPLICATION : submits
  OPPORTUNITY ||--o{ APPLICATION : receives
  USER ||--o{ APPLICATION : recruits
  APPLICATION ||--o{ CHAT_MESSAGE : contains
  USER ||--o{ CHAT_MESSAGE : sends
  USER ||--o{ NOTIFICATION : receives
  USER ||--o{ NOTE : owns

  USER {
    ObjectId _id
    string name
    string email
    string password_hash
    string role
    boolean isActive
  }
  OPPORTUNITY {
    ObjectId _id
    string title
    string company
    string type
    string status
    date deadline
  }
  APPLICATION {
    ObjectId _id
    ObjectId opportunity
    ObjectId applicant
    ObjectId recruiter
    string status
  }
  CHAT_MESSAGE {
    ObjectId _id
    ObjectId application
    ObjectId sender
    string body
  }
  NOTE {
    ObjectId _id
    ObjectId owner
    string title
    string content
    boolean pinned
  }
  NOTIFICATION {
    ObjectId _id
    ObjectId user
    string title
    string kind
    date readAt
  }
```

## Security boundaries

- REST routes use Bearer JWT authentication through `protect` middleware.
- `allowRoles` checks broad role permissions; ownership checks are applied to recruiter listings and applications.
- Socket.IO authenticates the handshake token and checks application participation before joining a room.
- The message sender is always taken from the verified socket user.
- Passwords are hashed by the User model before save and are excluded from standard query results.
- Secrets are read from environment variables and `.env` is ignored by Git.

## Event flow

1. A student submits an application.
2. The application is stored and the opportunity's application count is incremented.
3. `application:created` is emitted through Node.js EventEmitter.
4. The event listener records a notification for the recruiter.
5. When the recruiter changes status, `application:status` is emitted and a notification is recorded for the student.

## Socket.IO room flow

1. The browser opens a socket connection with its JWT.
2. The server verifies the JWT and loads the active user.
3. The client requests `chat:join` with an application ID.
4. The server confirms the user is the applicant or recruiter for that application.
5. `chat:message` is validated and persisted; the saved message is broadcast only to that application's room.
