# Up-Side-Down: Upstream/Downstream Doc Cross-Check

An independent educational tool for technical writers who want to learn the upstream/downstream documentation cross-check methodology. Skupper / Red Hat Service Interconnect (RHSI) is the worked example throughout.

## Usage

Open `index.html` in a browser — no server or install step needed.

## Development

```
npm test          # schema and data integrity tests
npm run lint      # check for CDN URLs and other lint rules
npm run build:data  # regenerate data/generated/topic-relations.js from ../aem-dita/
npm run gate      # lint + test + build:data + sync check
```

Requires Node.js 20+. The `../aem-dita/` sibling repo is needed only to regenerate real examples; the committed `data/generated/topic-relations.js` works without it.

---

An independent educational tool. Not an official Red Hat product. Product names are trademarks of their respective owners.
