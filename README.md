# Evidence Playground Project

BI instance for serving data from playground projects.

The Evidence core-components dependency is pinned and patched to preserve selected
calendar dates across time zones. When upgrading it, check whether the upstream fix
is available and update or remove the patch. Run `npm run test:date-input` to
verify date selections.
