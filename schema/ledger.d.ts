export type NodeKind='theorem'|'result'|'open_target';
export type EvidenceKind='source'|'pull_request'|'focused_ci'|'native_ci'|'replay'|'axiom_audit'|'local_merge'|'upstream_acceptance'|'verification'|'context';
export type EventKind='introduced'|'pr_opened'|'draft_opened'|'head_revised'|'kernel_verified'|'result_verified'|'native_ci_passed'|'merged_local'|'upstream_accepted';
export interface Node { id:string;kind:NodeKind;title:string;summary:string;statement:string;scope:string;repository:string;sourcePath:string;declaration:string;pr:number|null }
export interface Evidence { id:string;kind:EvidenceKind;url:string;at:string;head:string|null;detail:string;run?:number;result?:'success' }
export interface Event { id:string;node:string;kind:EventKind;at:string;head:string|null;evidence:string[];note:string }
export interface Edge { from:string;to:string;kind:'dependency'|'partial'|'context'|'chronology';detail:string }
export interface Move { id:string;title:string;target:string;requires:string[];unlocks:string[];rationale:string;gate:string;effort:'research'|'review'|'maintenance' }
export interface Ledger {schemaVersion:'1.0.0';title:string;description:string;owner:string;snapshotAt:string;nodes:Node[];edges:Edge[];events:Event[];evidence:Evidence[];moves:Move[]}
