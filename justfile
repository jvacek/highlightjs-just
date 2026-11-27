set shell := ["bash", "-euo", "pipefail", "-c"]

# Checkout of highlight.js used for the CDN build and the detection corpus.
hljs_dir := justfile_directory() / ".cache" / "highlight.js"

# List the recipes
default:
    @just --list

# Install dependencies and the git hooks
setup:
    npm ci
    prek install

# Build dist/just.{es.js,cjs,js}
build:
    npm run build

# Build, then run the markup and detection tests
test:
    npm test

# Rewrite the markup expectations after a grammar change, then review the diff
update-expect:
    npm run test:update
    git diff --stat -- test/markup

# Lint and check formatting
lint:
    npm run lint

# Fix lint and formatting issues
fmt:
    npm run format

# Render fixtures (or the given files) to preview.html and open it
preview *files:
    npm run preview -- {{ files }}
    open preview.html

[private]
hljs:
    #!/usr/bin/env bash
    set -euo pipefail
    if [ ! -d "{{ hljs_dir }}" ]; then
        git clone --depth 1 https://github.com/highlightjs/highlight.js "{{ hljs_dir }}"
    fi
    git -C "{{ hljs_dir }}" pull --ff-only --quiet
    cd "{{ hljs_dir }}" && npm ci --silent

# Build the minified CDN files (dist/*.min.js) with highlight.js's own tooling
build-cdn: hljs
    rm -rf "{{ hljs_dir }}/extra/highlightjs-just"
    mkdir -p "{{ hljs_dir }}/extra/highlightjs-just"
    cp -R package.json src test "{{ hljs_dir }}/extra/highlightjs-just/"
    cd "{{ hljs_dir }}" && node tools/build.js -t cdn just
    cp "{{ hljs_dir }}"/extra/highlightjs-just/dist/just*.min.js dist/

# Bump the version (patch, minor or major), commit, tag and push. CI publishes to npm.
release bump:
    git diff --quiet && git diff --cached --quiet || { echo "working tree not clean" >&2; exit 1; }
    npm version {{ bump }} -m "Release %s"
    git push --follow-tags

# Check that Just does not change detection of highlight.js's own samples
detect-corpus: build hljs
    node scripts/check-detect-corpus.js "{{ hljs_dir }}/test/detect"
