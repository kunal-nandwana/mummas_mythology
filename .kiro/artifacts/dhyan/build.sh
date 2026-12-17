#!/bin/bash
# joins the story parts (p0 head, p1.. shots, tail) into dhyan-wapas-long-form/story.js and builds it
cd /projects/sandbox/mummas_mythology
D=.kiro/artifacts/dhyan
cat $D/p0.js $(ls $D/p[1-9].js $D/p[1-9][0-9].js 2>/dev/null | sort -V) $D/tail.js > dhyan-wapas-long-form/story.js
node tools/build3.js dhyan-wapas-long-form 2>&1 | head -${1:-6}
