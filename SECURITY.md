# Security

Found a vulnerability? Email **arunneupane0000@gmail.com** and leave it out of public issues until it is fixed. Say which page it is on, how to trigger it, and what it lets someone do.

Only the live site and the latest version on `main` get fixes.

EasyFlipping has no accounts, no server code and no database. Everything it saves is in the visitor's browser. The parts worth checking are:

- options read from a shared link (`/decide#a=...&b=...`), which must only ever be shown as text
- anything typed by the visitor that is put back on the page
- the service worker
