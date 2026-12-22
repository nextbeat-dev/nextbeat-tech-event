#!/bin/sh

# テーマは theme.css、設定は .marprc.yml。フォントは Google Fonts から読むので、ネットワークが要る
npx @marp-team/marp-cli@latest --no-stdin slide.md -o slide.pdf
