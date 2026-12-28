#!/usr/bin/env bash
# SPDX-License-Identifier: 0BSD
# Supply paths to the AgriLib, EnergyLib and MathEconLib checkouts.
set -euo pipefail
ag=$(realpath "$1")
en=$(realpath "$2")
mel=$(realpath "$3")
here=$(cd "$(dirname "$0")" && pwd)
out=$(mktemp -d)
trap 'rm -rf "$out"' EXIT
export LEAN_PATH="$out:$(cd "$ag" && lake env python3 -c 'import os; print(":".join(map(os.path.abspath,os.environ["LEAN_PATH"].split(":"))))')"
compile_module() {
  local src=$1 m=$2
  mkdir -p "$out/$(dirname "$m")"
  echo "Checking $m"
  (cd "$src" && lean -DwarningAsError=true -DautoImplicit=false -o "$out/$m.olean" "$m.lean")
}
for m in MathEconLib/{Preferences/{Basic,Complete,Representation/{Basic,Finite}},ForMathlib/Order/Refinement,Preferences/Refinement,Choice/Maximizers}; do
  compile_module "$mel" "$m"
done
for m in EnergyLib/Storage/{PrefixCapacity,SpillCapacity}; do
  compile_module "$en" "$m"
done
for m in GrainEnergy SpillChoice; do compile_module "$here" "$m"; done
for m in MathEconLib.Choice.Maximizers EnergyLib.Storage.PrefixCapacity EnergyLib.Storage.SpillCapacity GrainEnergy SpillChoice; do
  leanchecker -v "$m"
  echo "$m exit 0"
done
