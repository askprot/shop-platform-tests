#!/bin/bash
# Removes the test shop with its data: only the containers and volumes of the compose project "lastitem".
set -eu; cd "$(dirname "$0")/$1"; PS_TAG=x docker compose down --volumes >/dev/null 2>&1; echo "$1 removed"
