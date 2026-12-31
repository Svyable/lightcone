-- SPDX-License-Identifier: 0BSD
import Controls
import Lean

#print axioms TokenLib.ReportDecoder.interval_iff
#print axioms TokenLib.ReportDecoder.spread_iff
#print axioms AgriLib.Risk.report_spread_iff
#print axioms AgriLib.Risk.minimum_report
#print axioms AgriLib.Risk.packing_lower
#print axioms FraudLib.minimumTotal_le_iff
#print axioms FraudLib.sampleFor_correct
#print axioms FraudLib.checkReport_eq_true_iff
#print axioms ReportRecovery.decoder_spread
#print axioms ReportRecovery.decoder_iff_downside
#print axioms ReportRecovery.Meets
#print axioms ReportRecovery.meets_iff
#print axioms ReportRecovery.minimum_joint
#print axioms ReportRecovery.Rounded.upper
#print axioms ReportRecovery.Rounded.bounds
#print axioms ReportRecovery.Rounded.attain
#print axioms ReportRecovery.Rounded.error_iff
#print axioms ReportRecovery.Controls.two_harvests
#print axioms ReportRecovery.Controls.three_totals
#print axioms ReportRecovery.Controls.boundary
#print axioms ReportRecovery.Controls.no_exact_total

#print axioms MathEconLib.Identification.isPointIdentified_iff
#print axioms WaveLib.Experiment.factor_iff
#print axioms ReportRecovery.Sensor.feasible_iff
#print axioms ReportRecovery.Sensor.bands_iff
#print axioms ReportRecovery.Sensor.identifies_iff
#print axioms ReportRecovery.Controls.touching
#print axioms ReportRecovery.Controls.missed
#print axioms ReportRecovery.Controls.empty_target

-- Adapted from Svyable/LibLib checks/FraudLibRefs.lean (0BSD), see README.
open Lean Elab Command
run_cmd do
  let env ← getEnv
  let edges := [
    (``ReportRecovery.decoder_spread, ``TokenLib.ReportDecoder.spread_iff),
    (``ReportRecovery.decoder_iff_downside, ``AgriLib.Risk.report_spread_iff),
    (``ReportRecovery.meets_iff, ``ReportRecovery.decoder_spread),
    (``ReportRecovery.meets_iff, ``AgriLib.Risk.report_spread_iff),
    (``ReportRecovery.minimum_joint, ``AgriLib.Risk.minimum_report),
    (``ReportRecovery.minimum_joint, ``AgriLib.Risk.packing_lower),
    (``ReportRecovery.minimum_joint, ``ReportRecovery.meets_iff),
    (``ReportRecovery.Rounded.bounds, ``FraudLib.minimumTotal_le_iff),
    (``ReportRecovery.Rounded.attain, ``FraudLib.sampleFor_correct),
    (``ReportRecovery.Rounded.error_iff, ``ReportRecovery.Rounded.attain),
    (``ReportRecovery.Rounded.error_iff, ``TokenLib.ReportDecoder.interval_iff),
    (``ReportRecovery.Rounded.error_iff, ``FraudLib.checkReport_eq_true_iff),
    (``ReportRecovery.Sensor.feasible_iff, ``WaveLib.Experiment.factor_iff),
    (``ReportRecovery.Sensor.feasible_iff, ``MathEconLib.Identification.isPointIdentified_iff),
    (``ReportRecovery.Sensor.bands_iff, ``TokenLib.ReportDecoder.interval_iff),
    (``ReportRecovery.Sensor.identifies_iff, ``ReportRecovery.Sensor.feasible_iff),
    (``ReportRecovery.Sensor.identifies_iff, ``ReportRecovery.Sensor.bands_iff)]
  for (client, donor) in edges do
    let some decl := env.find? client | throwError "missing client {client}"
    let some proof := decl.value? (allowOpaque := true) | throwError "missing proof {client}"
    let used := proof.getUsedConstants
    unless used.contains donor && !decl.type.getUsedConstants.contains donor do
      throwError "missing direct proof reference {client} to {donor}"
    if used.contains ``TokenLib.ReportDecoder.sharp_iff then
      throwError "unexpected import-only control"
    IO.println s!"body {client} uses {donor}"
